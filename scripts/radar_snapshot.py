#!/usr/bin/env python3
"""M.A.T Radar: una pasada de datos.

Pide los aviones militares con posicion a una fuente publica de ADS-B (adsb.lol, ODbL 1.0) y, si falla,
a otra (adsb.fi, datos abiertos, solo uso no comercial). Escribe ficheros JSON estaticos en el directorio
que se le pasa (la rama radar-data). Sin servidor propio y sin IA: solo datos publicos y aritmetica.

Uso: python3 scripts/radar_snapshot.py DIRECTORIO_DE_DATOS
Ficheros: radar_mil.json (aviones ahora), radar_hoy.json (misiones mas largas de 24 h),
radar_tracks_<0-f>.json (recorridos de las ultimas 12 h, repartidos en 16 trozos), radar_state.json (estado interno).
"""
import json, os, sys, time, urllib.request

SOURCES = [
    ("adsb.lol", "https://api.adsb.lol/v2/mil", "ODbL 1.0"),
    ("adsb.fi", "https://opendata.adsb.fi/api/v2/mil", "adsb.fi open data (non-commercial)"),
]
UA = "matmilitar.es-radar/1.0 (+https://matmilitar.es)"
MIN_OK = 20          # menos aviones que esto se considera una respuesta rota y se prueba la otra fuente
GAP = 1800           # s sin senal para cerrar una mision
TRACK_KEEP = 12 * 3600
HOY_KEEP = 24 * 3600
TRACK_STEP = 60      # s minimos entre puntos guardados de un mismo avion
TRACK_MAX = 900
FIELDS = ["hex", "flight", "reg", "type", "lat", "lon", "alt", "gs", "track", "squawk", "seen", "cat", "vrate", "mlat", "since"]


def fetch(url):
    req = urllib.request.Request(url, headers={"User-Agent": UA, "Accept": "application/json"})
    with urllib.request.urlopen(req, timeout=20) as r:
        return json.loads(r.read().decode("utf-8", "replace"))


def get_aircraft():
    best = None
    for name, url, lic in SOURCES:
        try:
            j = fetch(url)
            ac = j.get("ac")
            if not isinstance(ac, list):
                raise ValueError("sin lista ac")
            pos = [a for a in ac if isinstance(a.get("lat"), (int, float)) and isinstance(a.get("lon"), (int, float))]
            print("fuente %s: %d aviones, %d con posicion" % (name, len(ac), len(pos)))
            if best is None or len(pos) > len(best[3]):
                best = (name, lic, ac, pos)
            if len(pos) >= MIN_OK:
                break
        except Exception as e:  # noqa: BLE001
            print("fuente %s fallo: %s" % (name, e))
    return best


def load(path, default):
    try:
        with open(path, "r", encoding="utf-8") as f:
            return json.load(f)
    except Exception:  # noqa: BLE001
        return default


def dump(path, obj):
    tmp = path + ".tmp"
    with open(tmp, "w", encoding="utf-8") as f:
        json.dump(obj, f, separators=(",", ":"), ensure_ascii=False)
    os.replace(tmp, path)


def shard(h):
    c = (h or "0")[-1:].lower()
    return c if c in "0123456789abcdef" else "0"


def main(d):
    os.makedirs(d, exist_ok=True)
    got = get_aircraft()
    if got is None:
        print("ninguna fuente respondio: se conservan los ficheros anteriores")
        return 1
    src, lic, ac, pos = got
    now = int(time.time())
    st = load(os.path.join(d, "radar_state.json"), {})
    st.setdefault("since", now)
    live = st.setdefault("ac", {})
    closed = st.setdefault("ses", [])
    tracks = {}
    for c in "0123456789abcdef":
        tracks[c] = load(os.path.join(d, "radar_tracks_%s.json" % c), {}).get("p", {})

    rows = []
    for a in pos:
        h = str(a.get("hex", "")).lower()
        if not h:
            continue
        alt = a.get("alt_baro")
        if alt == "ground":
            alt = -1
        elif not isinstance(alt, (int, float)):
            alt = None
        seen = a.get("seen_pos", a.get("seen", 0))
        seen = int(seen) if isinstance(seen, (int, float)) else 0
        if seen > 600:   # posicion demasiado vieja
            continue
        t = now - seen
        flight = (a.get("flight") or "").strip()
        reg = a.get("r") or ""
        typ = a.get("t") or ""
        airborne = alt is None or alt >= 0
        s = live.get(h)
        if airborne:
            if s and t - s["last"] > GAP:
                closed.append([h, s["f"], s["r"], s["t"], s["ss"], s["last"], s["lat"], s["lon"]])
                s = None
            if not s:
                s = live[h] = {"f": flight, "r": reg, "t": typ, "ss": t, "last": t, "lat": a["lat"], "lon": a["lon"]}
            s["last"] = max(s["last"], t)
            s["lat"], s["lon"] = a["lat"], a["lon"]
            if flight:
                s["f"] = flight
            tl = tracks[shard(h)].setdefault(h, [])
            if not tl or (t - tl[-1][0] >= TRACK_STEP and (tl[-1][1] != a["lat"] or tl[-1][2] != a["lon"])):
                gs = a.get("gs")
                tl.append([t, round(a["lat"], 4), round(a["lon"], 4), alt, int(gs) if isinstance(gs, (int, float)) else None])
                if len(tl) > TRACK_MAX:
                    del tl[0]
        since = s["ss"] if s else None
        mlat = 1 if (a.get("type") == "mlat" or a.get("mlat")) else 0
        vr = a.get("baro_rate", a.get("geom_rate"))
        gs = a.get("gs")
        trk = a.get("track")
        rows.append([h, flight, reg, typ, round(a["lat"], 5), round(a["lon"], 5), alt,
                     int(gs) if isinstance(gs, (int, float)) else None,
                     int(trk) if isinstance(trk, (int, float)) else None,
                     a.get("squawk"), seen, a.get("category"),
                     int(vr) if isinstance(vr, (int, float)) else None, mlat, since])

    # limpieza
    for h in [h for h, s in live.items() if now - s["last"] > GAP]:
        s = live.pop(h)
        closed.append([h, s["f"], s["r"], s["t"], s["ss"], s["last"], s["lat"], s["lon"]])
    st["ses"] = [r for r in closed if now - r[5] < HOY_KEEP]
    for c, tr in tracks.items():
        for h in list(tr):
            tr[h] = [p for p in tr[h] if now - p[0] < TRACK_KEEP]
            if not tr[h]:
                del tr[h]
        dump(os.path.join(d, "radar_tracks_%s.json" % c), {"ok": True, "now": now, "gap": GAP, "p": tr})

    dump(os.path.join(d, "radar_mil.json"), {"ok": True, "src": src, "lic": lic, "now": now, "total": len(ac),
                                             "n": len(rows), "f": FIELDS, "ac": rows})
    allses = list(st["ses"]) + [[h, s["f"], s["r"], s["t"], s["ss"], s["last"], s["lat"], s["lon"]] for h, s in live.items()]
    allses.sort(key=lambda r: r[5] - r[4], reverse=True)
    dump(os.path.join(d, "radar_hoy.json"), {"ok": True, "now": now, "gap": GAP, "since": st["since"], "src": src,
                                             "seen24": len(set(r[0] for r in allses)), "top": allses[:40]})
    dump(os.path.join(d, "radar_state.json"), st)
    print("ok: %d aviones (%s), %d misiones activas, %d cerradas" % (len(rows), src, len(live), len(st["ses"])))
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1] if len(sys.argv) > 1 else "radar-data"))
