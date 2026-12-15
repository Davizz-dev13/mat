const PAGE = 60;
const details = {
  'lockheed-martin-f-22-raptor': {year:1997, org:'Lockheed Martin', src:'https://www.nationalmuseum.af.mil/Visit/Museum-Exhibits/Fact-Sheets/Display/Article/196040/lockheed-martin-f-22a-raptor/', museum:['Museo Nacional de la Fuerza Aérea de EE. UU.','National Museum of the U.S. Air Force']},
  'mcdonnell-douglas-f-a-18-hornet': {year:1978, org:'McDonnell Douglas', src:'https://www.history.navy.mil/content/history/museums/nnam/explore/collections/aircraft/f/f-a-18-hornet--tactical-.html', museum:['Museo Nacional de Aviación Naval de EE. UU.','National Naval Aviation Museum']},
  'boeing-ch-47-chinook': {year:1961, org:'Boeing', src:'https://www.army.mil/article/65943/chinook_turns_50_looks_toward_future', museum:['Historia del CH-47 en el Ejército de EE. UU.','U.S. Army history of the CH-47']}
};
const fold = s => s.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().replace(/[^a-z0-9]+/g,'');
const root = '#/catalogo';
const url = (cat,id='') => `${root}/${encodeURIComponent(cat)}${id ? '/'+encodeURIComponent(id) : ''}`;

export function render(app, opts) {
  const {set,items,groups,cat,id,e,en} = opts;
  const t = (es,eng) => en ? eng : es;
  const title = t('Categorías','Categories');
  const lead = '<nav class="crumbs" aria-label="'+t('Ruta','Breadcrumb')+'"><a href="#/">'+t('Inicio','Home')+'</a> / <a href="'+root+'">'+title+'</a></nav>';
  if (!cat) {
    const totals = Object.keys(groups).map(k=>[k,items.filter(x=>x.cat===k).length]);
    const s = totals.map(([k,n])=>'<a class="row" href="'+url(k)+'"><div class="m"><div class="nm">'+e(groups[k])+'</div><div class="ds">'+n.toLocaleString(en?'en':'es-ES',{useGrouping:'always'})+' '+t('fichas','entries')+'</div></div><div aria-hidden="true">›</div></a>').join('');
    set(lead+'<h1>'+title+'</h1><p class="sub">'+t('Índice enciclopédico de material histórico y carrera espacial.','Encyclopedia index of historical equipment and spaceflight.')+'</p><div class="list">'+s+'</div>',title);
    return;
  }
  const catname=Object.hasOwn(groups,cat)?groups[cat]:null;
  if (!catname) {set(lead+'<h1>'+t('Categoría no disponible','Category unavailable')+'</h1>',title);return;}
  const category=lead+'<p><a href="'+url(cat)+'">← '+e(catname)+'</a></p>';
  const locale=en?'en':'es-ES';
  if (id) {
    const row=items.find(x=>x.id===id&&x.cat===cat);
    if (!row) {set(category+'<h1>'+t('Ficha no disponible','Entry unavailable')+'</h1>',catname);return;}
    const d=Object.hasOwn(details,row.id)?details[row.id]:null;
    const intro='<h1>'+e(row.name)+'</h1><p class="sub">'+t('Ficha de identificación · ','Identification entry · ')+e(catname)+'</p>';
    const bits=d?'<section><h2>'+t('Contexto histórico','Historical context')+'</h2><p>'+t('Fabricante','Manufacturer')+': '+e(d.org)+'</p><p>'+t('Primer vuelo','First flight')+': '+d.year+'</p><p><a href="'+e(d.src)+'" target="_blank" rel="noopener noreferrer">'+e(d.museum[en?1:0])+' ↗</a></p></section>':'';
    set(category+intro+bits,row.name);return;
  }
  const rows=items.filter(x=>x.cat===cat).sort((a,b)=>a.name.localeCompare(b.name,locale)||a.id.localeCompare(b.id));
  const params=new URLSearchParams(location.hash.split('?')[1]||'');
  const q=(params.get('q')||'').trim().slice(0,120);
  const search=fold(q), match=search==='f18'?'fa18':search, hits=match?rows.filter(x=>fold(x.name).includes(match)||fold(x.id).includes(match)):rows;
  const last=Math.max(1,Math.ceil(hits.length/PAGE)),page=Math.min(last,Math.max(1,parseInt(params.get('p'),10)||1));
  const pageurl=i=>url(cat)+'?'+new URLSearchParams({q,p:String(i)}).toString();
  const list=hits.slice((page-1)*PAGE,page*PAGE).map(x=>'<a class="row" href="'+url(cat,x.id)+'"><div class="m"><div class="nm">'+e(x.name)+'</div></div><span aria-hidden="true">›</span></a>').join('');
  const form='<form id="cat-lookup" role="search"><label for="cat-query">'+t('Buscar por nombre en esta categoría','Find a name in this category')+'</label><div style="display:flex;gap:.5rem;flex-wrap:wrap"><input id="cat-query" name="q" type="search" maxlength="120" value="'+e(q)+'" /><button type="submit" class="btn">'+t('Buscar','Search')+'</button></div></form>';
  const foot='<nav aria-label="'+t('Paginación','Pagination')+'" style="display:flex;align-items:center;gap:1rem;flex-wrap:wrap;margin:1rem 0">'+(page>1?'<a href="'+e(pageurl(page-1))+'" class="btn">'+t('Anterior','Previous')+'</a>':'')+'<span>'+page+' / '+last+'</span>'+(page<last?'<a href="'+e(pageurl(page+1))+'" class="btn">'+t('Siguiente','Next')+'</a>':'')+'</nav>';
  set(lead+'<h1>'+e(catname)+'</h1><p class="sub">'+hits.length.toLocaleString(locale,{useGrouping:'always'})+' '+t('fichas','entries')+'</p>'+form+(list?'<div class="list" style="margin-top:1rem">'+list+'</div>'+foot:'<p>'+t('No hay fichas que coincidan.','No matching entries.')+'</p>'),catname);
  app.querySelector('#cat-lookup')?.addEventListener('submit',ev=>{ev.preventDefault();const raw=new FormData(ev.currentTarget).get('q');location.hash=url(cat)+'?'+new URLSearchParams({q:String(raw||'').trim()}).toString();});
}
