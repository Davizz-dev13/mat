#!/usr/bin/env python3
# Generador diario de noticias MAT (sistema independiente de Instinct).
# Derivado de Horizon (github.com/Thysrael/Horizon, licencia MIT, autor original Thysrael);
# adaptacion y cambios a nombre de David Gallardo. Pipeline congelado v2.1 (23 nov 2026) +
# cambios v2.2 (5 dic 2026): 6 feeds RSS, parser RDF, seleccion por titular (TPM plan gratuito).
# Publica solo si una edicion completa de 5 items pasa TODAS las puertas; si no, no toca nada
# y queda la ultima edicion buena.
import asyncio, json, os, re, sys, html, subprocess, email.utils, datetime
from zoneinfo import ZoneInfo

MODEL=os.environ.get('MAT_MODEL','openai/gpt-oss-20b')
KEY=os.environ['GROQ_API_KEY']
FEEDS={
 'BBC News':'https://feeds.bbci.co.uk/news/world/rss.xml',
 'Al Jazeera':'https://www.aljazeera.com/xml/rss/all.xml',
 'UN News':'https://news.un.org/feed/subscribe/en/news/topic/peace-and-security/feed/rss.xml',
 'Euronews':'https://www.euronews.com/rss?level=theme&name=news',
 'CNA':'https://www.channelnewsasia.com/api/v1/rss-outbound-feed?_format=xml&category=6511',
 'DW':'https://rss.dw.com/rdf/rss-en-world',
}

def fold(s):
    for ch in '‐‑‒–—―': s=s.replace(ch,'-')
    for a,b in [('“','"'),('”','"'),('‘',"'"),('’',"'"),(' ',' '),(' ',' ')]: s=s.replace(a,b)
    return s
def cut(t,n=3000):
    t=t[:n];p=t.rfind('. ');return t[:p+1] if p>n*0.6 else t

ISO2_NAMES={'es':['spain','spanish','madrid'],'fr':['france','french','paris'],'de':['germany','german','berlin'],'it':['italy','italian','rome'],'gb':['britain','british','uk','london','united kingdom','england'],'pl':['poland','polish','warsaw'],'ua':['ukraine','ukrainian','kyiv'],'ru':['russia','russian','moscow','kremlin'],'cn':['china','chinese','beijing'],'us':['united states','u.s.','washington','american'],'mm':['myanmar','burma','rohingya'],'tr':['turkey','turkish','ankara','antalya'],'ir':['iran','iranian','tehran'],'il':['israel','israeli','jerusalem'],'ps':['palestine','palestinian','gaza','west bank'],'sa':['saudi','riyadh'],'bh':['bahrain','bahraini','manama'],'ae':['emirates','emirati','abu dhabi','dubai'],'ye':['yemen','yemeni','houthi','sanaa'],'sy':['syria','syrian','damascus'],'iq':['iraq','iraqi','baghdad'],'dk':['denmark','danish','copenhagen'],'se':['sweden','swedish','stockholm'],'no':['norway','norwegian','oslo'],'fi':['finland','finnish','helsinki'],'nl':['netherlands','dutch','amsterdam'],'be':['belgium','belgian','brussels'],'ch':['switzerland','swiss','geneva'],'at':['austria','austrian','vienna'],'gr':['greece','greek','athens'],'pt':['portugal','portuguese','lisbon'],'kr':['south korea','korean','seoul'],'kp':['north korea','pyongyang'],'jp':['japan','japanese','tokyo'],'in':['india','indian','new delhi'],'pk':['pakistan','pakistani','islamabad'],'af':['afghanistan','afghan','kabul'],'eg':['egypt','egyptian','cairo'],'so':['somalia','somali','mogadishu'],'sd':['sudan','sudanese','khartoum'],'et':['ethiopia','ethiopian','addis'],'ng':['nigeria','nigerian','abuja'],'za':['south africa','pretoria','cape town'],'cd':['congo','congolese','kinshasa'],'ke':['kenya','kenyan','nairobi'],'mx':['mexico','mexican'],'br':['brazil','brazilian','brasilia'],'ar':['argentina','argentine','buenos aires'],'co':['colombia','colombian','bogota'],'ve':['venezuela','venezuelan','caracas'],'cu':['cuba','cuban','havana'],'ca':['canada','canadian','ottawa'],'au':['australia','australian','canberra','sydney'],'nz':['new zealand','wellington'],'id':['indonesia','indonesian','jakarta'],'eu':['european union','brussels','bloc'],'un':['united nations'],'ge':['georgia','georgian','tbilisi'],'by':['belarus','belarusian','minsk'],'kpa':[],}

EDITORIAL="MAT publica geopolitica: conflictos, defensa, diplomacia, instituciones internacionales, sanciones, cumbres, seguridad. Fuera de linea: deportes, espectaculo, sucesos domesticos sin dimension internacional, mercados/empresas salvo impacto geopolitico, clima salvo negociacion internacional."
SEL_SYS="""Agrupa estas noticias por SUCESO (mismo incidente/anuncio; no basta mismo tema o region). Para cada suceso con articulos de >=2 publishers distintos, decide si encaja en la linea editorial: """+EDITORIAL+"""
Devuelve JSON: {"groups":[{"title":"...","in_line":true,"item_indices":[1,5,9]}]}. Solo sucesos con >=2 publishers. Lista TODOS los sucesos cubiertos por >=2 publishers (suele haber 8-15 en 137 titulares); incluye los fuera de linea con in_line=false en vez de omitirlos. Ordena por relevancia geopolitica."""
GEN_SYS="""Eres redactor de MAT. Con los 2 documentos dados (mismo suceso), escribe el item: t_es/t_en (titular+desarrollo, <110 palabras cada uno), res_es/res_en (<45), por_que_es/por_que_en (<45), reg_es/reg_en (region), paises (ISO2 minusculas, SOLO paises explicitamente nombrados en los textos), y claims bilingues (claim_es/claim_en), SIN citas ni referencias. REGLA DURA: cada claim debe afirmar un hecho que AMBOS documentos reportan (cada uno con sus palabras). Escribe 4-6 claims si hay tantos hechos compartidos; si hay menos, escribe solo los que existan (minimo 0). No rellenes con hechos de un solo documento. JSON con claves: t_es,t_en,res_es,res_en,por_que_es,por_que_en,reg_es,reg_en,paises,claims."""
VER_SYS="""Verificador estricto. Para cada claim y sus ventanas candidatas (texto verbatim de la fuente), elige el indice de la ventana que sostiene DIRECTAMENTE el claim (mismo suceso, actores, hechos) o -1 si ninguna. JSON: {"verdicts":[{"claim":0,"doc":0,"window":1}]}. Ante la duda, -1."""
GATE_SYS="""For each pair decide if both articles report the SAME single event (same incident/announcement, possibly different angles), versus merely sharing a topic or region. JSON only: {"verdicts":[{"pair":0,"same_event":true}]}. Strict: different incidents within the same conflict are NOT the same event; a live-blog covering many incidents is NOT the same event as a single-incident article."""

def region_windows(doc, claim_es, claim_en, topk=3):
    fd=fold(doc)
    ct=set(re.findall(r"[a-z0-9']+",(claim_es+' '+claim_en).lower()))
    sents=[s for s in re.split(r'(?<=[.!?])\s+',fd) if len(s)>40]
    scored=[]
    for s in sents:
        st=set(re.findall(r"[a-z0-9']+",s.lower()))
        if not st: continue
        ov=len(ct&st)/max(1,len(ct|st))
        scored.append((ov,s))
    scored.sort(key=lambda x:-x[0])
    out=[]
    for ov,s in scored:
        if len(out)>=topk: break
        if any(s in o[1] or o[1] in s for o in out): continue
        out.append((ov,s))
    return out

from openai import AsyncOpenAI
async def llm(c,sys_,user,tok=6000):
    r=await c.chat.completions.create(model=MODEL,messages=[{'role':'system','content':sys_},{'role':'user','content':user}],temperature=0.1,max_tokens=tok,response_format={'type':'json_object'},extra_body={'reasoning_effort':'low'})
    return r.choices[0].message.content

def fetch_feeds():
    items=[]; counts={}
    for pub,url in FEEDS.items():
        try:
            r=subprocess.run(['curl','-sL','--compressed','--max-time','25','-A','Mozilla/5.0',url],capture_output=True,timeout=35)
            body=r.stdout.decode('utf-8','replace')
        except Exception:
            body=''
        n0=len(items)
        for m in re.finditer(r'(?s)<item(?:\s[^>]*)?>(.*?)</item>',body):
            b=m.group(1)
            def g(tag):
                mm=re.search(r'<%s[^>]*>(?:<!\[CDATA\[)?(.*?)(?:\]\]>)?</%s>'%(tag,tag),b,re.S)
                return html.unescape(mm.group(1).strip()) if mm else ''
            t,l,p,s=g('title'),g('link'),g('pubDate') or g('date') or g('dc:date',),g('description')
            if t and l and l.startswith('http'): items.append({'publisher':pub,'title':t,'url':l,'published':p,'summary':re.sub(r'<[^>]+>','',s)})
        counts[pub]=len(items)-n0
    return items,counts

def fetch_text(url):
    try:
        r=subprocess.run(['curl','-sL','--compressed','--max-time','25','-A','Mozilla/5.0',url],capture_output=True,timeout=35)
        body=r.stdout.decode('utf-8','replace')
        body=re.sub(r'(?s)<(script|style)[^>]*>.*?</\1>',' ',body)
        txt=re.sub(r'<[^>]+>',' ',body)
        return re.sub(r'\s+',' ',html.unescape(txt)).strip()
    except Exception:
        return ''

def jaccard(a,b):
    ta=set(re.findall(r"[a-z0-9']+",fold(a).lower())); tb=set(re.findall(r"[a-z0-9']+",fold(b).lower()))
    return len(ta&tb)/max(1,len(ta|tb))

def pdate(s):
    if not s: return ''
    try: return email.utils.parsedate_to_datetime(s).date().isoformat()
    except Exception:
        try: return datetime.datetime.fromisoformat(s.replace('Z','+00:00')).date().isoformat()
        except Exception: return ''

async def main():
    c=AsyncOpenAI(api_key=KEY,base_url='https://api.groq.com/openai/v1',max_retries=0)
    items,counts=fetch_feeds()
    print('items:',len(items),'| by pub:',counts)
    # Seleccion por titular (v2.2)
    lst=[{'i':i,'publisher':it['publisher'],'title':it['title']} for i,it in enumerate(items)]
    out=json.loads(await llm(c,SEL_SYS,json.dumps(lst,ensure_ascii=False),6000))
    groups=out.get('groups',[])
    print('grupos:',len(groups),'| in_line:',sum(1 for g in groups if g.get('in_line')))
    # Mejor par por cluster (solape Jaccard >=0.12, publishers distintos)
    cand=[]
    for gi,g in enumerate(groups):
        if not g.get('in_line'): continue
        idxs=[i for i in (g.get('item_indices') or []) if isinstance(i,int) and 0<=i<len(items)]
        pubs={items[i]['publisher'] for i in idxs}
        if len(pubs)<2: continue
        docs=[]
        for i in idxs[:4]:
            txt=fetch_text(items[i]['url'])
            if txt: docs.append({'i':i,'publisher':items[i]['publisher'],'title':items[i]['title'],'published':items[i]['published'],'url':items[i]['url'],'text':cut(txt)})
        pairs=[]
        for a in range(len(docs)):
            for b in range(a+1,len(docs)):
                if docs[a]['publisher']==docs[b]['publisher']: continue
                pairs.append((jaccard(docs[a]['text'],docs[b]['text']),a,b))
        pairs.sort(key=lambda x:-x[0])
        if pairs and pairs[0][0]>=0.12:
            ov,a,b=pairs[0]
            cand.append({'cluster':gi,'title':g.get('title',''),'overlap':round(ov,3),'docs':[docs[a],docs[b]]})
    print('candidatos >=0.12:',len(cand))
    if not cand:
        print('SIN EDICION: ningun par elegible'); return
    await asyncio.sleep(65)
    gates=json.loads(await llm(c,GATE_SYS,json.dumps([{'pair':k,'a':p['docs'][0]['title'],'b':p['docs'][1]['title']} for k,p in enumerate(cand)],ensure_ascii=False),1500))
    ok={v['pair'] for v in gates.get('verdicts',[]) if v.get('same_event')}
    cand=[p for k,p in enumerate(cand) if k in ok]
    print('pasan puerta mismo-suceso:',len(cand))
    # Generacion + verificacion dual por cluster, en orden de relevancia, hasta 5 items limpios
    clean=[]
    for p in cand:
        if len(clean)>=5: break
        await asyncio.sleep(65)  # rate limit del plan gratuito antes de cada gen
        docs=p['docs']
        try:
            raw=json.loads(await llm(c,GEN_SYS,json.dumps({'documents':[{'source_index':j,'publisher':d['publisher'],'text':d['text']} for j,d in enumerate(docs)]},ensure_ascii=False)))
            claims=raw.get('claims')
            if not isinstance(claims,list) or not claims:
                await asyncio.sleep(30)
                raw=json.loads(await llm(c,GEN_SYS,json.dumps({'documents':[{'source_index':j,'publisher':d['publisher'],'text':d['text']} for j,d in enumerate(docs)]},ensure_ascii=False)))
                claims=raw.get('claims')
            if not isinstance(claims,list) or not claims:
                print('cluster',p['cluster'],'FAIL gen'); continue
        except Exception as e:
            print('cluster',p['cluster'],'FAIL gen exc:',type(e).__name__); continue
        await asyncio.sleep(65)
        try:
            perdoc=[]
            for cl in claims:
                pd=[]
                for j,d in enumerate(docs):
                    ws=[w for ov,w in region_windows(d['text'],cl['claim_es'],cl['claim_en'])][:2]
                    pd.append(ws)
                perdoc.append(pd)
            ask=[]
            for k,cl in enumerate(claims):
                for j in range(2):
                    ask.append({'claim':k,'doc':j,'claim_es':cl['claim_es'],'claim_en':cl['claim_en'],'windows':[{'w':i,'text':w[:350]} for i,w in enumerate(perdoc[k][j])]})
            vout=json.loads(await llm(c,VER_SYS,json.dumps(ask,ensure_ascii=False),5000))
            ver={}
            for v in vout.get('verdicts',[]):
                ver.setdefault(str(v['claim']),{})[str(v.get('doc'))]=v.get('window',-1)
        except Exception as e:
            print('cluster',p['cluster'],'FAIL verify exc:',type(e).__name__); continue
        kept=[]
        for k,cl in enumerate(claims):
            ev=[]
            for j in range(2):
                w=ver.get(str(k),{}).get(str(j),-1)
                if isinstance(w,int) and 0<=w<len(perdoc[k][j]):
                    ev.append({'source_index':j,'quote':perdoc[k][j][w]})
            if len(ev)==2:
                kept.append({'claim_es':cl['claim_es'],'claim_en':cl['claim_en'],'evidence':ev})
        print('cluster',p['cluster'],'dual-verified',len(kept),'of',len(claims))
        if len(kept)<3:
            print('cluster',p['cluster'],'FAIL dual<3'); continue
        result={kk:vv for kk,vv in raw.items() if kk!='claims'}
        corpus=' '.join(d['text'] for d in docs).lower()
        norm=[]
        for cc in result.get('paises') or []:
            c2=str(cc).lower()
            if c2 in norm: continue
            names=ISO2_NAMES.get(c2)
            if names and any(n in corpus for n in names): norm.append(c2)
        result['paises']=norm
        result['fuentes']=[{'n':docs[j]['publisher'],'url':docs[j]['url'],'d':pdate(docs[j]['published'])} for j in (0,1)]
        clean.append({'item':result,'evidence_claims':kept,'cluster':p['cluster'],'title':p['title']})
    print('items limpios:',len(clean))
    if len(clean)<5:
        print('SIN EDICION: menos de 5 items limpios; queda la ultima edicion buena'); return
    # Edicion completa: escribe noticias.json (fecha/actualizado en hora de Madrid) con archivo de 14 bloques
    now=datetime.datetime.now(ZoneInfo('Europe/Madrid'))
    fecha=now.date().isoformat()
    act=now.strftime('%Y-%m-%dT%H:%M')+now.strftime('%z')[:3]+':'+now.strftime('%z')[3:]
    try:
        old=json.load(open('noticias.json'))
    except Exception:
        old=None
    arch=[]
    if old and old.get('fecha') and old['fecha']!=fecha:
        arch.append({'fecha':old['fecha'],'actualizado':old['actualizado'],'items':old['items']})
    if old:
        arch+= [b for b in old.get('archivo',[]) if b.get('fecha')!=fecha]
    seen=set(); ded=[]
    for b in arch:
        if b['fecha'] in seen: continue
        seen.add(b['fecha']); ded.append(b)
    ded=ded[:14]
    ed={'fecha':fecha,'actualizado':act,'items':[c2['item'] for c2 in clean[:5]],'archivo':ded}
    with open('noticias.json','w') as f:
        f.write(json.dumps(ed,ensure_ascii=False,separators=(',',':'))+'\n')
    # Evidencia del run (solo log de Actions, no se commitea)
    with open('/tmp/edicion-evidencia.json','w') as f:
        json.dump([{'cluster':c2['cluster'],'title':c2['title'],'claims_dual':len(c2['evidence_claims']),'fuentes':c2['item']['fuentes']} for c2 in clean[:5]],f,ensure_ascii=False,indent=1)
    print('EDICION ESCRITA:',fecha,act,'| archivo:',[b['fecha'] for b in ded])

asyncio.run(main())
