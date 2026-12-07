/* M.A.T — OSINT (#/osint): manual de 20 capítulos (opcional, osint_manual.js), calculadora solar y «Detective OSINT»
   (#/osint/detective): casos de geolocalización y verificación de pies de foto modelados con el método de verificación
   profesional (procedencia, fuente, fecha, lugar, motivo; informe con nivel de confianza).
   Fotos: solo Wikimedia Commons con licencia CC BY / CC BY-SA / CC0 (nunca «dominio público», para no mezclar obras
   del gobierno de EE. UU.). Se muestra siempre el autor, la licencia y el enlace a Commons.
   El reto de cada día se genera solo con la fecha (ciudad y foto elegidas de forma determinista), así que no se acaba:
   hay 600+ ciudades y miles de fotos. Si Commons falla, se usa la lista fija osint_pool.json.
   Código propio de M.A.T. Mapa: imágenes de satélite de Esri (como el Radar) y Leaflet (BSD-2). */
const EN=()=>window.MAT_LANG==='en'; const L2=(es,en)=>EN()?en:es;
const esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const V=()=>(document.querySelector('script[data-v]')||{getAttribute:()=>'1'}).getAttribute('data-v');
const API='https://commons.wikimedia.org/w/api.php';
const BAD=/nude|naked|erotic|sex|bikini|porn|corpse|dead|killed|massacre|bomb|explos|warfare|battle|destroy|ruin|damage|riot|protest|demonstrat|accident|crash|fire|burn|attack|blood|victim|weapon|gun|soldier|army|military|tank|missile|navy|naval|warship|frigate|destroyer|submarine|aircraft carrier|air force|airbase|air base|\bbase\b|fleet|marine corps|garrison|barracks|fighter jet|nato|police|funeral|prison|hospital|patient|child|girl|boy|woman|women|portrait|selfie|people|crowd|slum|poverty|refugee|terror|genocide|logo|map of|diagram|flag of/i;
const MULT=[1,.75,.5,.25];
let APP=null,H=null,CITIES=null,POOL=null,LP=null,GAME=null;

function css(){ if(document.getElementById('osint-css')) return; const s=document.createElement('style'); s.id='osint-css'; s.textContent=
'.os{max-width:900px;margin:0 auto}.os h1{margin:6px 0 8px}.os .lead{color:var(--mu);line-height:1.5;margin:0 0 14px}'
+'.os-rec{border:1px solid var(--ac);background:rgba(143,154,106,.08);border-radius:var(--r);padding:14px;margin:0 0 14px}.os-rec b{display:block;margin-bottom:4px}.os-rec p{margin:0 0 10px;color:var(--mu);line-height:1.45}'
+'.os-big{display:flex;align-items:center;gap:14px;padding:18px;border:1px solid var(--line);border-radius:var(--r);background:radial-gradient(120% 140% at 0% 50%,#1a2229 0%,#0d1013 60%);text-decoration:none;color:var(--tx);margin:0 0 12px}'
+'.os-big svg{flex:none}.os-big .t{font-size:18px;font-weight:700}.os-big .d{color:var(--mu);font-size:14px;margin-top:3px;line-height:1.4}.os-big .ch{margin-left:auto;color:var(--dim);font-size:22px}'
+'.os-pdf{background:transparent!important;color:#c8f03c!important;border:1.5px solid #c8f03c!important;font-weight:700}.os-pdf:hover{background:rgba(200,240,60,.12)!important}.os-acts{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin:12px 0 0}.os-acts .btn,.os-pdf{display:inline-flex;align-items:center;justify-content:center;gap:8px;min-height:46px;box-sizing:border-box;text-align:center;margin:0}.os-prog{display:block;margin:12px 0 0}.os-acts .btn{padding-left:8px;padding-right:8px;white-space:nowrap;font-size:14.5px}.os-acts .os-pdf svg{flex:none}.os-row{display:flex;gap:8px;flex-wrap:wrap;margin:10px 0}.os-tabs{display:flex;gap:8px;margin:0 0 12px}.os-tabs a{flex:1;text-align:center;padding:10px;border:1px solid var(--line);border-radius:var(--r);text-decoration:none;color:var(--mu);background:var(--s1)}.os-tabs a.on{color:var(--tx);border-color:var(--ac);background:var(--s2)}'
+'.os-img{position:relative;background:#000;border:1px solid var(--line);border-radius:var(--r);overflow:hidden;min-height:200px}.os-img img{display:block;width:100%;max-height:60vh;object-fit:contain;background:#000}'
+'.os-cr{font-size:11px;color:var(--dim);margin:6px 0 10px;line-height:1.4}.os-cr a{color:var(--mu)}'
+'.os-clues{margin:10px 0}.os-clue{padding:8px 10px;border-left:3px solid var(--ac);background:var(--s1);margin:6px 0;border-radius:0 var(--r) var(--r) 0;line-height:1.4}'
+'.os-map{height:340px;border:1px solid var(--line);border-radius:var(--r);margin:10px 0;background:#0b0e11}.os-res{border:1px solid var(--line);border-radius:var(--r);padding:14px;background:var(--s1);margin:10px 0}'
+'.os-pts{font-size:34px;font-weight:800;color:var(--ac2)}.os-man h2{margin:22px 0 6px;font-size:18px}.os-man p,.os-man li{line-height:1.55;color:var(--tx)}.os-man ul{padding-left:20px}.os-man .src{font-size:13px;color:var(--mu)}'
+'.os-st{color:var(--mu);font-size:13px;margin:0 0 10px}.os-case{border:1px solid var(--line);border-radius:var(--r);background:var(--s1);padding:10px 12px;margin:0 0 10px;font-size:14px;line-height:1.45}.os-case b{color:var(--ac2)}.os-case .k{color:var(--dim);font-size:12px;text-transform:uppercase;letter-spacing:.04em}'
+'.os-conf{display:flex;gap:8px;flex-wrap:wrap;margin:10px 0}.os-conf label{flex:1 1 30%;min-width:96px;border:1px solid var(--line);border-radius:var(--r);padding:8px;background:var(--s1);cursor:pointer;font-size:13px;line-height:1.3}.os-conf input{margin-right:6px}.os-conf label.on{border-color:var(--ac);background:var(--s2)}.os-conf small{display:block;color:var(--dim)}'
+'.os-bar{height:8px;border-radius:4px;background:var(--s2);overflow:hidden;margin:6px 0}.os-bar i{display:block;height:100%;background:var(--ac)}'
+'.osf{margin:14px 0}.osf img{width:100%;border-radius:var(--r);border:1px solid var(--line);background:#000}.osf figcaption{font-size:13px;color:var(--mu);margin-top:6px;line-height:1.4}.osc{font-size:11px;color:var(--dim);margin-top:4px}.osc a{color:var(--mu)}'
+'.osv{width:100%;height:auto;border:1px solid var(--line);border-radius:var(--r);margin:10px 0;background:#0f1114}.osx{border:1px solid var(--line);border-radius:var(--r);background:var(--s1);margin:12px 0;overflow:hidden}.osxh{padding:8px 10px;background:var(--s2);font-weight:700;font-size:13px}.osx table{width:100%;border-collapse:collapse;font-size:13px}.osx td{padding:6px 10px;border-top:1px solid var(--line);vertical-align:top}.osx td:first-child{color:var(--mu);width:34%}.osxf{padding:8px 10px;color:var(--dim);font-size:12px;border-top:1px solid var(--line)}.osn{border-left:3px solid var(--dim);padding:6px 10px;color:var(--mu);font-size:13px}'
+'.os-toc a{display:flex;gap:10px;align-items:baseline;padding:10px 12px;border:1px solid var(--line);border-radius:var(--r);background:var(--s1);margin:6px 0;text-decoration:none;color:var(--tx)}.os-toc a.rd{border-color:var(--ac)}.os-toc .n{color:var(--ac2);font-weight:700;min-width:26px}.os-toc .m{margin-left:auto;color:var(--dim);font-size:12px;white-space:nowrap}'
+'.os-in{display:flex;gap:8px;flex-wrap:wrap;margin:8px 0}.os-in label{display:flex;flex-direction:column;font-size:12px;color:var(--mu);flex:1 1 120px}.os-in input,.os-in select{min-height:40px;background:var(--s1);color:var(--tx);border:1px solid var(--line);border-radius:var(--r);padding:0 10px;font-size:14px;font-family:inherit}.os-tb{width:100%;border-collapse:collapse;font-size:13px;margin:8px 0}.os-tb td,.os-tb th{padding:5px 8px;border-top:1px solid var(--line);text-align:left}'
+'.os-btn{background:var(--ac);color:#0b0c0d;border-color:var(--ac);font-weight:700}.os .btn[disabled]{opacity:.45;cursor:default}';
 document.head.appendChild(s); }

/* ---------- utilidades ---------- */
function rng(seed){ let a=seed>>>0; return function(){ a=(a+0x6D2B79F5)|0; let t=Math.imul(a^(a>>>15),1|a); t=(t+Math.imul(t^(t>>>7),61|t))^t; return ((t^(t>>>14))>>>0)/4294967296; }; }
function hav(a,b,c,d){ const R=6371,p=Math.PI/180,x=Math.sin((c-a)*p/2)**2+Math.cos(a*p)*Math.cos(c*p)*Math.sin((d-b)*p/2)**2; return 2*R*Math.asin(Math.sqrt(x)); }
function madridDay(){ const s=new Intl.DateTimeFormat('en-CA',{timeZone:'Europe/Madrid'}).format(new Date()); const [y,m,d]=s.split('-').map(Number); return {key:s,n:Math.floor((Date.UTC(y,m-1,d)-Date.UTC(2026,11,7))/864e5)+1}; }
function fmt(n){ return Math.round(n).toLocaleString(EN()?'en-GB':'es-ES'); }
function store(k,v){ try{ if(v===undefined) return JSON.parse(localStorage.getItem(k)||'null'); localStorage.setItem(k,JSON.stringify(v)); }catch(e){ return null; } }
function leaflet(){ if(window.L&&window.L.map) return Promise.resolve(window.L); if(LP) return LP;
  LP=new Promise((res,rej)=>{ if(!document.querySelector('link[href^="leaflet.css"]')){ const l=document.createElement('link'); l.rel='stylesheet'; l.href='leaflet.css?v='+V(); document.head.appendChild(l); }
    const s=document.createElement('script'); s.src='leaflet.js?v='+V(); s.onload=()=>{ if(window.L&&window.L.map) res(window.L); else { LP=null; rej(new Error('leaflet')); } }; s.onerror=()=>{ LP=null; rej(new Error('leaflet')); }; document.head.appendChild(s); });
  return LP; }
function jget(f){ return fetch(f+'?v='+V()).then(r=>{ if(!r.ok) throw new Error(f); return r.json(); }); }
let TEMAS=null;
function loadTemas(){ return TEMAS?Promise.resolve(TEMAS):jget('osint_temas.json').then(x=>TEMAS=x).catch(()=>TEMAS={}); }
const PDF_ICO='<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 4v11"/><path d="M7 11l5 5 5-5"/><path d="M5 20h14"/></svg>';
function tema(){ const t=store('mat_osint_tema'); return t==='puertos'||t==='historicos'||t==='granguerra'?t:''; }
function loadData(){ return Promise.all([CITIES?CITIES:jget('osint_ciudades.json').then(x=>CITIES=x), POOL?POOL:jget('osint_pool.json').then(x=>POOL=x)]); }

/* ---------- generación de retos ---------- */
const strip=s=>{ const d=document.createElement('div'); d.innerHTML=String(s||''); return (d.textContent||'').trim().slice(0,80)||'?'; };
async function fromCity(c){ /* c = [es,en,pais,paisen,cont,lat,lon] */
  const u=API+'?'+new URLSearchParams({action:'query',format:'json',origin:'*',generator:'geosearch',ggscoord:c[5]+'|'+c[6],ggsradius:'6000',ggsnamespace:'6',ggslimit:'50',
    prop:'imageinfo|categories|coordinates',iiprop:'url|size|extmetadata|mime',iiurlwidth:'1000',cllimit:'500',colimit:'50'});
  const ac=new AbortController(), tm=setTimeout(()=>ac.abort(),4500); let r; try{ r=await fetch(u,{signal:ac.signal}); } finally{ clearTimeout(tm); } if(!r.ok) throw new Error('commons'); const j=await r.json(); if(!j.query) return null;
  const out=[];
  for(const pg of Object.values(j.query.pages)){
    const ii=(pg.imageinfo||[])[0]; if(!ii||ii.mime!=='image/jpeg'||!pg.coordinates) continue;
    const m=ii.extmetadata||{}, lic=(m.LicenseShortName||{}).value||''; if(!/^(CC BY|CC0)/.test(lic)) continue;
    if(ii.width<1400||ii.width<ii.height*1.2) continue;
    const cats=(pg.categories||[]).map(x=>x.title).join(' ');
    if(BAD.test(pg.title+' '+cats+' '+(((m.ImageDescription||{}).value)||'').slice(0,200))) continue;
    const sc=(/Quality images/.test(cats)?3:0)+(/Featured pictures/.test(cats)?3:0)+(/Valued image/.test(cats)?1:0)+Math.min(ii.width*ii.height/2e7,1);
    out.push({sc,k:pg.pageid,t:pg.title.slice(5),u:ii.thumburl,pg:ii.descriptionurl,lat:pg.coordinates[0].lat,lon:pg.coordinates[0].lon,lic,lu:(m.LicenseUrl||{}).value||'',au:strip((m.Artist||{}).value)});
  }
  out.sort((a,b)=>b.sc-a.sc||a.k-b.k); return out;
}
function mk(c,im,src){ return {es:c[0],en:c[1],pais:c[2],paisen:c[3],cont:c[4],lat:im.lat,lon:im.lon,u:im.u,pg:im.pg,t:im.t,lic:im.lic,lu:im.lu,au:im.au,src}; }
async function liveChallenge(R,top,minSc,tries,LIST){ LIST=LIST||CITIES; /* R: generador pseudoaleatorio; top: nº de mejores fotos entre las que elegir.
  Prueba varias ciudades a la vez (el orden decide, así el reto diario sigue siendo el mismo) con un tope de tiempo total. */
  const t0=Date.now(); let dead=false;
  for(let i=0;i<tries&&Date.now()-t0<9000&&!dead;i+=3){ const cs=[0,1,2].map(()=>LIST[Math.floor(R()*LIST.length)]), picks=[0,1,2].map(()=>R());
    const res=await Promise.all(cs.map(c=>fromCity(c).catch(()=>undefined)));
    if(res.every(x=>x===undefined)) dead=true; /* sin red o límite de Commons: se usa el fondo de fotos revisadas */
    for(let k=0;k<3;k++){ const L=res[k]; if(L&&L.length&&L[0].sc>=minSc){ const n=Math.min(top,L.length); return mk(cs[k],L[Math.floor(picks[k]*n)],'live'); } } }
  return null; }
function poolChallenge(R){ const PP=POOL.filter(x=>!x.tema), p=PP[Math.floor(R()*PP.length)]; return {es:p.es,en:p.en,pais:p.pais,paisen:p.paisen,cont:p.cont,lat:p.lat,lon:p.lon,u:p.u,pg:p.pg,t:p.t,lic:p.lic,lu:p.lu,au:p.au,src:'pool'}; }
async function dailyChallenge(){ const d=madridDay(), k='mat_osint_c_'+d.key, c=store(k); if(c) return {d,c};
  let ch=await liveChallenge(rng(d.n*7919+13),3,3,12); if(!ch) ch=poolChallenge(rng(d.n*7919+13));
  store(k,ch); return {d,c:ch}; }
let NEXT=null,NEXTT='';
async function makeFree(){ const R=Math.random, t=tema();
  if(t){ const pp=POOL.filter(x=>x.tema===t); if(pp.length){ const p=pp[Math.floor(R()*pp.length)]; return Object.assign({},p,{src:'pool'}); } }
  let ch=await liveChallenge(R,6,3,3)||await liveChallenge(R,6,1,3); if(!ch) ch=poolChallenge(R); return ch; }
async function freeChallenge(){ const p=(NEXTT===tema())?NEXT:null; NEXT=null; let ch=null; if(p){ try{ ch=await Promise.race([p,new Promise(r=>setTimeout(()=>r(null),300))]); }catch(e){} } if(!ch) ch=await makeFree(); setTimeout(()=>{ NEXTT=tema(); NEXT=makeFree().then(c=>{ const im=new Image(); im.referrerPolicy='no-referrer'; im.src=c.u; return c; }).catch(()=>null); },1500); return ch; }

/* ---------- progreso (guardado en el navegador) ---------- */
const RANKS=[[0,'Aprendiz','Trainee'],[3000,'Observador','Observer'],[10000,'Analista','Analyst'],[25000,'Analista sénior','Senior analyst'],[60000,'Jefe de equipo','Team lead'],[120000,'Maestro OSINT','OSINT master']];
function stats(){ return store('mat_osint_stats')||{}; }
function rankOf(xp){ let i=0; RANKS.forEach((r,k)=>{ if(xp>=r[0]) i=k; }); const n=RANKS[i+1]; return {name:L2(RANKS[i][1],RANKS[i][2]),next:n?L2(n[1],n[2]):null,pct:n?Math.round((xp-RANKS[i][0])/(n[0]-RANKS[i][0])*100):100,left:n?n[0]-xp:0}; }
function rankHTML(xp){ const r=rankOf(xp||0); return '<div class="os-case"><span class="k">'+L2('Tu rango','Your rank')+'</span><br><b>'+esc(r.name)+'</b> · '+fmt(xp||0)+' XP'+(r.next?'<div class="os-bar"><i style="width:'+r.pct+'%"></i></div><small>'+L2('Te faltan '+fmt(r.left)+' XP para «'+r.next+'»','You need '+fmt(r.left)+' XP for "'+r.next+'"')+'</small>':'')+'</div>'; }
function addXP(n){ const st=stats(); st.xp=(st.xp||0)+n; store('mat_osint_stats',st); return st; }

/* ---------- pistas como técnicas reales ---------- */
function clues(c){
  const lat=c.lat, zone=Math.abs(lat)<23.5?L2('zona tropical','tropical zone'):Math.abs(lat)>=66.5?L2('zona polar','polar zone'):L2('zona templada','temperate zone');
  const hemi=lat>=0?L2('hemisferio norte','northern hemisphere'):L2('hemisferio sur','southern hemisphere');
  const cont={'Europa':'Europe','Asia':'Asia','África':'Africa','América del Norte':'North America','América del Sur':'South America','Oceanía':'Oceania','Eurasia':'Eurasia'}[c.cont]||c.cont;
  return [[L2('Clima, vegetación y sol','Climate, vegetation and sun'),L2('Por la luz y el entorno, está en el '+hemi+', en la '+zone+'.','From the light and surroundings, it is in the '+hemi+', in the '+zone+'.')],
          [L2('Arquitectura y rótulos','Architecture and signage'),L2('Continente: '+c.cont+'.','Continent: '+cont+'.')],
          [L2('Matrículas, idioma y señales','Plates, language and road signs'),L2('País: '+c.pais+'.','Country: '+(c.paisen||c.pais)+'.')]]; }
const BRIEF=[
 ['Una cuenta nueva difunde esta foto con la etiqueta «última hora». Tu editor te pide ubicarla antes de usarla.','A new account is spreading this photo tagged "breaking". Your editor asks you to place it before using it.','Cuenta anónima, creada hace pocos días','Anonymous account, created days ago'],
 ['Te llega por un grupo de mensajería reenviada muchas veces. Nadie sabe quién la hizo. Tu misión es situarla en el mapa.','It reaches you through a much-forwarded messaging group. Nobody knows who took it. Your task is to place it on the map.','Reenviada, autor desconocido','Forwarded, unknown author'],
 ['Una ONG pide ayuda para confirmar dónde se tomó la imagen que acompaña a un informe.','An NGO asks for help confirming where the image attached to a report was taken.','Documento adjunto, sin coordenadas','Attached document, no coordinates'],
 ['Un equipo de verificación sospecha que la imagen está reutilizada. Antes de buscar versiones antiguas, hay que saber dónde está.','A verification team suspects the image is reused. Before looking for older versions, the place must be known.','Publicación con pie de foto dudoso','Post with a doubtful caption'],
 ['Un colega te pasa una foto sin metadatos y te pide una primera localización para orientar al resto del equipo.','A colleague gives you a photo without metadata and asks for a first location to guide the rest of the team.','Archivo sin metadatos (EXIF vacío)','File without metadata (empty EXIF)']];
const BRIEF_T={
 puertos:[
  ['Un archivo de museo marítimo conserva esta foto sin pie. El equipo quiere saber en qué puerto o ciudad se hizo.','A maritime museum archive holds this photo with no caption. The team wants to know in which port or city it was taken.','Archivo de museo, sin pie de foto','Museum archive, no caption'],
  ['Una publicación dice que este buque está en otro puerto. Antes de contrastar su nombre y su historia, hay que ubicar la foto.','A post says this ship is in another port. Before checking its name and history, the photo has to be placed.','Publicación con lugar dudoso','Post with a doubtful place'],
  ['Un estudiante de historia naval te envía esta imagen de un barco o puerto y pregunta de dónde es.','A naval history student sends you this image of a ship or port and asks where it is from.','Consulta de un lector','Reader question']],
 historicos:[
  ['Una guía histórica publica esta foto de un lugar de memoria sin decir dónde está. Tu tarea es situarlo.','A history guide publishes this photo of a memorial site without saying where it is. Your task is to place it.','Material divulgativo, sin lugar','Educational material, no place given'],
  ['Una cuenta dice que esta foto es de otro frente y otra guerra. Primero hay que saber dónde está de verdad.','An account says this photo is from another front and another war. First you must know where it really is.','Publicación con contexto dudoso','Post with doubtful context'],
  ['Un archivo digital recibe esta foto sin ficha. El equipo necesita una primera localización para catalogarla.','A digital archive receives this photo without a record. The team needs a first location to catalogue it.','Archivo sin ficha','Archive item without a record']],
 granguerra:[
  ['Un museo de la Gran Guerra recibe esta foto sin etiqueta. Hay que situar el lugar antes de catalogarla.','A First World War museum receives this photo with no label. The place must be found before cataloguing it.','Donación sin etiqueta','Unlabelled donation'],
  ['Una cuenta dice que esta foto muestra un frente actual. Es un lugar histórico de una guerra de hace un siglo. Averigua cuál.','An account says this photo shows a current front. It is a historic site from a war a century ago. Find out which.','Contexto falso: foto antigua presentada como actual','False context: old photo shown as current'],
  ['Un equipo de patrimonio de la Gran Guerra prepara una ruta de memoria y necesita ubicar esta foto.','A First World War heritage team prepares a memorial route and needs this photo placed.','Fotografía de visita sin coordenadas','Visit photo without coordinates']]};
function briefFor(R,id,c){ const BL=(c&&c.tema&&BRIEF_T[c.tema])||BRIEF; const b=BL[Math.floor(R()*BL.length)]; return '<div class="os-case"><span class="k">'+L2('Ficha del caso','Case file')+' · OSINT-'+id+'</span><br>'+L2(b[0],b[1])+'<br><span class="k">'+L2('Fuente','Source')+':</span> '+L2(b[2],b[3])+' · <span class="k">'+L2('Tu tarea','Your task')+':</span> '+L2('localizar el punto de la foto y emitir un informe con tu nivel de confianza.','locate the photo and report with your confidence level.')+'</div>'; }
const CONF=[['pos',L2('Posible','Possible'),L2('hasta 1.500 km','within 1,500 km'),1500,200,-100],['pro',L2('Probable','Likely'),L2('hasta 300 km','within 300 km'),300,500,-400],['con',L2('Confirmado','Confirmed'),L2('hasta 50 km','within 50 km'),50,1000,-1000]];

/* ---------- pantallas ---------- */
function head(sub,sub2){ return H.crumbs([[L2('Inicio','Home'),'#/'],sub?['OSINT','#/osint']:['OSINT'],...(sub?[sub2?[sub,sub2]:[sub]]:[])]); }
const ICON='<svg viewBox="0 0 48 48" width="48" height="48" aria-hidden="true"><circle cx="21" cy="21" r="12" fill="none" stroke="#8f9a6a" stroke-width="1.8"/><path d="M30 30l11 11" stroke="#8f9a6a" stroke-width="2.4" stroke-linecap="round"/><path d="M21 14v14M14 21h14" stroke="#8f9a6a" stroke-width="1.2"/></svg>';
let MAN={},MIMG=null;
async function loadManual(){ const k=EN()?'en':'es'; if(MAN[k]) return MAN[k]; const m=await import(EN()?('./osint_manual_en.js?v='+V()):('./osint_manual.js?v='+V())); MIMG=MIMG||await jget('osint_manual_img.json'); m.setImages(MIMG); MAN[k]=m; return m; }
function readSet(){ return store('mat_osint_read')||[]; }
function card(href,t,d){ return '<a class="os-big" href="'+href+'">'+ICON+'<div><div class="t">'+t+'</div><div class="d">'+d+'</div></div><div class="ch">›</div></a>'; }
async function home(){
  css(); const st=stats(); let total=20,mins=60; try{ const m=await loadManual(); total=m.CH.length; mins=m.CH.reduce((a,c)=>a+c.min,0); }catch(e){}
  const rd=readSet().length;
  const h=head()+'<div class="os" data-noi18n><h1>OSINT</h1><p class="lead">'+L2('OSINT es «inteligencia de fuentes abiertas»: sacar conclusiones usando solo información pública, como fotos, mapas, registros oficiales y noticias. Ejércitos, policías y periodistas lo usan para comprobar qué pasa de verdad: dónde se grabó un vídeo, cuándo, quién lo subió y si ha sido manipulado.','OSINT means open-source intelligence: drawing conclusions using only public information such as photos, maps, official records and news. Armies, police and journalists use it to check what is really happening: where a video was filmed, when, who posted it and whether it was manipulated.')+'</p>'
  +'<div class="os-rec"><b>'+L2('Te recomendamos leer el manual primero','We recommend reading the manual first')+'</b><p>'+L2('Son '+total+' capítulos cortos (unos '+mins+' minutos en total) sobre cómo se falsean los contenidos y cómo se verifican: búsqueda inversa, metadatos, geolocalización, cronolocalización, fuentes y satélite. No es obligatorio: puedes ir directo a los casos.','It has '+total+' short chapters (about '+mins+' minutes in total) on how content gets faked and how it is verified: reverse search, metadata, geolocation, chronolocation, sources and satellite. It is not required: you can go straight to the cases.')+'</p><div class="os-acts"><a class="btn os-btn" href="#/osint/manual"><span>'+L2('Abrir el manual','Open the manual')+'</span></a><a class="btn os-pdf" href="manuales/pdf/osint-manual-'+(EN()?'en':'es')+'.pdf" download>'+PDF_ICO+'<span>'+L2('Descargar PDF','Download PDF')+'</span></a></div>'+(rd?'<span class="os-st os-prog">'+L2('Llevas '+rd+' de '+total+' capítulos','You have read '+rd+' of '+total+' chapters')+'</span>':'')+'</div>'
  +card('#/osint/detective',L2('Detective OSINT: abrir los casos','Detective OSINT: open the cases'),L2('Casos reales de verificación: localiza fotos, decide si un pie de foto es cierto y firma tu informe con un nivel de confianza. Caso nuevo cada día y modo sin fin.','Real-style verification cases: locate photos, decide whether a caption is true and sign your report with a confidence level. New case every day plus an endless mode.'))
  +card('#/osint/herramientas',L2('Herramientas: calculadora solar','Tools: solar calculator'),L2('Para cronolocalizar: calcula la altura y la dirección del sol y la sombra en cualquier lugar, fecha y hora.','For chronolocation: compute sun height, direction and shadow at any place, date and time.'))
  +rankHTML(st.xp)+(st.streak?'<p class="os-st">'+L2('Racha del caso diario: '+st.streak+' días · Mejor caso: '+fmt(st.best||0)+' puntos','Daily case streak: '+st.streak+' days · Best case: '+fmt(st.best||0)+' points')+'</p>':'')
  +'<p class="os-cr">'+L2('Solo usamos fotos con licencia libre de Wikimedia Commons y no mostramos contenido violento. Todo con fuentes públicas.','We only use freely licensed photos from Wikimedia Commons and show no violent content. Public sources only.')+'</p></div>';
  H.set(h,'OSINT');
}
async function manual(n){
  css(); let m; try{ m=await loadManual(); }catch(e){ H.set(head(L2('Manual','Manual'))+'<div class="os" data-noi18n><p class="sub">'+L2('No se pudo cargar el manual.','Could not load the manual.')+'</p></div>','OSINT'); return; }
  if(!/^#\/osint\/manual/.test(location.hash)) return;
  const CH=m.CH, rd=readSet(); const warn='';
  if(!n||n<1||n>CH.length){
    const tot=CH.reduce((a,c)=>a+c.min,0);
    H.set(head(L2('Manual','Manual'))+'<div class="os" data-noi18n><h1>'+L2('Manual de OSINT y verificación','OSINT and verification manual')+'</h1>'+warn+'<p class="lead">'+L2('Opcional, pero recomendado antes de los casos. '+CH.length+' capítulos, unos '+tot+' minutos. Cómo se falsean imágenes y vídeos, y cómo se comprueban con métodos públicos. Todo con fuentes citadas, ejemplos reales y sin imágenes violentas.','Optional but recommended before the cases. '+CH.length+' chapters, about '+tot+' minutes. How images and videos get faked and how they are checked with public methods. Everything sourced, real examples, no violent images.')+'</p><p><a class="btn os-pdf" href="manuales/pdf/osint-manual-'+(EN()?'en':'es')+'.pdf" download>'+PDF_ICO+'<span>'+L2('Descargar PDF','Download PDF')+'</span></a></p><div class="os-toc">'
      +CH.map((c,i)=>'<a href="#/osint/manual/'+(i+1)+'"'+(rd.includes(i+1)?' class="rd"':'')+'><span class="n">'+(i+1)+'</span><span>'+esc(c.t)+'</span><span class="m">'+(rd.includes(i+1)?'✓ ':'')+c.min+' min</span></a>').join('')+'</div>'
      +'<div class="os-row"><a class="btn os-btn" href="#/osint/manual/'+(Math.min(rd.length+1,CH.length))+'">'+(rd.length?L2('Seguir leyendo','Continue'):L2('Empezar','Start'))+' ›</a><a class="btn" href="#/osint/detective">Detective OSINT ›</a> <a class="btn os-pdf" href="manuales/pdf/osint-manual-'+(EN()?'en':'es')+'.pdf" download>'+PDF_ICO+'<span>'+L2('Descargar PDF','Download PDF')+'</span></a></div></div>','OSINT');
    return; }
  const c=CH[n-1]; if(!rd.includes(n)){ rd.push(n); store('mat_osint_read',rd); }
  H.set(head(L2('Manual','Manual'),'#/osint/manual')+'<div class="os os-man" data-noi18n><p class="os-st">'+L2('Capítulo '+n+' de '+CH.length+' · '+c.min+' min','Chapter '+n+' of '+CH.length+' · '+c.min+' min')+'</p><h1>'+esc(c.t)+'</h1>'+warn+c.h
    +'<h2>'+L2('Fuentes y para saber más','Sources and further reading')+'</h2><ul class="src">'+c.s.map(s=>'<li><a href="'+esc(s[1])+'" target="_blank" rel="noopener">'+esc(s[0])+'</a></li>').join('')+'</ul>'
    +'<div class="os-row">'+(n>1?'<a class="btn" href="#/osint/manual/'+(n-1)+'">‹ '+L2('Anterior','Previous')+'</a>':'<a class="btn" href="#/osint/manual">‹ '+L2('Índice','Index')+'</a>')+'<a class="btn" href="#/osint/manual">'+L2('Índice','Index')+'</a>'+(n<CH.length?'<a class="btn os-btn" href="#/osint/manual/'+(n+1)+'">'+L2('Siguiente','Next')+' ›</a>':'<a class="btn os-btn" href="#/osint/detective">'+L2('Ir a los casos','Go to the cases')+' ›</a>')+'</div></div>',c.t);
  [].forEach.call(document.querySelectorAll('img[data-fig]'),im=>{ const f=MIMG[im.getAttribute('data-fig')]; if(!f) return; im.src=f.u; const cr=document.querySelector('[data-cr="'+im.getAttribute('data-fig')+'"]'); if(cr) cr.innerHTML=L2('Foto','Photo')+': '+esc(f.au)+' · <a href="'+esc(f.lu||f.pg)+'" target="_blank" rel="noopener">'+esc(f.lic)+'</a> · <a href="'+esc(f.pg)+'" target="_blank" rel="noopener">Wikimedia Commons</a>'; });
  window.scrollTo(0,0);
}

/* ---------- calculadora solar (algoritmo público de SunCalc, BSD) ---------- */
const RAD=Math.PI/180, OBL=RAD*23.4397;
function sunPos(date,lat,lng){ const d=date.getTime()/864e5-0.5+2440588-2451545, lw=RAD*-lng, phi=RAD*lat, M=RAD*(357.5291+0.98560028*d), C=RAD*(1.9148*Math.sin(M)+0.02*Math.sin(2*M)+0.0003*Math.sin(3*M)), Lg=M+C+RAD*102.9372+Math.PI,
  dec=Math.asin(Math.sin(OBL)*Math.sin(Lg)), ra=Math.atan2(Math.sin(Lg)*Math.cos(OBL),Math.cos(Lg)), Hh=RAD*(280.16+360.9856235*d)-lw-ra;
  return {alt:Math.asin(Math.sin(phi)*Math.sin(dec)+Math.cos(phi)*Math.cos(dec)*Math.cos(Hh))/RAD, az:((Math.atan2(Math.sin(Hh),Math.cos(Hh)*Math.sin(phi)-Math.tan(dec)*Math.cos(phi))/RAD+180)%360+360)%360}; }
const COMP=az=>['N','NE','E','SE','S','SW','W','NW'][Math.round(az/45)%8];
async function tools(){
  css(); try{ await loadData(); }catch(e){}
  const day=madridDay().key;
  H.set(head(L2('Calculadora solar','Solar calculator'))+'<div class="os" data-noi18n><h1>'+L2('Calculadora solar','Solar calculator')+'</h1><p class="lead">'+L2('Herramienta de cronolocalización: dado un lugar, una fecha y una hora, calcula la altura del sol, su dirección y cuánto mide la sombra de un objeto. Compara con lo que ves en una foto para saber si la fecha y la hora que cuentan son posibles. Es una estimación (sin refracción ni horario de verano automático).','Chronolocation tool: given a place, date and time, it computes sun height, direction and the shadow length of an object. Compare with what a photo shows to see whether the claimed date and time are possible. It is an estimate (no refraction, no automatic daylight saving).')+'</p>'
   +'<div class="os-in"><label>'+L2('Ciudad (escribe para buscar)','City (type to search)')+'<input id="slc" list="slcl" placeholder="Madrid"></label><label>'+L2('Latitud','Latitude')+'<input id="sla" type="number" step="0.001" value="40.417"></label><label>'+L2('Longitud','Longitude')+'<input id="slo" type="number" step="0.001" value="-3.704"></label></div>'
   +'<datalist id="slcl">'+CITIES.map(c=>'<option value="'+esc(c[0])+' ('+esc(c[2])+')">').join('')+'</datalist>'
   +'<div class="os-in"><label>'+L2('Fecha','Date')+'<input id="sld" type="date" value="'+day+'"></label><label>'+L2('Hora local','Local time')+'<input id="slt" type="time" value="12:00"></label><label>'+L2('Diferencia con UTC (horas)','UTC offset (hours)')+'<input id="slz" type="number" step="0.5" value="1"></label><label>'+L2('Altura del objeto (m)','Object height (m)')+'<input id="slh" type="number" step="0.1" value="1.8"></label></div>'
   +'<div class="os-res" id="slr"></div><table class="os-tb" id="slt2"></table><p class="os-cr">'+L2('Algoritmo: posición solar de SunCalc (licencia BSD-2). Para contrastar, usa también suncalc.org.','Algorithm: SunCalc solar position (BSD-2 licence). To cross-check, also use suncalc.org.')+'</p><div class="os-row"><a class="btn" href="#/osint/manual/13">'+L2('Capítulo de cronolocalización','Chronolocation chapter')+' ›</a><a class="btn" href="#/osint">‹ OSINT</a></div></div>','OSINT');
  const $=id=>document.getElementById(id);
  const calc=()=>{ const lat=+$('sla').value, lon=+$('slo').value, z=+$('slz').value, hh=+$('slh').value; const [y,mo,d]=$('sld').value.split('-').map(Number); const [h,mi]=$('slt').value.split(':').map(Number);
    if(!isFinite(lat)||!isFinite(lon)||!y) return; const at=(hr)=>sunPos(new Date(Date.UTC(y,mo-1,d,hr-z,0)),lat,lon);
    const p=sunPos(new Date(Date.UTC(y,mo-1,d,h-z,mi)),lat,lon);
    $('slr').innerHTML=p.alt<=0?'<b>'+L2('El sol está bajo el horizonte a esa hora.','The sun is below the horizon at that time.')+'</b>':'<div class="os-pts">'+p.alt.toFixed(1)+'°</div><p>'+L2('Altura del sol. Dirección: ','Sun height. Direction: ')+'<b>'+p.az.toFixed(0)+'° ('+COMP(p.az)+')</b>. '+L2('La sombra apunta hacia el lado contrario ('+((p.az+180)%360).toFixed(0)+'°) y mide ','The shadow points the opposite way ('+((p.az+180)%360).toFixed(0)+'°) and is ')+'<b>'+(hh/Math.tan(p.alt*RAD)).toFixed(2)+' m</b> '+L2('para un objeto de '+hh+' m.','for a '+hh+' m object.')+'</p>';
    let rows='<tr><th>'+L2('Hora','Time')+'</th><th>'+L2('Altura','Height')+'</th><th>'+L2('Dirección','Direction')+'</th><th>'+L2('Sombra','Shadow')+'</th></tr>';
    for(let hr=6;hr<=20;hr++){ const q=at(hr); rows+='<tr><td>'+hr+':00</td><td>'+(q.alt>0?q.alt.toFixed(1)+'°':'—')+'</td><td>'+(q.alt>0?q.az.toFixed(0)+'° '+COMP(q.az):'—')+'</td><td>'+(q.alt>0.5?(hh/Math.tan(q.alt*RAD)).toFixed(2)+' m':'—')+'</td></tr>'; }
    $('slt2').innerHTML=rows; };
  $('slc').onchange=()=>{ const v=$('slc').value; const c=CITIES.find(x=>(x[0]+' ('+x[2]+')')===v); if(c){ $('sla').value=c[5]; $('slo').value=c[6]; $('slz').value=Math.round(c[6]/15); calc(); } };
  ['sla','slo','sld','slt','slz','slh'].forEach(i=>$(i).oninput=calc); calc();
}

/* ---------- Detective OSINT ---------- */
async function detective(mode){
  css(); const free=mode==='libre', pie=mode==='pie';
  H.set(head('Detective')+'<div class="os" data-noi18n><h1>Detective OSINT</h1><p class="sub">'+L2('Cargando el caso…','Loading the case…')+'</p></div>','Detective OSINT');
  let d,c;
  try{ await loadData(); if(free||pie){ c=await freeChallenge(); } else { const x=await dailyChallenge(); d=x.d; c=x.c; } }
  catch(e){ H.set(head('Detective')+'<div class="os" data-noi18n><h1>Detective OSINT</h1><p class="sub">'+L2('No se pudo cargar el caso. Comprueba la conexión y recarga.','Could not load the case. Check your connection and reload.')+'</p></div>','Detective OSINT'); return; }
  if(!/^#\/osint\/detective/.test(location.hash)) return;
  const done=!free&&!pie&&store('mat_osint_r_'+d.key);
  const caseId=free||pie?Math.floor(Math.random()*9000+1000):d.n;
  const G=GAME={c,free,pie,used:0,guess:null,d,fin:!!done};
  /* afirmación del pie de foto (modo pie): 50% cierta, 50% falsa */
  let claim=null;
  if(pie){ const R=Math.random, real=(c.es===undefined)?null:c; const tru=R()<.5; let fc=null;
    if(!tru){ const pool=CITIES.filter(x=>x[2]!==c.pais&&(R()<.5?x[4]===c.cont:true)); const same=pool.filter(x=>x[4]===c.cont); const arr=(same.length&&R()<.6)?same:pool; fc=arr[Math.floor(R()*arr.length)]; }
    claim={tru,name:tru?(EN()?c.en:c.es):(EN()?fc[1]:fc[0]),pais:tru?(EN()?(c.paisen||c.pais):c.pais):(EN()?fc[3]:fc[2]),lat:tru?c.lat:fc[5],lon:tru?c.lon:fc[6]}; }
  const tabs='<div class="os-tabs"><a href="#/osint/detective"'+(!free&&!pie?' class="on"':'')+'>'+L2('Caso de hoy','Today')+'</a><a href="#/osint/detective/libre"'+(free?' class="on"':'')+'>'+L2('Sin fin','Endless')+'</a><a href="#/osint/detective/pie"'+(pie?' class="on"':'')+'>'+L2('¿Pie de foto?','Caption?')+'</a></div>'+(free||pie?'<div class="os-tabs os-tema">'+[['',L2('Todo','All')],['puertos',L2('Puertos y barcos','Ports and ships')],['historicos',L2('Lugares históricos de guerra','Historic war sites')],['granguerra',L2('Gran Guerra: memoriales y museos','First World War: memorials and museums')]].map(x=>'<a href="#" data-t="'+x[0]+'"'+(tema()===x[0]?' class="on"':'')+'>'+x[1]+'</a>').join('')+'</div>':'');
  const cr='<div class="os-cr">'+L2('Foto','Photo')+': '+esc(c.au)+' · <a href="'+esc(c.lu||c.pg)+'" target="_blank" rel="noopener">'+esc(c.lic)+'</a> · <a href="'+esc(c.pg)+'" target="_blank" rel="noopener">Wikimedia Commons</a></div>';
  const hintBtn='<div class="os-row"><button class="btn" id="oshint">'+L2('Aplicar una técnica (pista)','Apply a technique (clue)')+'</button>'+(free||pie?'<button class="btn" id="osskip">'+L2('Saltar caso','Skip case')+'</button>':'')+'</div>';
  const R0=free||pie?Math.random:rng(d.n*31+7);
  const intro=pie?'<div class="os-case"><span class="k">'+L2('Ficha del caso','Case file')+' · OSINT-'+caseId+'</span><br>'+L2('Una publicación dice que esta foto es de','A post says this photo is from')+' <b>'+esc(claim.name)+', '+esc(claim.pais)+'</b>. '+L2('Verifica el pie de foto: ¿es cierto o es contexto falso?','Check the caption: is it true or false context?')+'</div>':briefFor(R0,caseId,c);
  const body=pie?hintBtn+'<div class="os-row"><button class="btn os-btn" id="ostrue">'+L2('Es cierto','It is true')+'</button><button class="btn os-btn" id="osfalse">'+L2('Es falso (otro lugar)','It is false (another place)')+'</button></div><div id="osres"></div>'
    :hintBtn+'<div class="os-map" id="osmap"></div><div class="os-conf" id="osconf">'+CONF.map((x,i)=>'<label'+(i===1?' class="on"':'')+'><input type="radio" name="osc" value="'+i+'"'+(i===1?' checked':'')+'>'+x[1]+'<small>'+x[2]+'</small></label>').join('')+'</div><div class="os-row"><button class="btn os-btn" id="osok" disabled>'+L2('Toca el mapa para marcar tu localización','Tap the map to mark your location')+'</button></div><div id="osres"></div>';
  H.set(head('Detective')+'<div class="os" data-noi18n><h1>Detective OSINT'+(free||pie?'':' · #'+d.n)+'</h1>'+tabs
   +'<p class="os-st">'+L2('¿Primera vez? <a href="#/osint/manual">Lee el manual</a> (opcional). ','First time? <a href="#/osint/manual">Read the manual</a> (optional). ')+(pie?L2('Cada técnica que aplicas resta XP.','Each technique you apply costs XP.'):L2('Cada técnica resta puntos y tu informe lleva un nivel de confianza. Máximo 6.000.','Each technique costs points and your report carries a confidence level. Maximum 6,000.'))+'</p>'+intro
   +'<div class="os-img"><img id="osimg" alt="'+L2('Foto del caso','Case photo')+'" src="'+esc(c.u)+'" referrerpolicy="no-referrer"></div>'+cr+'<div class="os-clues" id="osclues"></div>'+body+'</div>','Detective OSINT');
  const img=document.getElementById('osimg'); img.onerror=()=>{ if(free||pie){ detective(mode); } else if(c.src!=='pool'){ const d0=madridDay(); store('mat_osint_c_'+d0.key,poolChallenge(rng(d0.n*7919+13))); detective(mode); } else { img.alt=L2('No se pudo cargar la foto.','Could not load the photo.'); } };
  document.getElementById('oshint').onclick=()=>{ if(G.fin||G.used>=3) return; const t=clues(c)[G.used]; G.used++; const e=document.createElement('div'); e.className='os-clue'; e.innerHTML='<b>'+G.used+'. '+esc(t[0])+'</b><br>'+esc(t[1]); document.getElementById('osclues').appendChild(e); if(G.used>=3) document.getElementById('oshint').disabled=true; };
  if(free||pie) document.getElementById('osskip').onclick=()=>{ detective(mode); };
  [].forEach.call(document.querySelectorAll('.os-tema a'),a=>{ a.onclick=e=>{ e.preventDefault(); store('mat_osint_tema',a.getAttribute('data-t')); NEXT=null; detective(mode); }; });
  const out=document.getElementById('osres');
  if(pie){
    const ans=(says)=>{ if(G.fin) return; G.fin=true; document.getElementById('ostrue').disabled=true; document.getElementById('osfalse').disabled=true; document.getElementById('oshint').disabled=true;
      const ok=(says===claim.tru), st=stats(); const dd=hav(claim.lat,claim.lon,c.lat,c.lon); let xp=0;
      if(ok){ st.ps=(st.ps||0)+1; xp=Math.round(300*MULT[G.used])+Math.min(st.ps*25,250); } else st.ps=0;
      st.xp=(st.xp||0)+xp; store('mat_osint_stats',st);
      const real=(EN()?c.en:c.es)+', '+(EN()?(c.paisen||c.pais):c.pais);
      out.innerHTML='<div class="os-res"><div class="os-pts">'+(ok?'+'+fmt(xp)+' XP':L2('Fallo','Miss'))+'</div><p><b>'+(ok?L2('Correcto.','Correct.'):L2('No era eso.','Not quite.'))+'</b> '+(claim.tru?L2('El pie de foto era cierto: la foto es de ','The caption was true: the photo is from '):L2('El pie de foto era falso (contexto falso). La foto es de ','The caption was false (false context). The photo is from '))+'<b>'+esc(real)+'</b>'+(claim.tru?'.':L2('. El pie decía '+fmt(dd)+' km más lejos.','. The caption was off by '+fmt(dd)+' km.'))+'</p>'
        +(ok&&st.ps>1?'<p class="os-st">'+L2('Racha de aciertos: '+st.ps,'Streak: '+st.ps)+'</p>':'')+rankHTML(st.xp)
        +'<p class="os-cr">'+L2('En un caso real, tras esto buscarías versiones anteriores de la imagen (búsqueda inversa) y comprobarías la cuenta que la publicó. Capítulos 5 y 9 del manual.','In a real case you would next look for earlier versions (reverse search) and check the account that posted it. Manual chapters 5 and 9.')+'</p><div class="os-row"><button class="btn os-btn" id="osnext">'+L2('Siguiente caso','Next case')+' ›</button><a class="btn" href="#/osint/manual/5">'+L2('Leer sobre contexto falso','Read about false context')+'</a></div></div>';
      document.getElementById('osnext').onclick=()=>detective('pie'); };
    document.getElementById('ostrue').onclick=()=>ans(true); document.getElementById('osfalse').onclick=()=>ans(false); return; }
  let L; try{ L=await leaflet(); }catch(e){ document.getElementById('osmap').innerHTML='<p class="sub" style="padding:14px">'+L2('No se pudo cargar el mapa.','Could not load the map.')+'</p>'; return; }
  if(!document.getElementById('osmap')) return;
  const map=L.map('osmap',{worldCopyJump:true,minZoom:1,maxZoom:8,zoomControl:true}).setView([25,10],2);
  L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',{maxZoom:8,attribution:'Imagery © <a href="https://www.esri.com" target="_blank" rel="noopener">Esri</a>, Maxar, Earthstar Geographics'}).addTo(map);
  let mk1=null; const btn=document.getElementById('osok');
  [].forEach.call(document.querySelectorAll('#osconf label'),l=>l.onchange=()=>{ [].forEach.call(document.querySelectorAll('#osconf label'),x=>x.classList.remove('on')); l.classList.add('on'); });
  map.on('click',e=>{ if(G.fin) return; G.guess=e.latlng; if(mk1) mk1.setLatLng(e.latlng); else mk1=L.marker(e.latlng).addTo(map); btn.disabled=false; btn.textContent=L2('Enviar informe','Submit report'); });
  const reveal=(g,saved)=>{
    const ci=saved?saved.ci:+(document.querySelector('#osconf input:checked')||{value:1}).value, cf=CONF[ci];
    const dist=hav(g.lat,g.lng,c.lat,c.lon), used=saved?saved.used:G.used, base=Math.round(5000*Math.exp(-dist/1500)*MULT[used]), hit=dist<=cf[3], cal=hit?cf[4]:cf[5], pts=saved?saved.pts:Math.max(0,base+cal);
    G.fin=true; btn.disabled=true; btn.textContent=L2('Informe enviado','Report submitted'); document.getElementById('oshint').disabled=true; [].forEach.call(document.querySelectorAll('#osconf input'),x=>x.disabled=true);
    let st=stats();
    if(!saved){ st=addXP(pts); if(!free){ store('mat_osint_r_'+d.key,{pts,used,dist,ci,lat:g.lat,lng:g.lng}); const prev=st.last; st.streak=(prev===d.n-1)?(st.streak||0)+1:(prev===d.n?(st.streak||1):1); st.last=d.n; st.best=Math.max(st.best||0,pts); store('mat_osint_stats',st); } }
    const real=L.latLng(c.lat,c.lon), gm=L.latLng(g.lat,g.lng); if(mk1) mk1.setLatLng(gm); else mk1=L.marker(gm).addTo(map);
    L.circleMarker(real,{radius:9,color:'#c8f03c',fillColor:'#c8f03c',fillOpacity:.9}).addTo(map); L.polyline([gm,real],{color:'#c8f03c',weight:2,dashArray:'6 6'}).addTo(map); map.fitBounds(L.latLngBounds([gm,real]).pad(.4),{maxZoom:7});
    const name=(EN()?c.en:c.es), pais=(EN()?(c.paisen||c.pais):c.pais);
    const verdict=dist<50?L2('Localización confirmada.','Location confirmed.'):dist<300?L2('Muy cerca.','Very close.'):dist<1500?L2('Buena aproximación regional.','Good regional estimate.'):dist<5000?L2('Zona correcta, punto lejano.','Right area, far point.'):L2('Esta vez no. Repasa las técnicas.','Not this time. Review the techniques.');
    const calTxt=hit?L2('Informe calibrado: tu nivel «'+cf[1]+'» encajó con el resultado (+'+fmt(cal)+').','Calibrated report: your "'+cf[1]+'" level matched the result (+'+fmt(cal)+').'):L2('Informe descalibrado: dijiste «'+cf[1]+'» pero estabas fuera de ese margen ('+fmt(cal)+').','Miscalibrated report: you said "'+cf[1]+'" but were outside that margin ('+fmt(cal)+').');
    const share=free?'':L2('Detective OSINT M.A.T #'+d.n+': '+fmt(pts)+' puntos ('+fmt(dist)+' km, '+cf[1]+'). matmilitar.es/#/osint','M.A.T Detective OSINT #'+d.n+': '+fmt(pts)+' points ('+fmt(dist)+' km, '+cf[1]+'). matmilitar.es/#/osint');
    out.innerHTML='<div class="os-res"><div class="os-pts">'+fmt(pts)+' / 6.000</div><p><b>'+verdict+'</b> '+L2('Estabas a','You were')+' '+fmt(dist)+' km'+L2('.',' away.')+(used?' '+L2('Técnicas usadas: '+used+'.','Techniques used: '+used+'.'):'')+'</p><p>'+calTxt+'</p>'
     +'<p>'+L2('Era cerca de','It was near')+' <b>'+esc(name)+'</b>, '+esc(pais)+'.</p>'+rankHTML(st.xp)
     +'<p class="os-cr">'+L2('Cómo se resolvía: se descartan zonas con el clima y la vegetación, luego la arquitectura y los rótulos, luego matrículas, idioma y señales, y por último se compara con mapas y satélite. Si fuera un caso real, también buscarías versiones anteriores de la imagen. Manual, capítulos 9 a 13.','How it is solved: rule out areas with climate and vegetation, then architecture and signage, then plates, language and signs, and finally compare with maps and satellite. In a real case you would also look for earlier versions of the image. Manual, chapters 9 to 13.')+'</p>'
     +'<div class="os-row">'+(free?'<button class="btn os-btn" id="osnext">'+L2('Otro caso','Next case')+' ›</button>':'<button class="btn os-btn" id="osshare">'+L2('Compartir resultado','Share result')+'</button><a class="btn" href="#/osint/detective/libre">'+L2('Más casos (sin fin)','More cases (endless)')+' ›</a>')+'</div>'
     +(free?'':'<p class="os-st">'+L2('Mañana hay otro caso. Vuelve.','A new case tomorrow. Come back.')+'</p>')+'</div>';
    const n=document.getElementById('osnext'); if(n) n.onclick=()=>detective('libre');
    const sh=document.getElementById('osshare'); if(sh) sh.onclick=()=>{ if(navigator.share) navigator.share({text:share}).catch(()=>{}); else if(navigator.clipboard){ navigator.clipboard.writeText(share); sh.textContent=L2('Copiado','Copied'); } };
  };
  btn.onclick=()=>{ if(G.fin||!G.guess) return; reveal(G.guess); };
  if(done){ const g={lat:done.lat,lng:done.lng}; G.guess=g; reveal(g,done); }
  setTimeout(()=>map.invalidateSize(),200);
}

export function route(app,helpers){ APP=app; H=helpers; const p=location.hash.replace(/^#\/?/,'').split('/').slice(1);
  if(p[0]==='manual') return manual(+p[1]||0);
  if(p[0]==='detective') return detective(p[1]);
  if(p[0]==='herramientas') return tools();
  return home(); }
