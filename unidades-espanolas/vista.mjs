export const scope={tierra:'Tierra',armada:'Armada',aire:'Aire y Espacio',comunes:'Cuerpos Comunes'};
const h=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const link=(label,url,cls='')=>`<a class="${cls}" href="${h(url)}" target="_blank" rel="noopener noreferrer">${h(label)} <span aria-hidden="true">↗</span></a>`;
export function view(data,{selected='',branch='',img,route,review=false,map,point='',topic='',shelf='',kind='',item=''}={}){
 const fig=(id,cls='')=>{const a=data.media[id];return a?`<figure class="un-figure ${cls}"><img src="${h(img(id))}" alt="${h(a.alt)}" decoding="async"><figcaption>${h(a.caption)}<small>${link(a.by,a.source)} · ${link(a.lic,a.license)}</small></figcaption></figure>`:'';};
 const refs=(keys)=>keys.map(k=>data.sources[k]).filter(Boolean).map(([name,url])=>url?link(name,url,'un-ref'):`<span class="un-ref">${h(name)}</span>`).join('');
 const root=(id='',b='',extras={})=>route(id,b,extras);
 const u=data.units.find(x=>x.id===selected);
 const index=()=>root('',branch);
 const hitos=(!branch||branch==='tierra')&&data.hitos?.length?`<section aria-labelledby="un-hitos"><h2 id="un-hitos">Hitos históricos</h2><div class="un-timeline">${data.hitos.map(x=>`<article class="un-event"><div class="un-kicker">${h(x.fecha)}</div><h3>${h(x.t)}</h3><p>${h(x.text)}</p><a class="un-link" href="#/batallas/${h(x.id)}">Ver la batalla paso a paso <span aria-hidden="true">›</span></a></article>`).join('')}</div></section>`:'';
 const shelfPath=(v='',k='',f='')=>root('',branch,{vista:v,tipo:k,ficha:f});
 const unitTopic=(id,b,t)=>root(id,b,{tema:t});
 const selectedVisual=(items,cat)=>items.filter(x=>x.category===cat).sort((a,b)=>(a.year??9999)-(b.year??9999));
 const thumb=(image)=>{const a=data.media[image];return `<img src="${h(img(image))}" alt="${h(a.alt)}" loading="lazy" decoding="async">`;};
 const credit=(id)=>{const a=data.media[id];return `${link(a.by,a.source)} · ${link(a.lic,a.license)}`;};
 const imageCaption=id=>data.media[id].caption?`<p class="un-media-caption">${h(data.media[id].caption)}</p>`:'';
 const photoCard=(x,withUnit)=>{const unit=data.units.find(u=>u.id===x.unit);return `<article class="un-photo-card">${thumb(x.media)}<div><p class="un-kicker">${h(x.period)}</p><h3>${h(x.title)}</h3>${x.note?`<p class="un-photo-context">${h(x.note)}</p>`:''}${imageCaption(x.media)}${withUnit?`<a class="un-link" href="${h(unitTopic(unit.id,branch||unit.branch,x.category==='vestimenta'?'uniformes':x.kind==='vehiculos'?'vehiculos':'armamento'))}">${h(unit.name)} <span aria-hidden="true">›</span></a>`:''}<small>${credit(x.media)}</small></div></article>`;};
 const photoGrid=(rows,withUnit)=>`<div class="un-photo-grid">${rows.map(x=>photoCard(x,withUnit)).join('')}</div>`;
 const chronology=(rows,withUnit)=>{const label=x=>x.group||(x.year==null?'Sin fecha verificada':x.period.startsWith('Siglo')?x.period:String(Math.floor(x.year/10)*10).replace(/^/,'Años '));return [...new Set(rows.map(label))].map(k=>`<section class="un-visual-group"><h2>${h(k)}</h2>${photoGrid(rows.filter(x=>label(x)===k),withUnit)}</section>`).join('');};
 const kinds=[['','Todo'],['fusiles','Fusiles'],['terrestres','Vehículos terrestres'],['buques','Buques'],['cazas','Cazas'],['transporte','Aeronaves de transporte'],['ensenanza','Aeronaves de enseñanza'],['helicopteros','Helicópteros']];
 const modelLabel=k=>kinds.find(([id])=>id===k)?.[1]||'';
 const equipment=data.equipment.filter(x=>!branch||x.branch===branch);
 const modelCard=x=>`<a class="un-card un-model-card" href="${h(shelfPath('armamento',kind,x.id))}">${x.media?thumb(x.media):`<div class="un-drawing"><span>${h(modelLabel(x.kind))}</span></div>`}<span class="un-card-body"><span class="un-kicker">${h(scope[x.branch])} · ${h(modelLabel(x.kind))}</span><strong>${h(x.title)}</strong>${x.type?`<span class="un-sub">${h(x.type)}</span>`:''}<span class="un-card-go">Ver ficha <span aria-hidden="true">›</span></span></span></a>`;
 const model=x=>`<div class="un-back"><a href="${h(shelfPath('armamento',kind))}">← Volver a Armamento</a></div><div class="un-model-detail"><div>${x.media?fig(x.media,'un-model-image'):''}</div><header class="un-detail-head"><p class="un-kicker">${h(scope[x.branch])} · ${h(modelLabel(x.kind))}</p><h1>${h(x.title)}</h1>${x.type?`<p>${h(x.type)}</p>`:''}<div class="un-refs">${link('Referencia del modelo',x.source,'un-ref')}</div></header></div>`;

 const branchPhotos=data.visual.filter(x=>!branch||data.units.some(u=>u.id===x.unit&&u.branch===branch));
 const branchMedals=data.decorations.filter(x=>!branch||!x.branch||x.branch===branch);
 const plates=data.uniformPlates.filter(x=>!branch||x.branch===branch);
 const stock=[['','Unidades',0],['vestimenta','Vestimenta',plates.length],['armamento','Armamento',equipment.length],['medallas','Medallas y condecoraciones',branchMedals.length]];
 const BOEPDF='https://www.boe.es/boe/dias/2025/02/07/pdfs/BOE-A-2025-2291.pdf';
 const BOEORD='https://www.boe.es/buscar/act.php?id=BOE-A-2025-2291';
 const plateCard=p=>`<article class="un-plate"><a class="un-plate-show" href="${h(img(p.media))}" target="_blank" rel="noopener noreferrer" aria-label="Ampliar lámina: ${h(p.title)}"><img src="${h(img(p.media))}" alt="Lámina oficial: ${h(p.title)}${p.family?' ('+h(p.family)+')':''}" loading="lazy" decoding="async"></a><div class="un-plate-text"><h3>${h(p.title)}</h3><a class="un-plate-enlarge" href="${h(img(p.media))}" target="_blank" rel="noopener noreferrer" aria-label="Ampliar lámina: ${h(p.title)}">Ampliar ↗</a>${p.scope?`<p class="un-photo-context">${h(p.scope)}</p>`:''}${p.note?`<p>${h(p.note)}</p>`:''}<p class="un-media-caption">Lámina oficial recortada · BOE, p. ${p.printed}.</p><small>${link('Basado en datos de la Agencia Estatal Boletín Oficial del Estado','https://www.boe.es')} · ${link('Página de la orden',BOEPDF+'#page='+p.page)}</small></div></article>`;
 const plateGroups=rows=>[...new Set(rows.map(p=>p.family))].map(f=>`<section class="un-visual-group" aria-label="${h(f||scope[branch])}">${f?`<h2 class="un-plate-family">${h(f)}</h2>`:''}<div class="un-plates">${rows.filter(p=>p.family===f).map(plateCard).join('')}</div></section>`).join('');
 const overview=(b)=>{const rows=data.uniformPlates.filter(p=>p.branch===b); const top=({tierra:30,armada:52,aire:83,comunes:101})[b]; const sample=rows.find(p=>p.page===top);return `<a class="un-card un-boe-overview" href="${h(root('',b,{vista:'vestimenta'}))}"><img src="${h(img(sample.media))}" alt="" loading="lazy" decoding="async"><span class="un-card-body"><strong>${h(scope[b])}</strong><span class="un-sub">${rows.length} láminas oficiales</span><span class="un-card-go">Ver vestimenta <span aria-hidden="true">›</span></span></span></a>`;};
 const shelfNav=()=>`<nav class="un-filters un-shelf" aria-label="Catálogos">${stock.filter(([k,,n])=>!k||n).map(([k,l,n])=>`<a ${shelf===k?'aria-current="true" ':''}href="${h(shelfPath(k))}">${h(l)}${k?` <small>${n}</small>`:''}</a>`).join('')}</nav>`;
 const branches=()=>`<nav class="un-filters" aria-label="Ramas">${[['','Todas'],...Object.entries(scope)].map(([k,label])=>`<a ${branch===k?'aria-current="true" ':''}href="${h(root('',k,{vista:shelf,tipo:kind}))}">${h(label)}</a>`).join('')}</nav>`;
 const mapUrl=(n='')=>root('mapa',n);
 const totals=data.staff?.length?`<details class="un-staff"><summary>Contexto de las Fuerzas Armadas</summary><p>Personal de carrera en servicio activo a 31 de diciembre de 2024, según la definición de Defensa. No es el total de efectivos ni el personal de una unidad concreta.</p><dl>${data.staff.map(([label,amount])=>`<dt>${h(label)}</dt><dd>${h(amount)}</dd>`).join('')}</dl><div class="un-refs">${refs(['totals'])}</div></details>`:'';

 const card=x=>`<a class="un-card ${x.id==='bripac'?'un-contain':''}" href="${h(root(x.id,branch))}">${x.image?`<img src="${h(img(x.image))}" alt="" decoding="async">`:`<div class="un-drawing"><span>${x.branch==='comunes'?'Funciones compartidas':'Archivo histórico'}</span></div>`}<div class="un-card-body"><span class="un-kicker">${h(scope[x.branch])} <span class="un-card-n">${h(x.index)}</span></span><strong>${h(x.name)}</strong><span class="un-sub">${h(x.type)}</span><span class="un-card-go">Ver ficha <span aria-hidden="true">›</span></span></div></a>`;
 const dates=(u?.story||[]).map(([when,title,content,keys])=>`<article class="un-event"><div class="un-kicker">${h(when)}</div><h3>${h(title)}</h3><p>${h(content)}</p><div class="un-refs">${refs(keys)}</div></article>`).join('');
 const reading=(u?.songs||[]).map(([title,type,description,label,url,keys,record])=>`<article class="un-song"><span class="un-kicker">${h(type)}</span><h3>${h(title)}</h3><p>${h(description)}</p><div class="un-song-links">${record?link(record[0],record[1],'un-link'):''}${(!record||record[1]!==url)?link(label,url,record?'un-ref':'un-link'):''}</div>${keys.length?`<div class="un-refs">${refs(keys)}</div>`:''}</article>`).join('');
 const unitVisual=data.visual.filter(x=>x.unit===u?.id);
 const shown={uniformes:selectedVisual(unitVisual,'vestimenta'),vehiculos:selectedVisual(unitVisual,'armamento').filter(x=>x.kind==='vehiculos'),armamento:selectedVisual(unitVisual,'armamento').filter(x=>x.kind!=='vehiculos')};
 const categories=[['uniformes','Vestimenta'],['vehiculos','Vehículos'],['armamento','Armamento histórico'],['personal','Personal'],['museo','Museo'],['archivo','Archivo'],['medallas','Medallas']];
 const tabs=[['historia','Historia'],...categories.filter(([key])=>(key==='uniformes'||shown[key]?.length||u?.exhibit?.[key]?.length)),...(reading?[['canciones','Cánticos']]:[])];
 const active=tabs.some(([key])=>key===topic)?topic:'historia';
 const panel=(key,label,content)=>`<section class="un-topic-panel" id="un-topic-${key}" aria-label="${label}"${key===active?'':' hidden'}>${content}</section>`;
 const reference=(key)=>`<div class="un-exhibit-items">${[...(u.exhibit?.[key]||[])].sort((a,b)=>Number(!!b[3])-Number(!!a[3])).map(([title,period,body,media,keys])=>`<article class="un-exhibit${media?'':' un-exhibit-text'}">${media?fig(media,'un-exhibit-image'+(key==='medallas'?' un-medal-image':'')):''}<div class="un-exhibit-content"><p class="un-kicker">${h(period)}</p><h3>${h(title)}</h3><p>${h(body)}</p><div class="un-refs">${refs(keys)}</div></div></article>`).join('')}</div>`;
 const exhibit=(key,label)=>{
  if(key!=='uniformes'){
   if(!['vehiculos','armamento'].includes(key))return `<h2>${label}</h2>${reference(key)}`;
   const photos=shown[key]?.length, prior=u.exhibit?.[key]?.length;
   return `<h2>${label}</h2>${photos?chronology(shown[key],false):''}${prior?`<details class="un-published-material"${photos?'':' open'}><summary>Documentación de la ficha (${prior})</summary>${reference(key)}</details>`:''}`;
  }
  const sampleKey=u.branch==='armada'?(u.id==='tercio-armada'?67:52):({tierra:30,aire:83,comunes:101})[u.branch];
  const p=data.uniformPlates.find(x=>x.page===sampleKey);
  const prior=u.exhibit?.uniformes?.length;
  const past=shown.uniformes;
  const docs=prior||past.length?`<details class="un-published-material un-dress-history"><summary>Documentación histórica${prior?` (${prior} referencias)`:''}</summary><p class="un-exhibit-note">Material histórico de la unidad. No forma parte de las láminas de uniformidad de 2025.</p>${past.length?chronology(past,false):''}${prior?reference('uniformes'):''}</details>`:'';
  return `<h2>Vestimenta oficial de la rama</h2><p>Esta lámina corresponde a ${h(scope[u.branch])}; no representa necesariamente un uniforme propio de ${h(u.name)}.</p><div class="un-plates un-plates-sample">${plateCard(p)}</div><p><a class="un-link" href="${h(root('',u.branch,{vista:'vestimenta'}))}">Ver todas las láminas de ${h(scope[u.branch])} ›</a></p>${docs}`;
 };
 const head=`<div class="un-bar">${review?'<span>M.A.T. / Vista de revisión</span>':'<a href="#/secciones">← Secciones</a>'}<span>${shelf==='vestimenta'?'Uniformidad oficial':shelf==='armamento'?'Catálogo de material':'Archivo histórico'}</span></div>`;
 if(selected==='mapa'&&map){
  const places=map.places, active=places.find(p=>p.n===point);
  const opts=data.units.filter(u=>places.some(p=>p.units.includes(u.id))).map(u=>`<option value="${h(u.id)}">${h(u.name)}</option>`).join('');
  const mapPaths=Object.entries(map.paths).map(([nation,path])=>`<path class="${nation==='Spain'?'un-land-spain':'un-land-neighbor'}" d="${h(path)}"/>`).join('');
  const markers=places.map(p=>{const [x,y]=p.xy,[dx,dy,align]=p.label;return `<a class="un-map-pin${active?.n===p.n?' is-selected':''}" href="${h(mapUrl(p.n))}" data-map-item="${h(p.units.join(' '))}" data-map-pin="${h(p.n)}" aria-label="${h(p.name+', '+p.date)}"><circle cx="${x}" cy="${y}" r="19"/><text x="${x}" y="${y+5}" text-anchor="middle">${h(p.n)}</text><text class="un-pin-name" x="${x+dx+(dx>0?9:-9)}" y="${y+dy}" text-anchor="${align}">${h(p.name)}</text></a>`;}).join('');
  const list=places.map(p=>{const key=(map.sources||{})[p.source]||data.sources[p.source];return `<article class="un-place${active?.n===p.n?' is-selected':''}" id="lugar-${h(p.n)}" data-map-item="${h(p.units.join(' '))}"><span class="un-place-n">${h(p.n)}</span><div><p class="un-kicker">${h(p.kind)} · ${h(p.date)}</p><h3>${h(p.name)}</h3><p>${h(p.summary)}</p><div class="un-place-links">${p.units.map(id=>`<a class="un-link" href="${h(root(id,''))}">${h(data.units.find(u=>u.id===id)?.name)} <span aria-hidden="true">›</span></a>`).join('')}${link(key[0],key[1],'un-ref')}</div></div></article>`;}).join('');
  return `${head}<div class="un-back"><a href="${h(index())}">← Volver a las fichas</a></div><header class="un-detail-head"><p class="un-kicker">España · Lugares con historia</p><h1>Mapa histórico</h1><p>Hitos fechados, antiguas sedes y museos. Cada punto señala un municipio, no una instalación militar.</p></header><div class="un-map-controls"><label for="un-map-unidad">Filtrar por unidad</label><select id="un-map-unidad"><option value="">Todas las fichas con hitos</option>${opts}</select><p role="status" data-map-count>${places.length} lugares históricos</p></div><div class="un-map-layout"><figure class="un-map-figure"><svg class="un-map" viewBox="70 20 460 375" role="group" aria-label="Mapa histórico de España, con siete lugares a escala municipal"><defs><clipPath id="un-map-clip"><rect x="70" y="20" width="460" height="375" rx="8"/></clipPath></defs><g clip-path="url(#un-map-clip)"><rect class="un-map-sea" x="70" y="20" width="460" height="375"/>${mapPaths}<rect class="un-map-inset" x="450" y="308" width="70" height="57" rx="4"/><path class="un-land-spain" d="${h(map.canarias)}"/><text class="un-inset-label" x="485" y="356" text-anchor="middle">Canarias</text>${markers}</g></svg><figcaption>Contornos actuales simplificados, no fronteras históricas. ${link('Natural Earth','https://www.naturalearthdata.com/about/terms-of-use/')} · Centro municipal: GeoNames.</figcaption></figure><section class="un-places" aria-label="Lugares del mapa">${list}</section></div>`;
 }
 if(!u&&shelf==='vestimenta'){
  const contents=branch?plateGroups(plates):`<div class="un-grid un-uniform-overview">${Object.keys(scope).map(overview).join('')}</div>`;
  const prior=selectedVisual(branchPhotos,'vestimenta');
  const history=prior.length?`<details class="un-published-material un-dress-history"><summary>Documentación histórica (${prior.length} imágenes)</summary><p class="un-exhibit-note">Material de archivo con sus créditos, separado de las láminas oficiales.</p>${chronology(prior,true)}</details>`:'';
  return `${head}<header class="un-detail-head"><p class="un-kicker">Uniformidad oficial · ${h(scope[branch]||'Todas las ramas')}</p><h1>Vestimenta</h1><p>Láminas de composición de la Orden DEF/114/2025. Escoge una rama para ver sus uniformes por modalidad.</p></header>${branches()}${shelfNav()}<p class="un-counter">${link('Orden DEF/114/2025 en el BOE',BOEORD)} · ${link('Condiciones de reutilización','https://www.boe.es/informacion/aviso_legal/')}</p><p class="un-counter">${plates.length} láminas</p>${contents}${history}`;
 }
 if(!u&&shelf==='armamento'){
  const row=equipment.find(x=>x.id===item); if(row)return head+model(row);
  const requested=({'vehiculos':'terrestres','armas-de-fuego':'fusiles'})[kind]||kind;
  const options=kinds.filter(([k])=>!k||equipment.some(x=>x.kind===k));
  const chosen=options.some(([k])=>k===requested)?requested:'';
  const sub=`<nav class="un-filters" aria-label="Tipo de material">${options.map(([k,l])=>`<a ${chosen===k?'aria-current="true" ':''}href="${h(shelfPath(shelf,k))}">${h(l)}</a>`).join('')}</nav>`;
  const displayed=equipment.filter(x=>!chosen||chosen===x.kind);
  const sections=Object.keys(scope).map(b=>{const rows=displayed.filter(x=>x.branch===b);if(!rows.length)return '';return `<section class="un-visual-group" aria-label="${h(scope[b])}">${branch?'':`<h2>${h(scope[b])}</h2>`}${kinds.filter(([k])=>k&&rows.some(x=>x.kind===k)).map(([k,t])=>`<div class="un-model-group"><h3>${h(t)}</h3><div class="un-grid">${rows.filter(x=>x.kind===k).map(modelCard).join('')}</div></div>`).join('')}</section>`;}).join('');
  return `${head}<header class="un-detail-head"><p class="un-kicker">${h(scope[branch]||'Todas las ramas')}</p><h1>Armamento</h1></header>${branches()}${shelfNav()}${sub}<p class="un-counter">${displayed.length} fichas</p>${sections||'<p class="un-note">Sin fichas en esta rama.</p>'}`;
 }
 if(!u&&shelf==='medallas'){
  const med=()=>[...new Set(branchMedals.map(x=>x.group))].map(g=>`<section class="un-visual-group"><h2>${h(g)}</h2><div class="un-photo-grid un-med-grid">${branchMedals.filter(x=>x.group===g).map(x=>`<article class="un-photo-card">${thumb(x.media)}<div><h3>${h(x.title)}</h3><p>${h(x.detail)}</p>${imageCaption(x.media)}<small>${credit(x.media)}</small></div></article>`).join('')}</div></section>`).join('');
  return `${head}<header class="un-detail-head"><p class="un-kicker">Archivo histórico · ${h(scope[branch]||'Todas las ramas')}</p><h1>Medallas y condecoraciones</h1><p>Condecoraciones reales: 21 reproducciones de láminas del BOE y una imagen de referencia de Wikimedia Commons. No son las medallas de los juegos.</p></header>${branches()}${shelfNav()}<p class="un-counter">${branchMedals.length} fichas</p>${med()}`;
 }
 if(!u){const listed=data.units.filter(x=>!branch||x.branch===branch);return `${head}<header class="un-hero"><div class="un-hero-text"><p class="un-kicker">Historia militar · España</p><h1>Unidades españolas</h1><p>Las historias detrás de las banderas, los uniformes y las canciones de cada formación.</p></div><div class="un-stamp" aria-hidden="true"><b>ES</b><span>Archivo de unidades</span><i></i></div></header>${branches()}${shelfNav()}<div class="un-map-banner"><div><strong>Mapa histórico</strong><span>Siete ciudades: orígenes, museos y antiguas sedes.</span></div><a href="${h(mapUrl())}">Explorar mapa <span aria-hidden="true">›</span></a></div><p class="un-counter" aria-live="polite">${listed.length} ${listed.length===1?'ficha':'fichas'}</p><div class="un-grid">${listed.map(card).join('')}</div>${hitos}${totals}<p class="un-note">Las fichas se centran en historia, patrimonio y funciones públicas. Las canciones enlazan a las letras o grabaciones disponibles en su fuente.</p>`;}
 const history=`<h2>Historia</h2><div class="un-timeline">${dates}</div><h2>Patrimonio y contexto</h2>${u.facts.map(([label,text,keys])=>`<article class="un-fact"><h3>${h(label)}</h3><p>${h(text)}</p><div class="un-refs">${refs(keys)}</div></article>`).join('')}${u.image?`<div class="un-gallery un-history-gallery">${fig(u.image,u.id==='bripac'?'un-flag':'un-lead')}${(u.extras||[]).map(id=>fig(id,'un-extra')).join('')}</div>`:''}`;
 const buttons=tabs.map(([key,label])=>`<button type="button" data-un-topic="${key}" aria-controls="un-topic-${key}" aria-pressed="${key===active}">${label}</button>`).join('');
 const content=tabs.map(([key,label])=>panel(key,label,key==='historia'?history:key==='canciones'?`<h2>Cánticos</h2><div class="un-songs un-songs-panel">${reading}<p class="un-note">Si hay una grabación o letra disponible, se abre en su archivo de origen.</p></div>`:exhibit(key,label))).join('');
 return `${head}<div class="un-back"><a href="${h(root('',branch||u.branch))}">← Volver a ${h(scope[branch||u.branch])}</a>${map?.places.some(p=>p.units.includes(u.id))?`<a class="un-profile-map" href="${h(mapUrl(map.places.find(p=>p.units.includes(u.id)).n))}">Mapa histórico <span aria-hidden="true">↗</span></a>`:''}</div><header class="un-detail-head un-topic-head"><p class="un-kicker">${h(scope[u.branch])} · Ficha ${h(u.index)}</p><h1>${h(u.name)}</h1><p>${h(u.intro)}</p><span class="un-date">${h(u.date)}</span></header><div class="un-topic-tools" role="group" aria-label="Apartados de la ficha">${buttons}<p class="un-topic-status" role="status"></p></div><div class="un-info un-topic-content">${content}</div>`;
}
export function followJump(e,container){
 const button=e.target.closest('button[data-un-topic]'); if(!button||!container.contains(button))return false;
 const id=button.getAttribute('aria-controls');
 for(const b of container.querySelectorAll('[data-un-topic]'))b.setAttribute('aria-pressed',String(b===button));
 const scroller=document.scrollingElement, top=scroller?.scrollTop;
 const next=container.querySelector('#'+id); if(!next)return false;
 next.hidden=false; // Keep the old panel in layout until its replacement is present.
 for(const p of container.querySelectorAll('.un-topic-panel'))if(p!==next)p.hidden=true;
 if(scroller&&top!==undefined&&scroller.scrollTop!==top)scroller.scrollTo({top,behavior:'instant'});
 const status=container.querySelector('.un-topic-status');if(status)status.textContent='Mostrando '+button.textContent;
 return true;
}

export function changeMap(e,container){
 const f=e.target.closest('#un-map-unidad'); if(!f)return false;
 const markers=container.querySelectorAll('[data-map-item]'); let visible=0;
 for(const p of markers){const show=!f.value||p.dataset.mapItem.split(' ').includes(f.value);p.toggleAttribute('hidden',!show); if(show&&p.matches('.un-place'))visible++;}
 container.querySelector('[data-map-count]').textContent=visible===1?'1 lugar histórico':`${visible} lugares históricos`;return true;
}
