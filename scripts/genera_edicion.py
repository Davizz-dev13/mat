#!/usr/bin/env python3
# Generador diario de noticias MAT (sistema independiente de Instinct).
# Derivado de Horizon (github.com/Thysrael/Horizon, licencia MIT, autor original Thysrael);
# adaptacion y cambios a nombre de David Gallardo. Pipeline congelado v2.1 (23 nov 2026) +
# cambios v2.2 (5 dic 2026): 6 feeds RSS, parser RDF, seleccion por titular (TPM plan gratuito).
# cambios v2.4 (8 dic 2026): generacion con effort medium y prompt que recorre frases (8 claims/par),
# reintentos de generacion ante JSON invalido, pre-filtro Jaccard 0.10 y hasta 3 pares por cluster.
# cambios v2.5 (8 dic 2026): seleccion determinista (clusters por solape de titulares, union-find) +
# UNA llamada LLM que aprueba mismo-suceso y linea editorial; se eliminan las 2 pasadas SEL que
# devolvian grupos basura (176 de 162 titulares en el run v2.4).
# cambios v2.6 (8 dic 2026): clasificacion en dos pasadas (temp 0.1/0.4) con union (una pasada varia
# entre 3 y 9 aprobados); pares que comparten articulo se funden en grupos de hasta 4 fuentes para
# elegir el par mas rico; filtro de documentos pobres (<5 frases); reintenta la generacion si da <4
# claims y se queda con el mejor intento. Puertas de fidelidad intactas.
# cambios v2.7 (8 dic 2026): generacion partida en dos llamadas (claims con sids + redaccion del item
# SOLO a partir de los claims verificados) en gpt-oss-120b effort medium, JSON parseado en cliente sin
# response_format (el modo JSON estricto dejaba completions vacias en el 20b a effort medium: rachas
# de 400). Clasificar/puerta/verificar siguen en el 20b.
# cambios v2.8 (8 dic 2026): mas materia prima (solape de titulares >=0.11, hasta 20 pares; dos feeds
# nuevos: France24 y The Guardian) y clasificador menos estricto (mismo-suceso probable; la estriccion
# la ponen la puerta GATE y la verificacion dual verbatim, que no cambian).
# cambios v3.0 (8 dic 2026): el solape de texto ya no descarta candidatos (baja a 0.04 y, si ninguno
# llega, entra el mejor par del grupo); el solape solo ordena. Quien decide mismo-suceso es la puerta
# GATE y los hechos la verificacion dual verbatim
# verbatim, intactas) y los articulos se leen hasta 4000 caracteres (Euronews cayo en el run v2.8 y
# solo 1 de 6 grupos pasaba el 0.10).
# La puerta de fidelidad NO cambia: mismo-suceso por LLM + >=3 claims con evidencia dual verbatim.
# Publica solo si una edicion completa de 5 items pasa TODAS las puertas; si no, no toca nada
# y queda la ultima edicion buena.
import asyncio, json, os, re, sys, html, subprocess, email.utils, datetime
from zoneinfo import ZoneInfo

MODEL=os.environ.get('MAT_MODEL','openai/gpt-oss-20b')
MODEL_GEN=os.environ.get('MAT_MODEL_GEN','openai/gpt-oss-120b')
KEY=os.environ['GROQ_API_KEY']
FEEDS={
 'BBC News':'https://feeds.bbci.co.uk/news/world/rss.xml',
 'Al Jazeera':'https://www.aljazeera.com/xml/rss/all.xml',
 'UN News':'https://news.un.org/feed/subscribe/en/news/topic/peace-and-security/feed/rss.xml',
 'Euronews':'https://www.euronews.com/rss?level=theme&name=news',
 'CNA':'https://www.channelnewsasia.com/api/v1/rss-outbound-feed?_format=xml&category=6511',
 'DW':'https://rss.dw.com/rdf/rss-en-world',
 'France24':'https://www.france24.com/en/rss',
 'The Guardian':'https://www.theguardian.com/world/rss',
}

def fold(s):
    for ch in '‐‑‒–—―': s=s.replace(ch,'-')
    for a,b in [('“','"'),('”','"'),('‘',"'"),('’',"'"),(' ',' '),(' ',' ')]: s=s.replace(a,b)
    return s
def cut(t,n=4000):
    t=t[:n];p=t.rfind('. ');return t[:p+1] if p>n*0.6 else t

ISO2_NAMES={'es':['spain','spanish','madrid'],'fr':['france','french','paris'],'de':['germany','german','berlin'],'it':['italy','italian','rome'],'gb':['britain','british','uk','london','united kingdom','england'],'pl':['poland','polish','warsaw'],'ua':['ukraine','ukrainian','kyiv'],'ru':['russia','russian','moscow','kremlin'],'cn':['china','chinese','beijing'],'us':['united states','u.s.','washington','american'],'mm':['myanmar','burma','rohingya'],'tr':['turkey','turkish','ankara','antalya'],'ir':['iran','iranian','tehran'],'il':['israel','israeli','jerusalem'],'ps':['palestine','palestinian','gaza','west bank'],'sa':['saudi','riyadh'],'bh':['bahrain','bahraini','manama'],'ae':['emirates','emirati','abu dhabi','dubai'],'ye':['yemen','yemeni','houthi','sanaa'],'sy':['syria','syrian','damascus'],'iq':['iraq','iraqi','baghdad'],'dk':['denmark','danish','copenhagen'],'se':['sweden','swedish','stockholm'],'no':['norway','norwegian','oslo'],'fi':['finland','finnish','helsinki'],'nl':['netherlands','dutch','amsterdam'],'be':['belgium','belgian','brussels'],'ch':['switzerland','swiss','geneva'],'at':['austria','austrian','vienna'],'gr':['greece','greek','athens'],'pt':['portugal','portuguese','lisbon'],'kr':['south korea','korean','seoul'],'kp':['north korea','pyongyang'],'jp':['japan','japanese','tokyo'],'in':['india','indian','new delhi'],'pk':['pakistan','pakistani','islamabad'],'af':['afghanistan','afghan','kabul'],'eg':['egypt','egyptian','cairo'],'so':['somalia','somali','mogadishu'],'sd':['sudan','sudanese','khartoum'],'et':['ethiopia','ethiopian','addis'],'ng':['nigeria','nigerian','abuja'],'za':['south africa','pretoria','cape town'],'cd':['congo','congolese','kinshasa'],'ke':['kenya','kenyan','nairobi'],'mx':['mexico','mexican'],'br':['brazil','brazilian','brasilia'],'ar':['argentina','argentine','buenos aires'],'co':['colombia','colombian','bogota'],'ve':['venezuela','venezuelan','caracas'],'cu':['cuba','cuban','havana'],'ca':['canada','canadian','ottawa'],'au':['australia','australian','canberra','sydney'],'nz':['new zealand','wellington'],'id':['indonesia','indonesian','jakarta'],'eu':['european union','brussels','bloc'],'un':['united nations'],'ge':['georgia','georgian','tbilisi'],'by':['belarus','belarusian','minsk'],'kpa':[],}

EDITORIAL="MAT publica geopolitica: conflictos, defensa, diplomacia, instituciones internacionales, sanciones, cumbres, seguridad. Fuera de linea: deportes, espectaculo, sucesos domesticos sin dimension internacional, mercados/empresas salvo impacto geopolitico, clima salvo negociacion internacional."
CLAS_SYS="""Para cada par de titulares (publishers distintos) decide: same_event = es PROBABLE que ambos titulares cubran el mismo suceso concreto (mismo incidente/anuncio, aunque con distinto enfoque; NO basta que compartan tema general o region) e in_line = el suceso encaja en la linea editorial: """+EDITORIAL+""" Un directo/live-blog que cubre muchos incidentes NO es el mismo suceso que un articulo de un solo incidente. JSON: {"verdicts":[{"pair":0,"same_event":true,"in_line":true}]}."""
SEL_SYS="""Agrupa estas noticias por SUCESO (mismo incidente/anuncio; no basta mismo tema o region). Para cada suceso con articulos de >=2 publishers distintos, decide si encaja en la linea editorial: """+EDITORIAL+"""
Devuelve JSON: {"groups":[{"title":"...","in_line":true,"item_indices":[1,5,9]}]}. Solo sucesos con >=2 publishers. Lista TODOS los sucesos cubiertos por >=2 publishers (suele haber 8-15 en 137 titulares); incluye los fuera de linea con in_line=false en vez de omitirlos. Ordena por relevancia geopolitica."""
CLAIMS_SYS="""De los 2 documentos dados (mismo suceso), extrae TODOS los hechos que AMBOS reportan. Cada documento llega como frases numeradas (sentences: s,t). REGLA DURA: cada claim debe afirmar un hecho que AMBOS documentos reportan, indicando la frase que lo sostiene en cada uno: sid0 (documento 0) y sid1 (documento 1). El claim solo puede decir lo que dicen esas dos frases; NO anadas cifras, nombres ni detalles que no esten en ellas. Si un hecho no tiene frase en uno de los documentos, no lo escribas. Recorre las frases del documento 0 en orden; para cada una que tenga equivalente en el documento 1 (mismo hecho, aunque con otras palabras), escribe el claim y sigue. El objetivo es 8 claims; entre dos articulos sobre el mismo suceso casi siempre hay 5 o mas. Devuelve SOLO un JSON: {"claims":[{"claim_es":"...","claim_en":"...","sid0":0,"sid1":0}]}."""
ITEM_SYS="""Eres redactor de MAT. Escribe el item a partir UNICAMENTE de los hechos verificados dados (claims bilingues; cada uno esta sostenido por dos fuentes independientes). Claves JSON: t_es/t_en (titular + desarrollo, <110 palabras cada uno), res_es/res_en (resumen, <45 palabras), por_que_es/por_que_en (por que importa geopoliticamente, <45 palabras), reg_es/reg_en (region), paises (ISO2 minusculas, SOLO paises explicitamente nombrados en los claims). No uses cifras, nombres ni hechos que no esten en los claims. Estilo sobrio e informativo, sin adjetivos valorativos. Devuelve SOLO un JSON con claves: t_es,t_en,res_es,res_en,por_que_es,por_que_en,reg_es,reg_en,paises."""
GEN_SYS="""Eres redactor de MAT. Con los 2 documentos dados (mismo suceso), escribe el item: t_es/t_en (titular+desarrollo, <110 palabras cada uno), res_es/res_en (<45), por_que_es/por_que_en (<45), reg_es/reg_en (region), paises (ISO2 minusculas, SOLO paises explicitamente nombrados en los textos), y claims bilingues (claim_es/claim_en), SIN citas ni referencias. Cada documento llega como frases numeradas (sentences: s,t). REGLA DURA: cada claim debe afirmar un hecho que AMBOS documentos reportan, y debes indicar la frase de cada documento que lo sostiene: sid0 = numero s de la frase del documento 0, sid1 = numero s de la frase del documento 1. El claim solo puede decir lo que dicen esas dos frases; NO anadas cifras, nombres ni detalles que no esten en ellas. Si no hay frase en uno de los documentos, no escribas el claim. COMO SACAR LOS CLAIMS: recorre las frases del documento 0 en orden, de la 0 a la ultima. Para CADA frase, busca si el documento 1 tiene una frase que afirme el mismo hecho, aunque con otras palabras; si la tiene, escribe el claim y pasa a la siguiente frase. Hechos tipicos compartidos: quien hizo o dijo que, donde, cuando, una cifra citada por ambos, que anuncio o acordo quien, que paso despues. Escribe TODOS los claims que existan; el objetivo es 8 y entre dos articulos sobre el mismo suceso casi siempre hay 5 o mas hechos compartidos. No escribas menos de 5 salvo que de verdad no haya mas. No rellenes con hechos de un solo documento. JSON con claves: t_es,t_en,res_es,res_en,por_que_es,por_que_en,reg_es,reg_en,paises,claims."""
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

def sents_of(doc,n=32):
    fd=fold(doc)
    return [x for x in re.split(r'(?<=[.!?])\s+',fd) if len(x)>40][:n]
def gen_payload(docs):
    return json.dumps({'documents':[{'source_index':j,'publisher':d['publisher'],'sentences':[{'s':i,'t':t} for i,t in enumerate(sents_of(d['text']))]} for j,d in enumerate(docs)]},ensure_ascii=False)

from openai import AsyncOpenAI
def parse_loose(txt):
    try: return json.loads(txt)
    except Exception: pass
    m=re.search(r'\{.*\}',txt or '',re.S)
    if m:
        try: return json.loads(m.group(0))
        except Exception: return None
    return None

async def llm(c,sys_,user,tok=6000,temp=0.1,effort='low',model=None,rf=True):
    kw={'model':model or MODEL,'messages':[{'role':'system','content':sys_},{'role':'user','content':user}],'temperature':temp,'max_tokens':tok,'extra_body':{'reasoning_effort':effort}}
    if rf: kw['response_format']={'type':'json_object'}
    r=await c.chat.completions.create(**kw)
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
    # Seleccion v2.5: pares candidatos por solape de titulares entre publishers (determinista),
    # luego UNA llamada LLM que aprueba mismo-suceso + linea editorial por cada par.
    pairs=[]
    for a in range(len(items)):
        for b in range(a+1,len(items)):
            if items[a]['publisher']==items[b]['publisher']: continue
            jj=jaccard(items[a]['title'],items[b]['title'])
            if jj>=0.11: pairs.append((jj,a,b))
    pairs.sort(key=lambda x:-x[0])
    pairs=pairs[:20]
    print('pares titulares >=0.11:',len(pairs))
    groups=[]
    if pairs:
        # Dos pasadas de clasificacion (temp 0.1 y 0.4) y union: una sola pasada varia mucho entre runs
        ok=set()
        for temp in (0.1,0.4):
            await asyncio.sleep(65)
            try:
                ask=[{'pair':k,'a':items[a]['title'],'b':items[b]['title']} for k,(jj,a,b) in enumerate(pairs)]
                out=json.loads(await llm(c,CLAS_SYS,json.dumps(ask,ensure_ascii=False),4000,temp))
                ok|={v['pair'] for v in out.get('verdicts',[]) if v.get('same_event') and v.get('in_line')}
            except Exception as e:
                print('clasif fallo:',type(e).__name__)
        # Pares que comparten articulo = mismo suceso con 3+ fuentes: se funden en un grupo (tope 4)
        grupos_idx=[]
        for k in sorted(ok):
            jj,a,b=pairs[k]
            colocado=False
            for gr in grupos_idx:
                if a in gr or b in gr:
                    if a not in gr and len(gr)<4: gr.append(a)
                    if b not in gr and len(gr)<4: gr.append(b)
                    colocado=True; break
            if not colocado: grupos_idx.append([a,b])
        groups=[{'title':items[gr[0]]['title'],'in_line':True,'item_indices':gr} for gr in grupos_idx]
    print('grupos aprobados (mismo suceso + en linea):',len(groups))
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
            if txt and len(sents_of(txt))>=5: docs.append({'i':i,'publisher':items[i]['publisher'],'title':items[i]['title'],'published':items[i]['published'],'url':items[i]['url'],'text':cut(txt)})
        pairs=[]
        for a in range(len(docs)):
            for b in range(a+1,len(docs)):
                if docs[a]['publisher']==docs[b]['publisher']: continue
                pairs.append((jaccard(docs[a]['text'],docs[b]['text']),a,b))
        pairs.sort(key=lambda x:-x[0])
        good=[x for x in pairs if x[0]>=0.04][:3]
        if not good and pairs: good=pairs[:1]  # el solape solo ordena; la puerta GATE decide
        if good:
            cand.append({'cluster':gi,'title':g.get('title',''),'overlap':round(good[0][0],3),'docs':[docs[good[0][1]],docs[good[0][2]]],
                         'alt':[[docs[x[1]],docs[x[2]]] for x in good[1:]]})
    print('candidatos a puerta:',len(cand))
    if not cand:
        print('SIN EDICION: ningun par elegible'); return
    flat=[]
    for p0 in cand:
        flat.append({k:v for k,v in p0.items() if k!='alt'})
    for p0 in cand:
        for al in p0.get('alt',[]):
            flat.append({'cluster':p0['cluster'],'title':p0['title'],'overlap':0,'docs':al})
    cand=flat
    print('pares a puerta (incl. alternativos):',len(cand))
    await asyncio.sleep(65)
    gates=json.loads(await llm(c,GATE_SYS,json.dumps([{'pair':k,'a':p['docs'][0]['title'],'b':p['docs'][1]['title']} for k,p in enumerate(cand)],ensure_ascii=False),1500))
    ok={v['pair'] for v in gates.get('verdicts',[]) if v.get('same_event')}
    cand=[p for k,p in enumerate(cand) if k in ok]
    print('pasan puerta mismo-suceso:',len(cand))
    # Generacion + verificacion dual por cluster, en orden de relevancia, hasta 5 items limpios
    clean=[]
    for p in cand:
        if len(clean)>=5: break
        if any(c0['cluster']==p['cluster'] for c0 in clean): continue  # un item por suceso
        await asyncio.sleep(65)  # rate limit del plan gratuito antes de cada gen
        docs=p['docs']
        claims=None
        for intento in range(3):
            try:
                rr=await llm(c,CLAIMS_SYS,gen_payload(docs),4000,0.1,'medium',MODEL_GEN,False)
                cl2=(parse_loose(rr) or {}).get('claims')
                if isinstance(cl2,list) and cl2 and (claims is None or len(cl2)>len(claims)): claims=cl2
                if isinstance(cl2,list) and len(cl2)>=4: break
            except Exception as e:
                print('cluster',p['cluster'],'claims intento',intento,'exc:',type(e).__name__)
            await asyncio.sleep(30)
        if not claims:
            print('cluster',p['cluster'],'FAIL gen'); continue
        await asyncio.sleep(65)
        try:
            perdoc=[]
            for cl in claims:
                pd=[]
                for j,d in enumerate(docs):
                    ws=[w for ov,w in region_windows(d['text'],cl['claim_es'],cl['claim_en'],topk=4)][:2]
                    ss=sents_of(d['text']); sid=cl.get('sid%d'%j)
                    if isinstance(sid,int) and 0<=sid<len(ss) and not any(ss[sid] in w or w in ss[sid] for w in ws):
                        ws=[ss[sid]]+ws   # la frase citada por el generador va primero; el verificador sigue decidiendo
                    elif isinstance(sid,int) and 0<=sid<len(ss):
                        pass
                    pd.append(ws)
                perdoc.append(pd)
            ask=[]
            for k,cl in enumerate(claims):
                for j in range(2):
                    ask.append({'claim':k,'doc':j,'claim_es':cl['claim_es'],'claim_en':cl['claim_en'],'windows':[{'w':i,'text':w[:400]} for i,w in enumerate(perdoc[k][j])]})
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
        await asyncio.sleep(65)
        try:
            ik=await llm(c,ITEM_SYS,json.dumps({'claims':kept,'fuentes':[d['publisher'] for d in docs]},ensure_ascii=False),3000,0.1,'medium',MODEL_GEN,False)
            result=parse_loose(ik) or {}
        except Exception as e:
            print('cluster',p['cluster'],'FAIL item exc:',type(e).__name__); continue
        if not result.get('t_es') or not result.get('t_en'):
            print('cluster',p['cluster'],'FAIL item'); continue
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
