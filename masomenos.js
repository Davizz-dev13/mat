/* M.A.T · «Más o menos» (#/mas-o-menos): compara dos fichas de la misma época con datos de las fichas de M.A.T (fuentes públicas citadas en cada ficha). */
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
const STATS={vel:[['Velocidad máxima','Top speed'],'km/h'],alc:[['Alcance','Range'],'km'],techo:[['Techo de vuelo','Service ceiling'],'m'],mtow:[['Peso máximo al despegue','Max take-off weight'],'kg'],
 peso:[['Peso','Weight'],'t'],cal:[['Calibre del cañón','Gun calibre'],'mm'],desp:[['Desplazamiento','Displacement'],'t'],kn:[['Velocidad máxima','Top speed'],'kn'],
 eslora:[['Eslora','Length'],'m'],manga:[['Manga','Beam'],'m'],wkg:[['Peso','Weight'],'kg'],walc:[['Alcance','Range'],'km']};
const CS={cazas:['vel','alc','techo','mtow'],aviones:['vel','alc','techo','mtow'],helicopteros:['vel','alc','techo','mtow'],tanques:['peso','vel','alc','cal'],blindados:['peso','vel','alc'],
 buques:['desp','kn','eslora','manga'],submarinos:['desp','kn','eslora','manga'],armamento:['wkg','walc']};
const SN=k=>L(STATS[k][0][0],STATS[k][0][1]);
let S={cat:'cazas',era:'actual',stat:'rand'},pool=[],used=new Set(),cur=null,nxt=null,stat=null,streak=0,locked=false,APP=null,X=null;
const bestKey=()=>S.cat+'|'+S.era+'|'+S.stat;
const getBest=()=>+(saveGet('mat_mm_best')[bestKey()]||0);
function setBest(v){const o=saveGet('mat_mm_best');o[bestKey()]=v;savePut('mat_mm_best',o);}
const okS=(i,s)=>Number(i[s])>0&&!!img(i);
function build(){const keys=CS[S.cat];pool=items().filter(i=>inCat(i,S.cat)&&img(i)&&keys.some(k=>okS(i,k))&&['ww1','entre','ww2','fria','actual'].includes(i.era)&&(S.era==='all'||i.era===S.era));}
function eraCounts(){const keys=CS[S.cat],d={};ERAS.forEach(e=>{if(e[0]==='all')return;const n=items().filter(i=>inCat(i,S.cat)&&img(i)&&i.era===e[0]&&(S.stat==='rand'?keys.some(k=>okS(i,k)):okS(i,S.stat))).length;d[e[0]]=n<8;});return d;}
function candidates(s){return pool.filter(i=>i!==cur&&!used.has(i.id)&&okS(i,s)&&i.era===cur.era&&i[s]!==cur[s]);}
function chooseStat(){const keys=S.stat==='rand'?CS[S.cat]:[S.stat];const ks=shuf(keys).filter(k=>okS(cur,k));for(const k of ks){if(candidates(k).length)return k;}used=new Set([cur.id]);for(const k of ks){if(candidates(k).length)return k;}return null;}
function page(){
 const statList=[['rand',['Aleatoria','Random']]].concat(CS[S.cat].map(k=>[k,STATS[k][0]]));
 const h='<div class="gmw" data-noi18n><nav>'+X.crumbs([[L('Inicio','Home'),'#/'],[L('Juegos','Games'),'#/juegos'],[L('Más o menos','Higher or lower')]])+'</nav>'+
 '<h1>'+L('Más o menos','Higher or lower')+'</h1><p class="sub">'+L('Dos fichas de la misma época. Adivina si la segunda tiene más o menos que la primera. El que gana se queda y entra uno nuevo, sin repetir.','Two entries from the same era. Guess whether the second has more or less than the first. The winner stays and a new one comes in, with no repeats.')+'</p>'+
 '<div class="gm-row"><span class="gm-lab">'+L('Categoría','Category')+'</span>'+chips(CATS.map(c=>[c[0],c[1]]),S.cat,'data-cat')+'</div>'+
 '<div class="gm-row"><span class="gm-lab">'+L('Época','Era')+'</span>'+chips(ERAS,S.era,'data-era',eraCounts())+'</div>'+
 '<div class="gm-row"><span class="gm-lab">'+L('Dato a comparar','Stat to compare')+'</span>'+chips(statList,S.stat,'data-stat')+'</div>'+
 '<div class="gm-hud"><span>'+L('Racha','Streak')+'<b id="mm-st">0</b></span><span>'+L('Récord','Best')+'<b id="mm-bs">'+getBest()+'</b></span></div>'+
 '<div class="mm-board" id="mm-b"></div>'+
 '<details class="gm-src"><summary>'+L('Reglas y fuentes','Rules and sources')+'</summary><p>'+L('Los datos son los de las fichas de M.A.T, que citan fuentes públicas (la ficha enlaza su fuente, normalmente Wikipedia). Las fichas sin el dato no salen en ese modo. Las fotos son de Wikimedia Commons con la licencia de cada archivo. El récord se guarda solo en tu dispositivo.','Figures come from the M.A.T entries, which cite public sources (each card links its source, usually Wikipedia). Entries without the figure do not appear in that mode. Photos are from Wikimedia Commons under each file’s licence. Your best streak is stored only on your device.')+'</p></details>'+
 '<div class="gm-row"><a class="gm-btn sec" href="#/juegos">'+L('Volver a Juegos','Back to Games')+'</a></div></div>';
 X.set(h,L('Más o menos','Higher or lower'));
}
function onClick(e){const a=APP;if(!a||!a.querySelector('.gmw'))return;const t=e.target.closest('[data-cat],[data-era],[data-stat],[data-a],#mm-again,#mm-share');if(!t)return;
  if(t.dataset.cat){S.cat=t.dataset.cat;S.stat='rand';if(S.era!=='all'&&eraCounts()[S.era])S.era='all';page();start();}
  else if(t.dataset.era){S.era=t.dataset.era;page();start();}
  else if(t.dataset.stat){S.stat=t.dataset.stat;if(S.era!=='all'&&eraCounts()[S.era])S.era='all';page();start();}
  else if(t.dataset.a){answer(t.dataset.a);}
  else if(t.id==='mm-again'){start();}
  else if(t.id==='mm-share'){share();}}
function card(i,show,val){const P=paises()[i.pais]||{};const nm=P.n?tr(P.n):'';
 return '<div class="mm-card"><img src="'+esc(img(i))+'" alt="'+esc(i.n)+'" decoding="async"><div class="mm-in"><b class="mm-nm">'+esc(i.n)+'</b><span class="mm-pa">'+(P.flag?'<img src="'+esc(P.flag)+'" alt="">':'')+esc(nm)+(i.anio?' · '+i.anio:'')+'</span>'+
  '<span class="mm-lab">'+esc(SN(stat))+'</span><span class="mm-val">'+(show?esc(NF(val))+' '+STATS[stat][1]:'?')+'</span>'+
  (show?'':'<span class="mm-bt"><button type="button" class="gm-btn" data-a="m">▲ '+L('Más','More')+'</button><button type="button" class="gm-btn" data-a="l">▼ '+L('Menos','Less')+'</button></span>')+
  (i.src?'<a class="mm-so" href="'+esc(i.src)+'" target="_blank" rel="noopener">'+L('Fuente','Source')+'</a>':'')+'</div></div>';}
function render(){const b=document.getElementById('mm-b');if(!b)return;locked=false;
 b.innerHTML=card(cur,true,cur[stat])+'<div class="mm-vs" id="mm-vs">VS</div>'+card(nxt,false);
 document.getElementById('mm-st').textContent=streak;document.getElementById('mm-bs').textContent=getBest();}
function nextRound(){stat=chooseStat();if(!stat){endGame(true);return false;}const c=candidates(stat);nxt=rnd(c);used.add(nxt.id);render();return true;}
function start(){build();streak=0;used=new Set();const b=document.getElementById('mm-b');
 if(pool.length<4){b.innerHTML='<p class="gm-note">'+L('Hay pocas fichas con datos para esta combinación. Prueba otra época o categoría.','Few entries have data for this combination. Try another era or category.')+'</p>';return;}
 const keys=S.stat==='rand'?CS[S.cat]:[S.stat];const st=pool.filter(i=>keys.some(k=>okS(i,k)));cur=rnd(st);used.add(cur.id);nextRound();}
function answer(a){if(locked)return;locked=true;const v=Number(nxt[stat]),c=Number(cur[stat]);const ok=(a==='m'&&v>c)||(a==='l'&&v<c);
 const cards=document.querySelectorAll('#mm-b .mm-card');const n=cards[1];n.querySelector('.mm-val').textContent=NF(v)+' '+STATS[stat][1];const bt=n.querySelector('.mm-bt');if(bt)bt.remove();
 const vs=document.getElementById('mm-vs');vs.className='mm-vs '+(ok?'ok':'ko');vs.textContent=ok?'✓':'✗';
 setTimeout(()=>{if(!document.getElementById('mm-b'))return;if(ok){streak++;if(streak>getBest())setBest(streak);cur=nxt;nextRound();}else endGame(false);},1500);}
function endGame(all){const b=document.getElementById('mm-b');if(!b)return;
 b.innerHTML='<div class="mm-end"><h2>'+(all?L('¡Has agotado la lista!','You ran out of entries!'):L('Fin de la racha','Streak over'))+'</h2><p>'+L('Racha: ','Streak: ')+'<b>'+streak+'</b> · '+L('Récord: ','Best: ')+'<b>'+getBest()+'</b></p><div class="gm-row" style="justify-content:center"><button type="button" class="gm-btn" id="mm-again">'+L('Jugar otra vez','Play again')+'</button><button type="button" class="gm-btn sec" id="mm-share">'+L('Compartir','Share')+'</button></div></div>';}
function share(){const t=L('Mi racha en «Más o menos» de M.A.T Militar: '+streak+'. ¿Me superas? ','My streak in M.A.T Militar “Higher or lower”: '+streak+'. Can you beat it? ')+location.origin+location.pathname+'#/mas-o-menos';
 if(navigator.share){navigator.share({text:t}).catch(()=>{});}else if(navigator.clipboard){navigator.clipboard.writeText(t).then(()=>{const s=document.getElementById('mm-share');if(s)s.textContent=L('Copiado','Copied');});}}
function css(){if(document.getElementById('mm-css'))return;const s=document.createElement('style');s.id='mm-css';s.textContent=CSSC+[
'.mm-board{display:grid;grid-template-columns:1fr 1fr;gap:3px;position:relative;border:1px solid var(--line);border-radius:var(--r);overflow:hidden;background:#000}',
'.mm-card{position:relative;min-height:340px;display:flex;flex-direction:column;justify-content:flex-end}',
'.mm-card>img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;filter:brightness(.55)}',
'.mm-in{position:relative;padding:14px 12px 16px;text-align:center;display:flex;flex-direction:column;align-items:center;gap:4px;background:linear-gradient(transparent,rgba(0,0,0,.88) 35%)}',
'.mm-nm{font-family:Anton,Impact,sans-serif;font-weight:400;font-size:clamp(20px,4vw,28px);text-transform:uppercase;line-height:1.1}',
'.mm-pa{color:var(--mu);font-size:13px;display:inline-flex;align-items:center;gap:6px}.mm-pa img{height:13px}',
'.mm-lab{color:var(--mu);font-size:12px;margin-top:6px}',
'.mm-val{font-family:Anton,Impact,sans-serif;font-size:clamp(28px,6vw,40px);color:var(--lime,var(--ac2));min-height:1.2em}',
'.mm-bt{display:flex;gap:8px;margin-top:6px}.mm-so{color:var(--dim);font-size:11px;margin-top:6px}','.mm-card .mm-in{padding-bottom:26px}',
'.mm-vs{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);width:46px;height:46px;border-radius:50%;background:var(--bg);border:2px solid var(--lime,var(--ac2));display:grid;place-items:center;font-family:Anton,sans-serif;z-index:2}',
'.mm-vs.ok{background:var(--lime,var(--ac2));color:#000}.mm-vs.ko{background:#e5534b;border-color:#e5534b}',
'.mm-end{grid-column:1/-1;padding:40px 16px;text-align:center;background:var(--s1)}.mm-end h2{font-family:Anton,Impact,sans-serif;font-weight:400;font-size:34px;margin:0 0 8px}',
'@media(max-width:640px){.mm-board{grid-template-columns:1fr}.mm-card{min-height:250px}}'].join('\n');document.head.appendChild(s);}
export function route(app,x){APP=app;X=x;css();app.addEventListener('click',onClick);S.era=S.era||'actual';page();start();}

