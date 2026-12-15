import {attackProfiles,attackPhotos,historySpain} from './catalogo-historico-aviacion.mjs?v=mat-aviacion-historia-r2';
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
      const title10='Fairchild Republic A-10 Thunderbolt II';
      const caption=t('A-10A del Museo Nacional de la Fuerza Aérea de EE. UU.','A-10A at the National Museum of the U.S. Air Force');
      const a10Photo={title:caption,author:'ZLEA',license:'CC BY-SA 4.0',licenseUrl:'https://creativecommons.org/licenses/by-sa/4.0',source:'https://commons.wikimedia.org/wiki/File:Fairchild_Republic_A-10A-FA_Thunderbolt_II_(USAF_sn_78-0699,_cn_A10-0319)_(5-18-2023).jpg'};
      const first=t('10 de mayo de 1972','May 10, 1972');
      const data=[[t('Tipo','Type'),typeName('ataque')],[t('Origen del diseño','Design origin'),countryName('us')],[t('Fabricante','Manufacturer'),'Fairchild Republic'],[t('Primer vuelo del prototipo','Prototype first flight'),first]];
      const identification=data.map(([k,v])=>'<div><dt>'+e(k)+'</dt><dd>'+e(v)+'</dd></div>').join('');
      const design=t('Fairchild Republic desarrolló el A-10 como parte del programa estadounidense A-X. Su prototipo, el YA-10A, voló por primera vez el 10 de mayo de 1972, con Howard «Sam» Nelson a los mandos. Tras la evaluación comparativa con el Northrop YA-9A, el diseño de Fairchild fue seleccionado en 1973.','Fairchild Republic developed the A-10 as part of the U.S. A-X program. Its YA-10A prototype first flew on May 10, 1972, with Howard “Sam” Nelson at the controls. After a comparative evaluation with the Northrop YA-9A, the Fairchild design was selected in 1973.');
      const name=t('El nombre Thunderbolt II recuerda al Republic P-47 Thunderbolt de la Segunda Guerra Mundial. El A-10 también se conoce como «Warthog».','The name Thunderbolt II recalls the World War II Republic P-47 Thunderbolt. The A-10 is also known as the “Warthog.”');
      const sources=[['https://www.edwards.af.mil/News/Article/1514256/this-week-in-edwards-history/',t('Archivo histórico de Edwards: primer vuelo','Edwards History Office: first flight')],['https://d34w7g4gy10iej.cloudfront.net/pubs/pdf_76536.pdf',t('Birth of a Hog: historia del programa A-X (PDF)','Birth of a Hog: the history of the A-X program (PDF)')],['https://www.nationalmuseum.af.mil/Visit/Museum-Exhibits/Fact-Sheets/Display/Article/195855/fairchild-republic-a-10a-thunderbolt-ii/',t('Museo Nacional de la Fuerza Aérea de EE. UU.: A-10A','National Museum of the U.S. Air Force: A-10A')]];
      const context=catCrumb+' / '+link(flow(cat,'ataque'),typeName('ataque'))+' / '+link(flow(cat,'ataque','us'),countryName('us'));
      set(context+'</nav><article class="mh-a10-profile"><figure class="mh-history-photo mh-a10-photo"><img src="img/catalogo-historico/a10.webp" width="960" height="640" alt="'+e(caption)+'"><figcaption>'+attribution(a10Photo)+' · '+t('redimensionada para MAT','scaled for MAT')+'</figcaption></figure><div class="mh-a10-intro"><p class="sub">'+t('Ficha enciclopédica · Aviación','Encyclopedia entry · Aviation')+'</p><h1>'+e(title10)+'</h1><p class="mh-a10-alias">Warthog</p></div><section class="mh-a10-identification"><h2>'+t('Identificación','Identification')+'</h2><dl>'+identification+'</dl></section><section class="mh-a10-history"><h2>'+t('Historia del diseño','Design history')+'</h2><p>'+e(design)+'</p><p>'+e(name)+'</p><h3>'+t('Fuentes','Sources')+'</h3><ul>'+sources.map(([u,label])=>'<li>'+outside(u,label)+'</li>').join('')+'</ul></section></article>',title10);return;
    }
    if(Object.hasOwn(attackProfiles,x.id)){
      const h=attackProfiles[x.id];
      const a=h.photo==='tipo-ataque'?{...typePhotos.ataque,asset:h.photo}:attackPhotos[h.photo];
      const [dateEs,dateEn,valueEs,valueEn]=h.date;
      const data=[[t('Tipo','Type'),typeName('ataque')],[t('Origen del diseño','Design origin'),countryName('us')],[t('Fabricante','Manufacturer'),h.maker],[t(dateEs,dateEn),t(valueEs,valueEn)]];
      const identification=data.map(([k,v])=>'<div><dt>'+e(k)+'</dt><dd>'+e(v)+'</dd></div>').join('');
      const context=catCrumb+' / '+link(flow(cat,'ataque'),typeName('ataque'))+' / '+link(flow(cat,'ataque','us'),countryName('us'));
      const photo='<figure class="mh-history-photo mh-a10-photo"><img src="img/catalogo-historico/'+e(a.asset)+'.webp" alt="'+e(a.model)+'"><figcaption>'+attribution({...a,title:a.model})+' · '+t('redimensionada para MAT','scaled for MAT')+'</figcaption></figure>';
      set(context+'</nav><article class="mh-a10-profile mh-attack-pilot">'+photo+'<div class="mh-a10-intro"><p class="sub">'+t('Ficha enciclopédica · Aviación','Encyclopedia entry · Aviation')+'</p><h1>'+e(x.name)+'</h1></div><section class="mh-a10-identification"><h2>'+t('Identificación','Identification')+'</h2><dl>'+identification+'</dl></section><section class="mh-a10-history"><h2>'+t('Historia del diseño','Design history')+'</h2>'+h.narrative.map(([es,en])=>'<p>'+e(t(es,en))+'</p>').join('')+'<h3>'+t('Fuentes','Sources')+'</h3><ul>'+h.sources.map(([u,es,en])=>'<li>'+outside(u,t(es,en))+'</li>').join('')+'</ul></section></article>',x.name);return;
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
    const localizedSource=label=>(label.includes(' / Spanish')||label.startsWith('Historia del Ala 12 / '))?t(...label.split(' / ')):label;
    const news=facts.map(([id,year,es,eng,source,label,source2,label2])=>'<li><time datetime="'+year+'">'+year+'</time><div><h2>'+link(url(cat,id),byId.get(id).name)+'</h2><p>'+e(t(es,eng))+'</p><p class="mh-timeline-source">'+outside(source,localizedSource(label))+(source2?' · '+outside(source2,label2):'')+'</p></div></li>').join('');
    set(typeCrumb+'</nav><h1>'+historyTitle+'</h1><p class="sub">'+t('Selección de '+facts.length+' modelos con un hito en España documentado. Ordenados por el año de ese hito, no por el primer vuelo de cada modelo. No es una lista de flota actual ni un censo histórico completo.','A selection of '+facts.length+' aircraft with a documented milestone in Spain. Sorted by the year of that milestone, not the aircraft’s first flight. This is neither a current fleet list nor a complete historical census.')+'</p><p>'+link(flow(cat,type,'espana'),t('Ver diseños de origen español','See aircraft of Spanish design origin'))+'</p><ol class="mh-aviation-timeline">'+news+'</ol>',historyTitle);return;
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
  if(isUSAttack) board.sort((a,b)=>(a.year||Infinity)-(b.year||Infinity)||a.name.localeCompare(b.name,locale));
  const q=(params.get('q')||'').trim().slice(0,120), search=fold(q), match=search==='f18'?'fa18':search;
  const hits=match?board.filter(x=>fold(x.name).includes(match)||fold(x.id).includes(match)):board;
  const last=Math.max(1,Math.ceil(hits.length/PAGE)),page=Math.min(last,Math.max(1,parseInt(params.get('p'),10)||1));
  const pageurl=i=>flow(cat,type,country)+'?'+new URLSearchParams({q,p:String(i)}).toString();
  const coverage=isUSAttack?'<p class="sub">'+t('Fichas con foto e historia: ','Entries with a photo and history: ')+board.filter(x=>hasExpandedAttack(x.id)).length+' / '+board.length+'. '+t('Ordenadas por año de referencia del modelo.','Sorted by the model’s reference year.')+'</p>':'';
  const list=hits.slice((page-1)*PAGE,page*PAGE).map(x=>row(url(cat,x.id),x.name,[typ(x).map(typeName).join(' / '),x.year,isUSAttack&&hasExpandedAttack(x.id)?t('Foto e historia','Photo and history'):''].filter(Boolean).join(' · '))).join('');

  const foot='<nav aria-label="'+t('Paginación','Pagination')+'" style="display:flex;align-items:center;gap:1rem;flex-wrap:wrap;margin:1rem 0">'+(page>1?'<a href="'+e(pageurl(page-1))+'" class="btn">'+t('Anterior','Previous')+'</a>':'')+'<span>'+page+' / '+last+'</span>'+(page<last?'<a href="'+e(pageurl(page+1))+'" class="btn">'+t('Siguiente','Next')+'</a>':'')+'</nav>';
  const head=country?countryName(country):catname;
  set(typeCrumb+'</nav><h1>'+e(head)+'</h1><p class="sub">'+(type?e(typeName(type))+' · ':'')+total(hits.length)+'</p>'+coverage+getQ(q)+(list?'<div class="list" style="margin-top:1rem">'+list+'</div>'+foot:'<p>'+t('No hay fichas que coincidan.','No matching entries.')+'</p>'),head);
  hook(flow(cat,type,country));
}
