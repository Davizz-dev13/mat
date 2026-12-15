import {archiveAttackPhotos} from './catalogo-historico-aviones-archivo.mjs?v=mat-aviacion-historia-r7';
import {spainPhotos,spainContext} from './catalogo-historico-aviacion-fichas.mjs?v=mat-aviacion-historia-r7';
import {attackProfiles,attackPhotos,historySpain} from './catalogo-historico-aviacion.mjs?v=mat-aviacion-historia-r7';
import {typePhotos} from './catalogo-historico-fotos-tipos.mjs?v=mat-tipos-aviones-r1';
import {photos} from './catalogo-historico-fotos.mjs?v=mat-catalogo-visual-r1';
const PAGE = 60;
const details = {
  'lockheed-martin-f-22-raptor': {year:1997, org:'Lockheed Martin', src:'https://www.nationalmuseum.af.mil/Visit/Museum-Exhibits/Fact-Sheets/Display/Article/196040/lockheed-martin-f-22a-raptor/', museum:['Museo Nacional de la Fuerza Aérea de EE. UU.','National Museum of the U.S. Air Force']},
  'mcdonnell-douglas-f-a-18-hornet': {year:1978, org:'McDonnell Douglas', src:'https://www.history.navy.mil/content/history/museums/nnam/explore/collections/aircraft/f/f-a-18-hornet--tactical-.html', museum:['Museo Nacional de Aviación Naval de EE. UU.','National Naval Aviation Museum']},
  'boeing-ch-47-chinook': {year:1961, org:'Boeing', src:'https://www.army.mil/article/65943/chinook_turns_50_looks_toward_future', museum:['Historia del CH-47 en el Ejército de EE. UU.','U.S. Army history of the CH-47']}
};
const fold = s => s.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().replace(/[^a-z0-9]+/g,'');
const root = '#/catalogo';
const enc = encodeURIComponent;
const url = (cat,id='') => `${root}/${enc(cat)}${id ? '/'+enc(id) : ''}`;
const flow = (c,type='',p='') => url(c)+(type ? '/tipo/'+enc(type) : '')+(p ? '/origen/'+enc(p) : '');
const namedPhoto={'lockheed-martin-f-22-raptor':'aviones','mcdonnell-douglas-f-a-18-hornet':'hornet','boeing-ch-47-chinook':'chinook','l-oshkosh-m1070':'m1070'};
const englishType={bombardero:'Bombers',caza:'Fighters',transporte:'Transport aircraft',h_transporte:'Transport helicopters',l_portacarros:'Tank transporters'};

export function render(app, opts) {
  const {set,makeCard,items,groups,types,countries,countryFlags,cat,id,type='',country='',history=false,e,en} = opts;
  const t = (es,eng) => en ? eng : es;
  const title = t('Categorías','Categories'), locale=en?'en':'es-ES';
  const params=new URLSearchParams(location.hash.split('?')[1]||'');
  const number = n => n.toLocaleString(locale,{useGrouping:'always'});
  const total = n => number(n)+' '+(n===1?t('ficha','entry'):t('fichas','entries'));
  const typeName = k => k==='otros'?t('Otros modelos','Other models'):(en&&Object.hasOwn(englishType,k)?englishType[k]:types[k]||k);
  const countryName = k => k==='sin-origen'?t('Origen no registrado','Origin not recorded'):k==='todos'?t('Todos los orígenes','All origins'):countries[k]||k;
  const row = (link,label,sub='',flag='') => '<a class="row" href="'+e(link)+'">'+(flag?'<img class="flag mh-origin-flag" src="'+e(flag)+'" alt="">':'')+'<div class="m"><div class="nm">'+e(label)+'</div>'+(sub?'<div class="ds">'+e(sub)+'</div>':'')+'</div><span aria-hidden="true">›</span></a>';
  const link = (u,s) => '<a href="'+e(u)+'">'+e(s)+'</a>';
  const outside = (u,s) => '<a href="'+e(u)+'" target="_blank" rel="noopener noreferrer">'+e(s)+' ↗</a>';
  const orig = x=>x.origins.length?x.origins:['sin-origen'];
  const typ = x=>x.types.length?x.types:['otros'];
  const attribution = (a) => outside(a.source,a.title)+' · '+e(a.author)+' · '+(a.licenseUrl?outside(a.licenseUrl,a.license):t('dominio público','public domain'));
  const cap = (k,lang) => {const a=photos[k];return outside(a.source,a.title)+' · '+e(a.author)+' · '+(a.licenseUrl?outside(a.licenseUrl,a.license):e(a.license))+' · '+(lang?'scaled for MAT':'redimensionada para MAT');};
  const aviationPhoto = k => k==='caza'?{...photos.aviones,model:'Lockheed Martin F-22 Raptor',asset:'aviones'}:Object.hasOwn(typePhotos,k)?{...typePhotos[k],asset:'tipo-'+k}:null;
  const fig = (k,alt) => Object.hasOwn(photos,k)?'<figure class="mh-history-photo"><img src="img/catalogo-historico/'+k+'.webp" alt="'+e(alt)+'"><figcaption>'+cap(k,en)+'</figcaption></figure>':'';
  const crumb='<nav class="crumbs" aria-label="'+t('Ruta','Breadcrumb')+'">'+link('#/',t('Inicio','Home'))+' / '+link(root,title);
  const catname=Object.hasOwn(groups,cat)?groups[cat]:null;
  const catCrumb=crumb+(catname?' / '+link(url(cat),catname):'');
  const historicalSpainPath=url('aviones')+'/tipo/caza/historia/espana';
  const historyTitle=t('España: historia de los cazas','Spain: fighter aircraft history');
  const hasExpandedAttack=id=>id==='fairchild-republic-a-10-thunderbolt-ii'||Object.hasOwn(attackProfiles,id);
  const usaPath=flow('aviones','ataque','us');
  const a10Photo={asset:'a10',model:'Fairchild Republic A-10A Thunderbolt II',author:'ZLEA',license:'CC BY-SA 4.0',licenseUrl:'https://creativecommons.org/licenses/by-sa/4.0',source:'https://commons.wikimedia.org/wiki/File:Fairchild_Republic_A-10A-FA_Thunderbolt_II_(USAF_sn_78-0699,_cn_A10-0319)_(5-18-2023).jpg'};
  const modelPhoto=id=>{
    if(id==='fairchild-republic-a-10-thunderbolt-ii')return a10Photo;
    if(Object.hasOwn(spainPhotos,id))return spainPhotos[id];
    if(Object.hasOwn(attackProfiles,id)){const k=attackProfiles[id].photo;return k==='tipo-ataque'?{...typePhotos.ataque,asset:k}:attackPhotos[k]||archiveAttackPhotos[id]||null;}
    return archiveAttackPhotos[id]||null;
  };
  const period=y=>!y?'sin-fecha':y<=1918?'hasta-1918':y<1939?'antes-1939':y<=1945?'1939-45':y<=1991?'1946-91':'desde-1992';
  const periodLabels={
    'hasta-1918':t('Hasta 1918','Through 1918'),'antes-1939':t('Entreguerras','Interwar'),'1939-45':t('Segunda Guerra Mundial','World War II'),
    '1946-91':t('Guerra Fría','Cold War'),'desde-1992':t('Desde 1992','Since 1992'),
    'sin-fecha':t('Sin fecha','Undated')
  };
  const keys=Object.keys(periodLabels);
  const normalizeName=q=>fold(q).replace(/^f18/,'fa18');
  const sourceLabel=label=>(label.includes(' / Spanish')||label.startsWith('Historia del Ala 12 / '))?t(...label.split(' / ')):label;
  const modelThumb=a=>'<div class="th">'+(a?'<img src="img/catalogo-historico/'+e(a.asset)+'.webp" width="104" height="68" loading="lazy" decoding="async" alt="">':'<span class="mh-thumb-pending">'+t('Sin foto','No photo')+'</span>')+'</div>';
  const showBoard=(path,head,sub,flag,entries,other,bySpain,coverageNote='')=>{
    let q=(params.get('q')||'').trim().slice(0,120);
    let era=keys.includes(params.get('epoca'))?params.get('epoca'):'';
    let alpha=params.get('orden')==='nombre', pictureMode=bySpain?'':(['1','completa'].includes(params.get('foto'))?params.get('foto'):'');
    const href=()=>{const p=new URLSearchParams(Object.entries({q:q.trim(),epoca:era,orden:alpha?'nombre':'',foto:pictureMode}).filter(([,v])=>v));return path+(p.size?'?'+p:'');};
    const pill=(name,value,text,selected)=>'<button type="button" class="chip" data-'+name+'="'+e(value)+'" aria-pressed="'+selected+'">'+e(text)+'</button>';
    const countryFlag=flag?'<img class="flag mh-board-flag" src="'+e(flag)+'" width="36" height="24" alt="">':'';
    set(typeCrumb+'</nav><div class="mh-aviation-board" data-nofold><h1>'+countryFlag+e(head)+'</h1><p class="sub">'+e(sub)+'</p>'+(coverageNote?'<p class="mh-board-coverage">'+e(coverageNote)+'</p>':'')+'<form class="ctrl mh-aviation-controls" role="search"><label for="mh-filter-name" class="mh-sr-only">'+t('Filtrar por nombre','Filter by name')+'</label><input class="inp" id="mh-filter-name" name="q" type="search" maxlength="120" autocomplete="off" placeholder="'+t('Filtrar por nombre','Filter by name')+'" value="'+e(q)+'"><label for="mh-order" class="mh-sr-only">'+t('Orden dentro de cada época','Sort within each era')+'</label><select class="sel" id="mh-order" name="orden"><option value=""'+(!alpha?' selected':'')+'>'+t('Orden cronológico','Chronological order')+'</option><option value="nombre"'+(alpha?' selected':'')+'>'+t('Por nombre dentro de cada época','By name within each era')+'</option></select></form><div class="chips mh-era-filter" role="group" aria-label="'+t('Época','Era')+'"></div>'+(!bySpain?'<div class="chips mh-photo-filter" role="group" aria-label="'+t('Fotos e historia','Photos and history')+'"></div>':'')+'<div class="mh-board-results"></div>'+other+'</div>',head);
    const board=app.querySelector('.mh-aviation-board'), form=board.querySelector('form');
    function draw(){
      const search=normalizeName(q);
      const matches=entries.filter(x=>!search||normalizeName(x.name).includes(search)||normalizeName(x.id).includes(search));
      const base=matches.filter(x=>!pictureMode||(x.photo&&(pictureMode!=='completa'||x.history))), rows=base.filter(x=>!era||period(x.year)===era);
      board.querySelector('.mh-era-filter').innerHTML=pill('era','',t('Todas','All')+' ('+base.length+')',!era)+keys.filter(p=>p===era||base.some(x=>period(x.year)===p)).map(p=>pill('era',p,periodLabels[p],era===p)).join('');
      if(!bySpain)board.querySelector('.mh-photo-filter').innerHTML=pill('foto','',t('Todas las fichas','All entries'),!pictureMode)+pill('foto','1',t('Con foto','With photo'),pictureMode==='1')+pill('foto','completa',t('Con foto e historia','With photo and history'),pictureMode==='completa');
      const groups=keys.filter(p=>rows.some(x=>period(x.year)===p)).map(p=>{
        const items=rows.filter(x=>period(x.year)===p).sort((a,b)=>alpha?a.name.localeCompare(b.name,locale):(a.year||0)-(b.year||0)||a.name.localeCompare(b.name,locale));
        return '<section class="mh-era-group"><h2>'+e(periodLabels[p])+' <span class="cnt">· '+items.length+'</span></h2><div class="list">'+items.map(x=>'<a class="row mh-model-row" href="'+e(url('aviones',x.id))+'">'+modelThumb(x.photo)+'<div class="m"><div class="nm">'+e(x.name)+'</div><div class="ds">'+e([x.year,x.label].filter(Boolean).join(' · '))+'</div></div><div class="ch" aria-hidden="true">›</div></a>').join('')+'</div></section>';
      }).join('');
      board.querySelector('.mh-board-results').innerHTML=groups||'<p class="empty">'+t('No hay fichas que coincidan.','No matching entries.')+'</p><p>'+link(path,t('Limpiar filtros','Clear filters'))+'</p>';
    }
    const update=()=>{try{window.history.replaceState(window.history.state,'',href());}catch{} draw();};
    form.addEventListener('submit',ev=>ev.preventDefault());
    form.elements.q.addEventListener('input',ev=>{q=ev.target.value;update();});
    form.elements.orden.addEventListener('change',ev=>{alpha=ev.target.value==='nombre';update();});
    board.addEventListener('click',ev=>{
      const b=ev.target.closest('.chip'); if(!b)return;
      const selector=b.dataset.era!==undefined?'data-era':'data-foto', val=b.getAttribute(selector);
      if(selector==='data-era')era=val;else pictureMode=val;update();board.querySelector('button['+selector+'="'+val+'"]')?.focus({preventScroll:true});
    });
    draw();
  };
  const showProfile=(context,x,{a,tag,lead,data,historyText='',extra=[],refs=[],basic=false,archiveOnly=false,historyLabel=t('Historia del diseño','Design history'),alias=''})=>{
    const photo=a?'<div><figure class="dhero"><img src="img/catalogo-historico/'+e(a.asset)+'.webp" alt="'+e(a.model)+'"></figure><div class="credit">'+t('Foto: ','Photo: ')+attribution({...a,title:a.model})+' · '+t('redimensionada para MAT','scaled for MAT')+'</div></div>':'';
    const factCards=typeof window.MAT_KFIG==='function'?window.MAT_KFIG(data.map(([k,v])=>({k,v,tk:true,t:true}))):'';
    const block=(heading,body,count='')=>'<details class="fold"><summary><span class="ft"><h2>'+e(heading)+'</h2></span>'+(count?'<span class="fc">'+count+'</span>':'')+'<span class="fch" aria-hidden="true"></span></summary><div class="fb">'+body+'</div></details>';
    const photoNote=archiveOnly?'<p class="sub">'+t('Registro fotográfico. La ficha no forma parte de la selección de historias de diseño.','Photo record. This entry is not part of the design history selection.')+'</p>':basic?'<p class="sub">'+(a?t('Foto de archivo verificada. Historia de la ficha pendiente.','Verified archival photo. Entry history pending.'):t('Foto e historia pendientes de verificar.','Photo and history pending verification.'))+' '+t('El año de referencia procede del catálogo.','The reference year comes from the catalog.')+'</p>':'';
    set(context+'</nav><article class="mh-aviation-profile" data-nofold><div class="'+(a?'dwrap':'')+'">'+photo+'<div><div class="kicker">'+e(tag)+'</div><h1>'+e(x.name)+'</h1>'+(alias?'<div class="tags"><span class="tag">'+e(alias)+'</span></div>':'')+factCards+photoNote+(lead?'<p class="lead">'+e(lead)+'</p>':'')+'</div></div>'+((historyText||refs.length||extra.length)?'<div class="mh-history-blocks">'+(historyText?block(historyLabel,'<p>'+e(historyText)+'</p>'):'')+extra.map(([es,en,p1,p2])=>block(t(es,en),'<p>'+e(t(p1,p2))+'</p>')).join('')+(refs.length?block(t('Fuentes','Sources'),'<ul class="bul">'+refs.map(([u,l])=>'<li>'+outside(u,l)+'</li>').join('')+'</ul>',refs.length):'')+'</div>':'')+'</article>',x.name);
  };
  const CreditLink = '<p class="mh-cat-foot">'+link(root+'?creditos=1',t('Créditos de las fotos','Photo credits'))+'</p>';
  if (!cat&&params.has('creditos')){
    set(crumb+'</nav><h1>'+t('Créditos de las fotos','Photo credits')+'</h1><p class="sub">'+t('Las fotos del mosaico pueden aparecer recortadas en pantalla.','The mosaic photographs may display cropped.')+'</p><ul>'+Object.keys(photos).map(k=>'<li style="margin:0 0 1rem">'+cap(k,en)+'</li>').join('')+'</ul>',t('Créditos de las fotos','Photo credits'));return;
  }
  if (!cat) {
    const totals=Object.create(null);
    for(const item of items) totals[item.cat]=(totals[item.cat]||0)+1;
    set(crumb+'</nav><h1>'+title+'</h1><p class="sub">'+t('Material histórico y carrera espacial. Elige una categoría.','Historical equipment and spaceflight. Choose a category.')+'</p><div class="cats mh-photo-grid" data-noi18n>'+Object.keys(groups).map((k,i)=>makeCard(k,i,totals[k]||0,true)).join('')+'</div>'+CreditLink,title);return;
  }
  if (!catname) {set(crumb+'</nav><h1>'+t('Categoría no disponible','Category unavailable')+'</h1>',title);return;}
  const rows=items.filter(x=>x.cat===cat).sort((a,b)=>a.name.localeCompare(b.name,locale)||a.id.localeCompare(b.id));
  if (id) {
    const x=rows.find(x=>x.id===id);
    if (!x) {set(catCrumb+'</nav><h1>'+t('Ficha no disponible','Entry unavailable')+'</h1>',catname);return;}
    if(x.id==='fairchild-republic-a-10-thunderbolt-ii'){
      const first=t('10 de mayo de 1972','May 10, 1972');
      const data=[[t('Tipo','Type'),typeName('ataque')],[t('Origen del diseño','Design origin'),countryName('us')],[t('Fabricante','Manufacturer'),'Fairchild Republic'],[t('Primer vuelo del prototipo','Prototype first flight'),first]];
      const design=t('Fairchild Republic desarrolló el A-10 como parte del programa estadounidense A-X. Su prototipo, el YA-10A, voló por primera vez el 10 de mayo de 1972, con Howard «Sam» Nelson a los mandos. Tras la evaluación comparativa con el Northrop YA-9A, el diseño de Fairchild fue seleccionado en 1973.','Fairchild Republic developed the A-10 as part of the U.S. A-X program. Its YA-10A prototype first flew on May 10, 1972, with Howard “Sam” Nelson at the controls. After a comparative evaluation with the Northrop YA-9A, the Fairchild design was selected in 1973.');
      const name=t('El nombre Thunderbolt II recuerda al Republic P-47 Thunderbolt de la Segunda Guerra Mundial. El A-10 también se conoce como «Warthog».','The name Thunderbolt II recalls the World War II Republic P-47 Thunderbolt. The A-10 is also known as the “Warthog.”');
      const sources=[['https://www.edwards.af.mil/News/Article/1514256/this-week-in-edwards-history/',t('Archivo histórico de Edwards: primer vuelo','Edwards History Office: first flight')],['https://d34w7g4gy10iej.cloudfront.net/pubs/pdf_76536.pdf',t('Birth of a Hog: historia del programa A-X (PDF)','Birth of a Hog: the history of the A-X program (PDF)')],['https://www.nationalmuseum.af.mil/Visit/Museum-Exhibits/Fact-Sheets/Display/Article/195855/fairchild-republic-a-10a-thunderbolt-ii/',t('Museo Nacional de la Fuerza Aérea de EE. UU.: A-10A','National Museum of the U.S. Air Force: A-10A')]];
      const context=catCrumb+' / '+link(flow(cat,'ataque'),typeName('ataque'))+' / '+link(flow(cat,'ataque','us'),countryName('us'));
      showProfile(context,x,{a:a10Photo,tag:typeName('ataque'),lead:design,data,historyText:name,refs:sources,alias:'Warthog'});return;
    }
    if(Object.hasOwn(attackProfiles,x.id)){
      const h=attackProfiles[x.id];
      const a=modelPhoto(x.id);
      const [dateEs,dateEn,valueEs,valueEn]=h.date;
      const data=[h.civil?[t('Usos civiles','Civil uses'),(h.civilType?t(...h.civilType):t('Agricultura y extinción','Agriculture and firefighting'))]:[t('Tipo','Type'),typeName('ataque')],[t('Origen del diseño','Design origin'),countryName('us')],[t('Fabricante','Manufacturer'),h.maker],[t(dateEs,dateEn),t(valueEs,valueEn)]];
      const context=catCrumb+' / '+link(flow(cat,'ataque'),typeName('ataque'))+' / '+link(flow(cat,'ataque','us'),countryName('us'));
      showProfile(context,x,{a,tag:h.civil?t('Aviación civil','Civil aviation'):typeName('ataque'),historyLabel:h.civil?t('Historia civil','Civil history'):t('Historia del diseño','Design history'),lead:t(...h.narrative[0]),data,historyText:t(...h.narrative[1]),extra:h.extra||[],refs:h.sources.map(([u,es,en])=>[u,t(es,en)])});return;
    }
    const sp=cat==='aviones'?historySpain.find(([sid])=>sid===x.id):null;
    if(sp){
      const [,year,es,eng,src,label,src2,label2]=sp;
      const context=catCrumb+' / '+link(flow(cat,'caza'),typeName('caza'))+' / '+link(historicalSpainPath,historyTitle);
      const museum=Object.hasOwn(details,x.id)?details[x.id]:null;
      const data=[[t('Tipo','Type'),typeName('caza')],[t('Hito en España','Milestone in Spain'),year]];
      if(museum)data.push([t('Fabricante','Manufacturer'),museum.org],[t('Primer vuelo de la familia','First flight of the family'),museum.year]);
      const refs=[[src,sourceLabel(label)],...(src2?[[src2,label2]]:[]),...(museum?[[museum.src,museum.museum[en?1:0]]]:[])];
      showProfile(context,x,{a:modelPhoto(x.id),tag:t('Cazas de combate · Historia en España','Fighters · History in Spain'),lead:t(es,eng)+'.',data,historyLabel:t('Historia en España','History in Spain'),historyText:t(...spainContext[x.id]),refs});return;
    }
    if(cat==='aviones'&&typ(x).includes('ataque')&&orig(x).includes('us')){
      const context=catCrumb+' / '+link(flow(cat,'ataque'),typeName('ataque'))+' / '+link(usaPath,countryName('us'));
      const data=[[t('Tipo en el catálogo','Catalog type'),typeName('ataque')],[t('Origen del diseño','Design origin'),countryName('us')],[t('Fabricante','Manufacturer'),x.maker],[t('Año de referencia','Reference year'),x.year]].filter(([,v])=>v);
      showProfile(context,x,{a:modelPhoto(x.id),tag:t('Aviación · Ficha básica','Aviation · Basic entry'),data,basic:true,archiveOnly:x.id==='l3harris-oa-1k-skyraider-ii'});return;
    }
    const d=Object.hasOwn(details,x.id)?details[x.id]:null;
    const label=t('Ficha enciclopédica · ','Encyclopedia entry · ')+catname;
    const origins=x.origins.map(countryName);
    const info=[ [t('Tipo','Type'),typ(x).map(typeName).join(' / ')], [t('Origen del diseño','Design origin'),origins.join(' / ')], [t('Fabricante','Manufacturer'),d?.org||x.maker], [t('Primer vuelo','First flight'),d?.year||x.firstFlight], [t('Año de referencia','Reference year'),x.year] ];
    const prose=x.id==='l-oshkosh-m1070'?'<p>'+t('Tractor pesado estadounidense que forma parte de la familia histórica de Portacarros de MAT.','An American heavy tractor in MAT’s historical tank-transporter family.')+'</p>':'';
    const note=!d?'<p class="sub">'+t('Clasificación histórica del catálogo de MAT. El año de referencia es el registrado en ese catálogo, no una fecha de servicio actual.','Historical classification from the MAT catalog. The reference year is historical catalog metadata, not a current service date.')+'</p>':'';
    const facts='<dl class="mh-history-meta">'+info.filter(([,v])=>v).map(([k,v])=>'<dt>'+e(k)+'</dt><dd>'+e(v)+'</dd>').join('')+'</dl>';
    const src=d?'<p>'+outside(d.src,d.museum[en?1:0])+'</p>':'';
    set(catCrumb+'</nav><h1>'+e(x.name)+'</h1><p class="sub">'+e(label)+'</p>'+fig(namedPhoto[x.id],x.name)+'<section><h2>'+t('Identificación y contexto','Identification and context')+'</h2>'+facts+prose+src+note+'</section>',x.name);return;
  }
  const typeCounts=new Map();rows.forEach(x=>typ(x).forEach(k=>typeCounts.set(k,(typeCounts.get(k)||0)+1)));
  const otherOrigins=t('Grupos por origen histórico del diseño. Los recuentos son fichas del catálogo, no inventarios ni disponibilidad actual.','Grouped by historical design origin. Counts are catalog entries, not current inventories or availability.');
  if (type&&!typeCounts.has(type)) {set(catCrumb+'</nav><h1>'+t('Tipo no disponible','Type unavailable')+'</h1>',catname);return;}
  const selected=type?rows.filter(x=>typ(x).includes(type)):rows;
  const getQ=p=>'<form id="cat-lookup" role="search"><label for="cat-query">'+t('Buscar por nombre','Find a name')+'</label><div style="display:flex;gap:.5rem;flex-wrap:wrap"><input id="cat-query" name="q" type="search" maxlength="120" value="'+e(p)+'"><button type="submit" class="btn">'+t('Buscar','Search')+'</button></div></form>';
  const hook=(base)=>app.querySelector('#cat-lookup')?.addEventListener('submit',ev=>{ev.preventDefault();const raw=new FormData(ev.currentTarget).get('q');location.hash=base+'?'+new URLSearchParams({q:String(raw||'').trim()}).toString();});
  const typeCrumb=catCrumb+(type?' / '+link(flow(cat,type),typeName(type)):'');
  if(history&&cat==='aviones'&&type==='caza'&&country==='espana'){
    const byId=new Map(selected.map(x=>[x.id,x]));
    const facts=historySpain.filter(([id])=>byId.has(id)).sort((a,b)=>a[1]-b[1]);
    const entries=facts.map(([id,year,es,eng])=>({id,year,name:byId.get(id).name,label:t(es,eng),photo:modelPhoto(id)}));
    const bottom='<p class="sub mh-scope-note">'+t('Selección no exhaustiva. Épocas según el año del hito en España: Entreguerras (1919–1938), Segunda Guerra Mundial (1939–1945) y Guerra Fría (1946–1991).','Non-exhaustive selection. Eras use the year of the milestone in Spain: Interwar (1919–1938), World War II (1939–1945), and Cold War (1946–1991).')+'</p><p>'+link(flow(cat,type,'espana'),t('Ver diseños de origen español','See aircraft of Spanish design origin'))+'</p>';
    showBoard(historicalSpainPath,historyTitle,t('Cazas de combate · '+entries.length+' hitos documentados','Fighters · '+entries.length+' documented milestones'),countryFlags.espana,entries,bottom,true,t('Selección histórica, no exhaustiva.','Historical selection, not exhaustive.'));return;
  }

  if (type&&!country&&!params.has('q')) {
    const counts=new Map();selected.forEach(x=>orig(x).forEach(k=>counts.set(k,(counts.get(k)||0)+1)));
    const list=[...counts].sort((a,b)=>countryName(a[0]).localeCompare(countryName(b[0]),locale)).map(([k,n])=>row(flow(cat,type,k),countryName(k),total(n),Object.hasOwn(countryFlags,k)?countryFlags[k]:''));
    const historyJump=cat==='aviones'&&type==='caza'?'<section class="mh-aviation-history-jump"><h2>'+t('Historia por país','History by country')+'</h2>'+link(historicalSpainPath,historyTitle)+'<p class="sub">'+t('Selección de modelos con un hito documentado en España.','A selection of aircraft with a documented milestone in Spain.')+'</p></section>':'';
    set(typeCrumb+'</nav><h1>'+e(typeName(type))+'</h1><p class="sub">'+t('Elige un país de origen.','Choose a country of origin.')+'</p><p class="sub">'+otherOrigins+'</p>'+historyJump+'<div class="list">'+list.join('')+row(flow(cat,type,'todos'),countryName('todos'),total(selected.length))+'</div>',typeName(type));return;
  }
  if (!type&&!params.has('q')) {
    const byType=[...typeCounts].sort((a,b)=>typeName(a[0]).localeCompare(typeName(b[0]),locale));
    const credits=[];
    const list=byType.map(([k,n])=>{
      const a=cat==='aviones'&&aviationPhoto(k);
      if(!a) return row(flow(cat,k),typeName(k),total(n));
      credits.push('<li><strong>'+e(typeName(k))+' · '+e(a.model)+'</strong><br>'+attribution(a)+'</li>');
      return '<a class="row mh-aviation-type" href="'+e(flow(cat,k))+'"><img src="img/catalogo-historico/'+e(a.asset)+'.webp" alt="'+e(a.model)+'" width="640" height="400" loading="lazy" decoding="async"><div class="m"><div class="nm">'+e(typeName(k))+'</div><div class="ds">'+e(total(n))+'</div></div><span aria-hidden="true">›</span></a>';
    });
    const typeCredits=credits.length?'<details class="mh-aviation-credits"><summary>'+t('Créditos de las fotos','Photo credits')+'</summary><p class="sub">'+t('Fotos redimensionadas para MAT; la miniatura puede aparecer recortada.','Photos scaled for MAT; thumbnails may appear cropped.')+'</p><ul>'+credits.join('')+'</ul></details>':'';
    set(catCrumb+'</nav><h1>'+e(catname)+'</h1><p class="sub">'+t('Elige un tipo o busca una ficha por nombre.','Choose a type or look up an entry by name.')+'</p>'+getQ('')+'<div class="list" style="margin-top:1rem">'+list.join('')+'</div>'+typeCredits,catname); hook(url(cat)); return;
  }
  const isUSAttack=cat==='aviones'&&type==='ataque'&&country==='us';
  const board=country&&country!=='todos'?selected.filter(x=>orig(x).includes(country)):selected;
  if(isUSAttack){
    const entries=board.map(x=>{const photo=modelPhoto(x.id), history=hasExpandedAttack(x.id);return {id:x.id,year:x.year,name:x.name,history,photo,label:history&&photo?t('Foto e historia','Photo and history'):photo?t('Foto de archivo','Archival photo'):''};});
    const note='<p class="sub mh-scope-note">'+t('Las épocas usan el año de referencia del catálogo, no el de primer vuelo. Cuando la foto muestra una variante, se identifica en el crédito.','Eras use the catalog reference year, not the first-flight date. Photographed variants are identified in the credits.')+'</p>';
    const photosCount=entries.filter(x=>x.photo).length, complete=entries.filter(x=>x.photo&&x.history).length, waiting=board.length-complete;
    showBoard(usaPath,countryName('us'),t('Ataque a tierra · '+board.length+' fichas por origen del diseño','Ground attack · '+board.length+' entries by design origin'),countryFlags.us,entries,note,false,t(photosCount+' con foto · '+complete+' con foto e historia · '+waiting+' sin historia completa',photosCount+' with photo · '+complete+' with photo and history · '+waiting+' without a full history'));return;
  }
  const q=(params.get('q')||'').trim().slice(0,120), search=fold(q), match=search==='f18'?'fa18':search;
  const hits=match?board.filter(x=>fold(x.name).includes(match)||fold(x.id).includes(match)):board;
  const last=Math.max(1,Math.ceil(hits.length/PAGE)),page=Math.min(last,Math.max(1,parseInt(params.get('p'),10)||1));
  const pageurl=i=>flow(cat,type,country)+'?'+new URLSearchParams({q,p:String(i)}).toString();
  const list=hits.slice((page-1)*PAGE,page*PAGE).map(x=>row(url(cat,x.id),x.name,[typ(x).map(typeName).join(' / '),x.year].filter(Boolean).join(' · '))).join('');

  const foot='<nav aria-label="'+t('Paginación','Pagination')+'" style="display:flex;align-items:center;gap:1rem;flex-wrap:wrap;margin:1rem 0">'+(page>1?'<a href="'+e(pageurl(page-1))+'" class="btn">'+t('Anterior','Previous')+'</a>':'')+'<span>'+page+' / '+last+'</span>'+(page<last?'<a href="'+e(pageurl(page+1))+'" class="btn">'+t('Siguiente','Next')+'</a>':'')+'</nav>';
  const head=country?countryName(country):catname;
  set(typeCrumb+'</nav><h1>'+e(head)+'</h1><p class="sub">'+(type?e(typeName(type))+' · ':'')+total(hits.length)+'</p>'+getQ(q)+(list?'<div class="list" style="margin-top:1rem">'+list+'</div>'+foot:'<p>'+t('No hay fichas que coincidan.','No matching entries.')+'</p>'),head);
  hook(flow(cat,type,country));
}
