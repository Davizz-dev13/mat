import {view,scope,followJump,changeMap} from './vista.mjs?v=catalogo-general-r4-20261213';
const here=new URL('.',import.meta.url), PREFIX='#/unidades-espanolas';
const css=new URL('./vista.css?v=16',here).href;
const read=name=>fetch(new URL('./'+name+(name==='datos.json'?'?v=25':name==='visual.json'?'?v=11':name==='mapa.json'?'?v=3':'?v=3'),here)).then(r=>{if(!r.ok)throw Error('Datos no disponibles');return r.json();});
let pending;
export function route(app,{set}){
 const current=location.hash,slug=current.split('?')[0].split('/')[2]||'',params=new URLSearchParams(current.split('?')[1]||''),filter=params.get('rama')||'';
 const branch=Object.hasOwn(scope,filter)?filter:'';
 if(!slug&&branch==='armada'&&params.get('vista')==='armamento'&&!params.get('ficha')&&['vehiculos','buques'].includes(params.get('tipo'))){location.replace('#/buques');return;}
 if(!document.querySelector('link[data-unidades]')){const node=document.createElement('link');node.rel='stylesheet';node.href=css;node.dataset.unidades='';document.head.append(node);}
 pending||=Promise.all([read('datos.json'),read('mapa.json'),read('hitos.json').catch(()=>[]),read('visual.json')]).catch(e=>{pending=null;throw e;});
 pending.then(([data,map,hitos,visual])=>{if(location.hash!==current)return;
  if(slug&&slug!=='mapa'&&!data.units.some(x=>x.id===slug)){set('<section class="un-page" lang="es" data-noi18n><h1>Ficha no encontrada</h1><a href="#/unidades-espanolas">Volver a las fichas</a></section>','Ficha no encontrada');return;}
  const loc=(id,b,extras={})=>{const q=new URLSearchParams(); if(b)q.set(id==='mapa'?'punto':'rama',b);Object.entries(extras).forEach(([key,val])=>{if(val)q.set(key,val)});return PREFIX+(id?'/'+id:'')+(q.size?'?'+q:'');};
  const shelf=['vestimenta','armamento','medallas'].includes(params.get('vista'))?params.get('vista'):'';
  set(`<section class="un-page" lang="es" data-noi18n>${view({...data,hitos,...visual,media:{...data.media,...visual.media}},{map,selected:slug,branch,shelf,topic:params.get('tema')||'',kind:params.get('tipo')||'',item:params.get('ficha')||'',point:params.get('punto')||'',review:false,img:i=>new URL('img/'+i,here).href,route:loc})}</section>`,(data.units.find(x=>x.id===slug)?.name||(slug==='mapa'?'Mapa histórico':'Unidades españolas')));
  const wrapper=app.querySelector('.un-page');wrapper.addEventListener('click',e=>followJump(e,wrapper));
  if(slug==='mapa'){
   wrapper.addEventListener('change',e=>changeMap(e,wrapper));
   wrapper.addEventListener('click',e=>{
    const pin=e.target.closest('[data-map-pin]');if(!pin||e.button!==0||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
    e.preventDefault();const n=pin.dataset.mapPin;history.replaceState(history.state,'',loc('mapa',n));
    for(const item of wrapper.querySelectorAll('.un-map-pin,.un-place'))item.classList.toggle('is-selected',item===pin||item.id==='lugar-'+n);
    const place=wrapper.querySelector('#lugar-'+n);place?.setAttribute('tabindex','-1');place?.focus({preventScroll:true});if(innerWidth<=720)place?.scrollIntoView({block:'nearest'});
   });
  }
  if(slug==='mapa'&&map.places.some(p=>p.n===params.get('punto'))){const place=wrapper.querySelector('.un-place.is-selected');place?.setAttribute('tabindex','-1');place?.focus({preventScroll:true});if(window.innerWidth<=720)place?.scrollIntoView({block:'center'});}else if(document.activeElement===document.body||app.contains(document.activeElement))app.focus({preventScroll:true});
 },()=>{if(location.hash===current)set('<p lang="es" data-noi18n>No se pudieron cargar las fichas. <a href="#/secciones">Volver a Secciones</a>.</p>','Unidades españolas');});
}
