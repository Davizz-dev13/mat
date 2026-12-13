import {view,scope,followJump} from './vista.mjs?v=archivo-16-historico-1';
const here=new URL('.',import.meta.url), PREFIX='#/unidades-espanolas';
const css=new URL('./vista.css?v=6',here).href;
const read=name=>fetch(new URL('./'+name+(name==='datos.json'?'?v=8':'?v=2'),here)).then(r=>{if(!r.ok)throw Error('Datos no disponibles');return r.json();});
let pending;
export function route(app,{set}){
 const current=location.hash,slug=current.split('?')[0].split('/')[2]||'',params=new URLSearchParams(current.split('?')[1]||''),filter=params.get('rama')||'';
 const branch=Object.hasOwn(scope,filter)?filter:'';
 if(!document.querySelector('link[data-unidades]')){const node=document.createElement('link');node.rel='stylesheet';node.href=css;node.dataset.unidades='';document.head.append(node);}
 pending||=Promise.all([read('datos.json'),read('mapa.json'),read('hitos.json').catch(()=>[])]).catch(e=>{pending=null;throw e;});
 pending.then(([data,map,hitos])=>{if(location.hash!==current)return;
  if(slug&&slug!=='mapa'&&!data.units.some(x=>x.id===slug)){set('<section class="un-page" lang="es" data-noi18n><h1>Ficha no encontrada</h1><a href="#/unidades-espanolas">Volver a las fichas</a></section>','Ficha no encontrada');return;}
  const loc=(id,b)=>PREFIX+(id?'/'+id:'')+(b?(id==='mapa'?'?punto=':'?rama=')+encodeURIComponent(b):'');
  set(`<section class="un-page" lang="es" data-noi18n>${view({...data,hitos},{map,selected:slug,branch,point:params.get('punto')||'',img:i=>new URL('img/'+i,here).href,route:loc})}</section>`,(data.units.find(x=>x.id===slug)?.name||(slug==='mapa'?'Mapa histórico':'Unidades españolas')));
  const wrapper=app.querySelector('.un-page');wrapper.addEventListener('click',e=>followJump(e,wrapper));
  if(slug==='mapa'&&map.places.some(p=>p.n===params.get('punto'))){const place=wrapper.querySelector('.un-place.is-selected');place?.setAttribute('tabindex','-1');place?.focus({preventScroll:true});if(window.innerWidth<=720)place?.scrollIntoView({block:'center'});}else if(document.activeElement===document.body||app.contains(document.activeElement))app.focus({preventScroll:true});
 },()=>{if(location.hash===current)set('<p lang="es" data-noi18n>No se pudieron cargar las fichas. <a href="#/secciones">Volver a Secciones</a>.</p>','Unidades españolas');});
}
