/* M.A.T · «Ordenar por año» (#/ordenar-anio): ordena fichas por año. Datos de las fichas de M.A.T. */
"use strict";
const EN=()=>window.MAT_LANG==='en';
const L=(es,en)=>EN()?en:es;
const esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const tr=s=>(window.MAT_T?window.MAT_T(s):s);
const NF=n=>Number(n).toLocaleString(EN()?'en-US':'es-ES',{maximumFractionDigits:1});
const rnd=a=>a[Math.floor(Math.random()*a.length)];
const shuf=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;};
const CATS=[
 ['cazas',['Cazas','Fighters'],'aviones'],['aviones',['Aviones','Aircraft'],'aviones'],['helicopteros',['Helicópteros','Helicopters'],'helicopteros'],
 ['tanques',['Tanques','Tanks'],'tanques'],['blindados',['Blindados','Armoured vehicles'],'blindados'],['buques',['Buques','Ships'],'buques'],
 ['submarinos',['Submarinos','Submarines'],'submarinos'],['armamento',['Armamento','Weapons'],'armamento']];
const ERAS=[['all',['Todas','All']],['ww1',['1.ª Guerra Mundial','World War I']],['entre',['Entreguerras','Interwar']],['ww2',['2.ª Guerra Mundial','World War II']],['fria',['Guerra Fría','Cold War']],['actual',['Modernos','Modern']]];
const NOCOMBAT=/línea|negocios|experiment|airliner|business|trainer/i;
function items(){const D=window.MAT_DATA;return (D&&D.items)||[];}
function paises(){const D=window.MAT_DATA;return (D&&D.meta&&D.meta.paises)||{};}
function img(i){return i.img&&(i.img.th||i.img.src)||'';}
function inCat(i,c){const def=CATS.find(x=>x[0]===c);if(!def||i.cat!==def[2])return false;if(c==='cazas')return i.tipo==='caza'&&!NOCOMBAT.test(i.rol||'');return true;}
function chips(list,cur,attr,dis){return list.map(x=>'<button type="button" class="gm-chip'+(x[0]===cur?' on':'')+'" '+attr+'="'+x[0]+'"'+(dis&&dis[x[0]]?' disabled':'')+'>'+esc(L(x[1][0],x[1][1]))+'</button>').join('');}
function saveGet(k){try{return JSON.parse(localStorage.getItem(k)||'{}');}catch(e){return {};}}
function savePut(k,o){try{localStorage.setItem(k,JSON.stringify(o));}catch(e){}}
const CSSC='.gmw{max-width:900px;margin:0 auto;padding-bottom:36px}\n.gmw .gm-row{display:flex;gap:6px;flex-wrap:wrap;margin:8px 0}\n.gmw .gm-lab{flex:0 0 100%;font-size:12px;color:var(--mu);text-transform:uppercase;letter-spacing:.06em;margin-top:6px}\n.gm-chip{background:var(--s1);color:var(--tx);border:1px solid var(--line);border-radius:var(--r);padding:8px 12px;font:inherit;font-size:14px;cursor:pointer;min-height:38px}\n.gm-chip.on{border-color:var(--lime,var(--ac2));color:var(--lime,var(--ac2))}\n.gm-chip:disabled{opacity:.35;cursor:default}\n.gm-btn{display:inline-flex;align-items:center;justify-content:center;min-height:44px;padding:0 18px;border:0;border-radius:var(--r);background:var(--lime,var(--ac2));color:#0b0c0a;font:inherit;font-weight:700;cursor:pointer;text-decoration:none}\n.gm-btn.sec{background:var(--s2);color:var(--tx);border:1px solid var(--line)}\n.gm-hud{display:flex;gap:18px;color:var(--mu);font-size:14px;margin:10px 0}\n.gm-hud b{color:var(--lime,var(--ac2));font-family:Anton,Impact,sans-serif;font-weight:400;font-size:22px;margin-left:4px}\n.gm-src{margin:16px 0;font-size:13px;color:var(--mu)}\n.gm-src summary{cursor:pointer;color:var(--tx)}\n.gm-src a{color:var(--ac2)}\n.gm-note{color:var(--mu);font-size:13px;margin:8px 0}\n';
const CATS2=[['todo',['Todo','Everything']]].concat(CATS.filter(c=>c[0]!=='cazas'));
let S={cat:'todo',era:'all'},pool=[],used=new Set(),items5=[],order=[],pts=0,round=1,APP=null,X=null,done=false;
const catOk=(i,c)=>c==='todo'?CATS.some(x=>x[2]===i.cat):inCat(i,c);
function build(){pool=items().filter(i=>img(i)&&Number(i.anio)>=1850&&catOk(i,S.cat)&&['ww1','entre','ww2','fria','actual'].includes(i.era)&&(S.era==='all'||i.era===S.era));used=new Set();}
function eraLow(){const d={};ERAS.forEach(e=>{if(e[0]==='all')return;d[e[0]]=items().filter(i=>img(i)&&Number(i.anio)>=1850&&i.era===e[0]&&catOk(i,S.cat)).length<30;});return d;}
function page(){
 const h='<div class="gmw" data-noi18n><nav>'+X.crumbs([[L('Inicio','Home'),'#/'],[L('Juegos','Games'),'#/juegos'],[L('Ordenar por año','Order by year')]])+'</nav>'+
 '<h1>'+L('Ordena por año','Order by year')+'</h1><p class="sub">'+L('Toca las 5 fotos de la más antigua a la más moderna, según el año de su ficha. Al terminar verás los años reales. Cada ficha en su sitio suma un punto.','Tap the 5 photos from oldest to newest, by the year on its entry. When you finish you will see the real years. Each entry in the right place scores a point.')+'</p>'+
 '<div class="gm-row"><span class="gm-lab">'+L('Categoría','Category')+'</span>'+chips(CATS2,S.cat,'data-cat')+'</div>'+
 '<div class="gm-row"><span class="gm-lab">'+L('Época','Era')+'</span>'+chips(ERAS,S.era,'data-era',eraLow())+'</div>'+
 '<div class="gm-hud"><span>'+L('Ronda','Round')+'<b id="oa-rd">1</b></span><span>'+L('Puntos','Points')+'<b id="oa-pt">0</b></span></div>'+
 '<div class="oa-list" id="oa-list"></div><div class="oa-bar" id="oa-bar"></div>'+
 '<details class="gm-src"><summary>'+L('Reglas y fuentes','Rules and sources')+'</summary><p>'+L('El año es el de la ficha de M.A.T (normalmente el de entrada en servicio; fuentes públicas enlazadas en cada ficha). Solo salen fichas con año y con foto de Wikimedia Commons, y en cada ronda no hay dos con el mismo año.','The year is the one on the M.A.T entry (usually entry into service; public sources linked on each entry). Only entries with a year and a Wikimedia Commons photo appear, and no two in a round share a year.')+'</p></details>'+
 '<div class="gm-row"><a class="gm-btn sec" href="#/juegos">'+L('Volver a Juegos','Back to Games')+'</a></div></div>';
 X.set(h,L('Ordenar por año','Order by year'));}
function onClick(e){if(!APP||!APP.querySelector('.gmw'))return;const t=e.target.closest('[data-cat],[data-era],.oa-it,#oa-next,#oa-share');if(!t)return;
 if(t.dataset.cat){S.cat=t.dataset.cat;if(S.era!=='all'&&eraLow()[S.era])S.era='all';page();start();}
 else if(t.dataset.era){S.era=t.dataset.era;page();start();}
 else if(t.classList.contains('oa-it')){if(done)return;const i=items5[+t.dataset.k];if(t.classList.contains('picked')){order.splice(order.indexOf(i),1);t.classList.remove('picked');t.querySelector('.oa-n').textContent='';document.querySelectorAll('.oa-it.picked').forEach(e=>{e.querySelector('.oa-n').textContent=order.indexOf(items5[+e.dataset.k])+1;});return;}order.push(i);t.classList.add('picked');t.querySelector('.oa-n').textContent=order.length;if(order.length===items5.length)check();}
 else if(t.id==='oa-next'){round++;newRound();}
 else if(t.id==='oa-share'){const m=L('Llevo '+pts+' puntos ordenando por año en M.A.T Militar. ','I have '+pts+' points ordering by year on M.A.T Militar. ')+location.origin+location.pathname+'#/ordenar-anio';
  if(navigator.share){navigator.share({text:m}).catch(()=>{});}else if(navigator.clipboard){navigator.clipboard.writeText(m).then(()=>{t.textContent=L('Copiado','Copied');});}}}
function upd(){const a=document.getElementById('oa-pt'),b=document.getElementById('oa-rd');if(a)a.textContent=pts;if(b)b.textContent=round;}
function start(){build();round=1;pts=0;newRound();}
function newRound(){order=[];done=false;const L0=document.getElementById('oa-list'),bar=document.getElementById('oa-bar');if(!L0)return;bar.innerHTML='';upd();
 let c=pool.filter(i=>!used.has(i.id));if(c.length<30){used=new Set();c=pool;}
 const seen=new Set(),pick=[];for(const i of shuf(c)){if(!seen.has(i.anio)){seen.add(i.anio);pick.push(i);used.add(i.id);}if(pick.length===5)break;}
 if(pick.length<5){L0.innerHTML='<p class="gm-note">'+L('Hay pocas fichas para esta combinación. Prueba otra época o categoría.','Few entries for this combination. Try another era or category.')+'</p>';return;}
 items5=pick;
 L0.innerHTML=pick.map((i,k)=>'<button type="button" class="oa-it" data-k="'+k+'"><span class="oa-n"></span><img src="'+esc(img(i))+'" alt="" loading="lazy" decoding="async"><span class="oa-nm">'+esc(i.n)+'</span><span class="oa-yr"></span></button>').join('');}
function check(){done=true;const P=paises(),sorted=items5.slice().sort((a,b)=>a.anio-b.anio);let good=0;
 [...document.querySelectorAll('.oa-it')].forEach((e,k)=>{const it=items5[k],pos=order.indexOf(it),ok=sorted[pos]===it;if(ok)good++;e.classList.add(ok?'ok':'ko');e.querySelector('.oa-yr').textContent=it.anio;});
 pts+=good;upd();const bar=document.getElementById('oa-bar');
 bar.innerHTML='<div class="oa-res">'+(good===5?L('¡Orden perfecto!','Perfect order!'):good+L(' de 5 en su sitio',' of 5 in place'))+'</div><button type="button" class="gm-btn" id="oa-next">'+L('Siguiente ronda','Next round')+'</button> <button type="button" class="gm-btn sec" id="oa-share">'+L('Compartir','Share')+'</button>';}
function css(){if(document.getElementById('oa-css'))return;const s=document.createElement('style');s.id='oa-css';s.textContent=CSSC+[
'.oa-list{display:flex;flex-direction:column;gap:8px;margin-top:6px}',
'.oa-it{display:flex;align-items:center;gap:10px;background:var(--s1);border:2px solid var(--line);border-radius:var(--r);padding:6px;color:var(--tx);font:inherit;text-align:left;cursor:pointer}',
'.oa-it img{width:104px;height:68px;border-radius:4px;object-fit:cover;flex:none}',
'.oa-nm{flex:1;font-family:Anton,Impact,sans-serif;font-size:15px;text-transform:uppercase}',
'.oa-yr{font-family:Anton,Impact,sans-serif;font-size:20px;color:var(--lime,var(--ac2));min-width:52px;text-align:right}',
'.oa-n{width:26px;height:26px;border-radius:50%;border:1px solid var(--lime,var(--ac2));display:grid;place-items:center;font-size:13px;color:var(--lime,var(--ac2));flex:none;visibility:hidden}',
'.oa-it.picked .oa-n{visibility:visible}.oa-it.ok{border-color:var(--lime,var(--ac2))}.oa-it.ko{border-color:#e5534b}',
'.oa-bar{text-align:center;padding:14px}.oa-res{font-family:Anton,Impact,sans-serif;font-size:28px;margin-bottom:8px}'].join('\n');document.head.appendChild(s);}
export function route(app,x){APP=app;X=x;css();app.addEventListener('click',onClick);page();start();}

