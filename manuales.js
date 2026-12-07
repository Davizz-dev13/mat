(function(){
"use strict";
var MN_ICO='<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 4v11"/><path d="M7 11l5 5 5-5"/><path d="M5 20h14"/></svg>';
// M.A.T · Manuales y tácticas (#/manuales, #/manuales/<id>). Manuales cortos y visuales, solo información pública y defensiva, con bibliografía.
var ICON='<svg viewBox="0 0 48 48" width="40" height="40" aria-hidden="true"><path d="M9 9h22a4 4 0 0 1 4 4v28H13a4 4 0 0 1-4-4z" fill="none" stroke="#8f9a6a" stroke-width="1.6" stroke-linejoin="round"/><path d="M35 17h4v24h-4" fill="none" stroke="#8f9a6a" stroke-width="1.6"/><circle cx="22" cy="23" r="7" fill="none" stroke="#b3bd8c" stroke-width="1.5"/><path d="M22 18l2.4 5.2-2.4 1.6-2.4-1.6z" fill="#d6b25e"/><path d="M14 36h16" stroke="#b3bd8c" stroke-width="1.4"/></svg>';
window.MAT_MANUALES_ICON=ICON;
var M=window.MAT_MANUALES_DATA||[];

function css(){ if(document.getElementById('mn-css')) return; var s=document.createElement('style'); s.id='mn-css'; s.textContent=
'.mn h1{margin:6px 0 4px}.mn-cat{font-size:12px;letter-spacing:.12em;text-transform:uppercase;color:var(--dim);margin:26px 0 10px;display:flex;align-items:center;gap:10px}.mn-cat:after{content:"";flex:1;height:1px;background:var(--line)}'+
'.mn-fig{margin:12px 0;background:#fff;border-radius:10px;padding:10px;text-align:center}.mn-fig img{max-width:100%;height:auto;max-height:420px}.mn-fig img.big{max-height:640px}.mn-fig figcaption{color:#333;font-size:12px;margin-top:6px}'+

'.mn-det{margin:0}.mn-det>summary{list-style:none;cursor:pointer;user-select:none}.mn-det>summary::-webkit-details-marker{display:none}.mnx-arr{display:inline-block;transition:transform .2s;color:#c8f03c}.mn-det[open]>summary .mnx-arr{transform:rotate(90deg)}.mnx-n{opacity:.6}.mn-det>summary:hover{color:#fff}'+
'.mn-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));gap:12px}'+
'.mn-card{position:relative;display:flex;flex-direction:column;justify-content:flex-end;min-height:190px;border:1px solid var(--line);border-radius:var(--r);overflow:hidden;background-size:cover;background-position:center;color:#fff;text-decoration:none;transition:transform .2s,border-color .2s}.mn-card:hover{transform:translateY(-2px);border-color:#8f9a6a}'+
'.mn-card:before{content:"";position:absolute;inset:0;background:linear-gradient(180deg,rgba(8,10,6,.05) 0%,rgba(8,10,6,.55) 55%,rgba(8,10,6,.93) 100%)}.mn-card>div{position:relative;padding:14px}.mn-card .t{font-weight:700;font-size:17px;line-height:1.2}.mn-card .d{font-size:13px;color:#d7dccb;margin-top:4px;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}.mn-card .m{font-size:11px;letter-spacing:.08em;text-transform:uppercase;color:#c8f03c;margin-top:8px}'+
'.mn-hero{position:relative;min-height:240px;border-radius:var(--r);overflow:hidden;background-size:cover;background-position:center;display:flex;align-items:flex-end;margin:8px 0 18px;border:1px solid var(--line)}.mn-hero:before{content:"";position:absolute;inset:0;background:linear-gradient(180deg,rgba(8,10,6,.1),rgba(8,10,6,.9))}.mn-hero>div{position:relative;padding:20px;width:100%}.mn-hero h1{font-size:clamp(26px,5vw,40px);line-height:1.1;margin:0 0 6px;color:#fff}.mn-hero p{margin:0 0 12px;color:#d7dccb;max-width:60ch}'+
'.mn-chips{display:flex;flex-wrap:wrap;gap:8px;align-items:center}.mn-chip{font-size:12px;letter-spacing:.06em;border:1px solid rgba(255,255,255,.35);background:rgba(0,0,0,.35);border-radius:999px;padding:4px 10px;color:#fff}a.mn-chip.pdf,a.mn-pdfb{display:inline-flex;align-items:center;justify-content:center;gap:8px;min-height:46px;box-sizing:border-box;border-radius:10px;font-weight:700;font-size:14.5px;letter-spacing:0;text-decoration:none;padding:0 14px;white-space:nowrap;background:transparent;color:#c8f03c;border:1.5px solid #c8f03c}a.mn-chip.pdf:hover,a.mn-pdfb:hover{background:rgba(200,240,60,.12)}a.mn-chip.pdf svg,a.mn-pdfb svg{flex:none}'+
'.mn-lead{font-size:17px;line-height:1.55;margin:0 0 14px}.mn-ctl{display:flex;gap:8px;margin:0 0 10px;justify-content:flex-end}.mn-ctl button{background:none;border:1px solid var(--line);color:var(--mu);border-radius:999px;padding:4px 12px;font-size:12px;cursor:pointer}'+
'details.mn-step{border:1px solid var(--line);border-radius:var(--r);background:var(--s1);margin:8px 0;overflow:hidden}details.mn-step summary{list-style:none;cursor:pointer;display:flex;gap:12px;align-items:center;padding:14px;font-weight:700;font-size:16px}details.mn-step summary::-webkit-details-marker{display:none}'+
'.mn-n{flex:0 0 30px;height:30px;border-radius:50%;background:#c8f03c;color:#10140a;display:flex;align-items:center;justify-content:center;font-size:14px;font-weight:800}.mn-chev{margin-left:auto;transition:transform .2s;color:var(--dim)}details[open] .mn-chev{transform:rotate(90deg)}.mn-body{padding:0 14px 14px 56px}.mn-body p{margin:0 0 10px;line-height:1.6}'+
'.mn-ck{list-style:none;margin:0 0 10px;padding:0;display:grid;gap:6px}.mn-ck li{position:relative;padding:8px 10px 8px 34px;background:#0e100c;border:1px solid var(--line);border-radius:8px;line-height:1.45}.mn-ck li:before{content:"✓";position:absolute;left:11px;top:8px;color:#c8f03c;font-weight:800}'+
'.mn-tipg{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:10px}.mn-tip{border:1px solid var(--line);border-left:3px solid #c8f03c;background:var(--s1);border-radius:8px;padding:12px;line-height:1.5}'+
'.mn-h{font-size:12px;letter-spacing:.1em;text-transform:uppercase;color:var(--dim);margin:24px 0 8px}.mn-warn{border-left:3px solid #d6b25e;background:#1b1a10;padding:10px 12px;border-radius:0 var(--r) var(--r) 0;font-size:14px;margin:14px 0}'+
'.mn-w{display:flex;flex-wrap:wrap;gap:16px;align-items:center;background:#0e100c;border:1px solid var(--line);border-radius:var(--r);padding:12px;margin:6px 0 10px}.mn-w svg{flex:0 0 260px;max-width:100%}.mn-wc{flex:1 1 200px;font-size:14px;color:var(--mu)}.mn-wc label{display:block;margin:6px 0 2px;color:var(--tx);font-weight:600}.mn-wc input[type=range]{width:100%;accent-color:#c8f03c}.mn-wc .chk{display:flex;gap:8px;align-items:center;margin-top:8px}.mn-out{color:var(--ac2);font-weight:700;margin-top:8px}'+
'.mn-src{font-size:13px;line-height:1.5}.mn-src li{margin:4px 0}.mn-ph{font-size:12px;color:var(--dim);margin-top:10px}@media(max-width:560px){.mn-body{padding-left:14px}}'; document.head.appendChild(s); }
function watchSVG(){ var h='<svg viewBox="-130 -130 260 260" role="img" aria-label="Reloj de agujas"><circle r="100" fill="#14170f" stroke="#8f9a6a" stroke-width="2"/>';
  for(var i=1;i<=12;i++){ var a=(i%12)*Math.PI/6; h+='<text x="'+(80*Math.sin(a)).toFixed(1)+'" y="'+(-80*Math.cos(a)+5).toFixed(1)+'" text-anchor="middle" font-size="14" fill="#b3bd8c">'+i+'</text>'; }
  h+='<g id="mnrot"><line id="mnbis" x1="0" y1="0" x2="0" y2="-96" stroke="#c8f03c" stroke-width="3" stroke-dasharray="6 5"/><line id="mnhr" x1="0" y1="0" x2="0" y2="-62" stroke="#e9e9e6" stroke-width="5" stroke-linecap="round"/></g><circle r="5" fill="#e9e9e6"/><text id="mnsur" x="0" y="-114" text-anchor="middle" font-size="12" font-weight="700" fill="#c8f03c"></text></svg>'; return h; }
function polarSVG(){ var st=[[205,168,'Dubhe'],[215,185,'Merak'],[250,190],[250,170],[272,158],[292,150],[318,152]], P=[155,70];
  var h='<svg viewBox="0 0 340 230" role="img" aria-label="Cómo encontrar la Estrella Polar"><rect width="340" height="230" fill="#0b0e14" rx="6"/>';
  h+='<path d="M205 168L215 185L250 190L250 170Z M250 170L272 158L292 150L318 152" fill="none" stroke="#6b7a84" stroke-width="1.2"/>';
  h+='<line x1="215" y1="185" x2="205" y2="168" stroke="#c8f03c" stroke-width="2"/><line x1="205" y1="168" x2="'+P[0]+'" y2="'+P[1]+'" stroke="#c8f03c" stroke-width="1.5" stroke-dasharray="5 4"/>';
  for(var k=1;k<=5;k++){ var x=205+(205-215)*k, y=168+(168-185)*k; h+='<circle cx="'+x+'" cy="'+y+'" r="2" fill="#c8f03c"/><text x="'+(x-14)+'" y="'+(y+4)+'" font-size="10" fill="#c8f03c">'+k+'</text>'; }
  st.forEach(function(q){ h+='<circle cx="'+q[0]+'" cy="'+q[1]+'" r="3.5" fill="'+(q[2]?'#c8f03c':'#e9e9e6')+'"/>'; });
  h+='<circle cx="'+P[0]+'" cy="'+P[1]+'" r="5" fill="#fff"/><circle cx="'+P[0]+'" cy="'+P[1]+'" r="10" fill="none" stroke="#fff" stroke-opacity=".4"/>';
  h+='<text x="'+(P[0]+14)+'" y="'+(P[1]+4)+'" font-size="12" fill="#fff" font-weight="700">Polaris</text><text x="225" y="196" font-size="11" fill="#c8f03c">Merak</text><text x="168" y="172" font-size="11" fill="#c8f03c">Dubhe</text><text x="262" y="212" font-size="11" fill="#9aa0a6">Osa Mayor</text>';
  return h+'<text x="8" y="222" font-size="10" fill="#6b7177">Esquema, no a escala</text></svg>'; }

var CATS=window.MAT_MANUALES_CATS||[];
function bg(id){ return 'style="background-image:url(img/manuales/'+id+'.webp)"'; }
window.MAT_MANUALES=function(app,X){
  css();
  var EN=window.MAT_LANG==='en', esc=X.esc, p=X.p||[], id=p[1]||'', L=EN?'en':'es';
  var T=EN?{h:'Manuals and tactics',home:'Home',sub:'Short, visual manuals on survival, navigation, fire, war hazards and first aid. Public information only, with sources, always defensive: how to stay safe, not how to attack.',min:'min read',tips:'Remember',src:'Sources and bibliography',all:'‹ All manuals',nf:'Manual not found.',bn:'Original text written for M.A.T from the public sources below. They are cited for reference and nothing is copied at length. Copyright of each source belongs to its authors.',pdf:'Download PDF',wa:'Safety',tm:'Time on your watch',dst:'Daylight saving time (summer clock)',south:'SOUTH',ph:'Photo',st:'Steps',oa:'Open all',ca:'Close all',polar:'Imagine the line from Merak to Dubhe and extend it five times its length toward the top of the sky. Polaris is there.'}
           :{h:'Manuales y tácticas',home:'Inicio',sub:'Manuales cortos y visuales de supervivencia, orientación, fuego, peligros de guerra y primeros auxilios. Solo información pública, con las fuentes citadas, y siempre en defensa: cómo mantenerte a salvo, no cómo atacar.',min:'min',tips:'Para recordar',src:'Fuentes y bibliografía',all:'‹ Todos los manuales',nf:'Manual no encontrado.',bn:'Texto original redactado para M.A.T a partir de las fuentes públicas que figuran abajo. Se citan como referencia y no se copia nada de forma extensa. Los derechos de cada fuente pertenecen a sus autores.',pdf:'Descargar PDF',wa:'Seguridad',tm:'Hora de tu reloj',dst:'Horario de verano (reloj de verano)',south:'SUR',ph:'Foto',st:'Pasos',oa:'Abrir todo',ca:'Cerrar todo',polar:'Imagina la línea de Merak a Dubhe y prolóngala cinco veces su longitud hacia lo alto del cielo. Ahí está la Estrella Polar.'};
  if(!id){
    var h=X.crumbs([[T.home,'#/'],[T.h]])+'<div class="mn" data-noi18n><h1>'+esc(T.h)+'</h1><p class="sub">'+T.sub+'</p><div style="margin:0 0 14px"><a class="mn-chip pdf" href="manuales/pdf/manuales-completo-'+L+'.pdf" download>'+MN_ICO+''+(EN?'All manuals in one PDF':'Todos los manuales en un solo PDF')+'</a></div>';
    CATS.forEach(function(c){ var ms=M.filter(function(m){ return m.cat===c.id; }); if(!ms.length) return;
      h+='<details class="mn-det"><summary class="mn-cat"><span class="mnx-arr">▸</span> '+esc(c.n[L])+' <span class="mnx-n">('+ms.length+')</span> </summary><div style="margin:4px 0 12px"><a class="mn-chip pdf" href="manuales/pdf/guia-'+c.id+'-'+L+'.pdf" download>'+MN_ICO+''+(L==='en'?'Full guide (PDF)':'Guía completa (PDF)')+'</a></div><div class="mn-grid">';
      ms.forEach(function(m){ var d=m[L]; h+='<a class="mn-card" href="#/manuales/'+m.id+'" '+bg(m.id)+'><div><div class="t">'+esc(d.t)+'</div><div class="d">'+esc(d.d)+'</div><div class="m">'+m.mins+' '+T.min+' · PDF</div></div></a>'; });
      h+='</div></details>'; });
    h+='</div>'; X.set(h,T.h); return; }
  var m=M.filter(function(x){ return x.id===id; })[0];
  if(!m){ X.set(X.crumbs([[T.home,'#/'],[T.h,'#/manuales']])+'<p class="sub">'+T.nf+'</p>',T.h); return; }
  var d=m[L], cn=''; CATS.forEach(function(c){ if(c.id===m.cat) cn=c.n[L]; });
  var h=X.crumbs([[T.home,'#/'],[T.h,'#/manuales'],[d.t]])+'<div class="mn" data-noi18n>';
  h+='<div class="mn-hero" '+bg(m.id)+'><div><h1>'+esc(d.t)+'</h1><p>'+esc(d.d)+'</p><div class="mn-chips"><span class="mn-chip">'+esc(cn)+'</span><span class="mn-chip">'+m.mins+' '+T.min+'</span><a class="mn-chip pdf" href="manuales/pdf/'+m.id+'-'+L+'.pdf" download>'+MN_ICO+''+T.pdf+'</a></div></div></div>';
  h+='<p class="mn-lead">'+esc(d.intro)+'</p><div class="mn-ctl"><button type="button" id="mnoa">'+T.oa+'</button><button type="button" id="mnca">'+T.ca+'</button></div>';
  d.steps.forEach(function(s,i){ var title=s.h.replace(/^\d+\.\s*/,'');
    h+='<details class="mn-step"'+(i===0?' open':'')+'><summary><span class="mn-n">'+(i+1)+'</span>'+esc(title)+'<span class="mn-chev">›</span></summary><div class="mn-body">'+s.p.map(function(x){ return x.indexOf('|')>-1?'<ul class="mn-ck">'+x.split('|').map(function(it){return '<li>'+esc(it)+'</li>';}).join('')+'</ul>':'<p>'+esc(x)+'</p>'; }).join('');
    if(s.img) h+='<figure class="mn-fig"><img'+(/mapa-ejemplo|wc-posicion/.test(s.img[0])?' class="big"':'')+' src="img/manuales/fig/'+esc(s.img[0])+'" alt="'+esc(s.img[1])+'" loading="lazy"><figcaption>'+esc(s.img[1])+'</figcaption></figure>';
    if(s.widget==='watch') h+='<div class="mn-w">'+watchSVG()+'<div class="mn-wc"><label for="mnt">'+T.tm+': <span id="mntv"></span></label><input id="mnt" type="range" min="480" max="1080" step="5" value="540"><div class="chk"><input id="mnd" type="checkbox"><label for="mnd" style="display:inline;margin:0">'+T.dst+'</label></div><div class="mn-out" id="mno"></div></div></div>';
    if(s.widget==='polar') h+='<div class="mn-w">'+polarSVG()+'<div class="mn-wc">'+T.polar+'</div></div>';
    h+='</div></details>'; });
  h+='<div class="mn-h">'+T.tips+'</div><div class="mn-tipg">'+d.tips.map(function(x){ return '<div class="mn-tip">'+esc(x)+'</div>'; }).join('')+'</div><div class="mn-warn"><b>'+T.wa+'.</b> '+esc(d.warn)+'</div>';
  h+='<div class="mn-h">'+T.src+'</div><p style="font-size:13px;color:var(--dim)">'+T.bn+'</p>'+(d.src.some(function(x){return /CICR|ICRC/.test(x.n);})?'<p style="font-size:13px;color:var(--dim)">'+(EN?'Parts based on ICRC materials are a summary and adaptation in my own words; this is not an ICRC publication.':'Las partes basadas en materiales del CICR son un resumen y adaptación con palabras propias; no es una publicación del CICR.')+'</p>':'')+'<ul class="mn-src">'+d.src.map(function(x){ return '<li><a href="'+esc(x.u)+'" target="_blank" rel="noopener">'+esc(x.n)+'</a></li>'; }).join('')+'</ul>';
  if(m.credit) h+='<p class="mn-ph">'+T.ph+': <a href="'+esc(m.credit.u)+'" target="_blank" rel="noopener">'+esc(m.credit.t)+'</a>, '+esc(m.credit.a)+', '+esc(m.credit.l)+', Wikimedia Commons.</p>';
  h+='<p><a class="btn mn-pdfb" href="manuales/pdf/'+m.id+'-'+L+'.pdf" download style="margin-top:10px">'+MN_ICO+''+T.pdf+'</a> <a class="btn" href="#/manuales" style="margin-top:10px">'+T.all+'</a></p></div>';
  X.set(h,d.t);
  var oa=document.getElementById('mnoa'),ca=document.getElementById('mnca');
  if(oa) oa.onclick=function(){ [].forEach.call(document.querySelectorAll('details.mn-step'),function(e){e.open=true;}); };
  if(ca) ca.onclick=function(){ [].forEach.call(document.querySelectorAll('details.mn-step'),function(e){e.open=false;}); };
  var rg=document.getElementById('mnt'); if(rg){
    function upd(){ var mn=+rg.value, hh=Math.floor(mn/60), mm=mn%60, dst=document.getElementById('mnd').checked;
      document.getElementById('mntv').textContent=(hh<10?'0':'')+hh+':'+(mm<10?'0':'')+mm;
      var ang=((mn/60)%12)*30, ref=dst?30:0, diff=((ang-ref+540)%360)-180, bis=(ref+diff/2+360)%360, r=bis*Math.PI/180;
      document.getElementById('mnhr').setAttribute('transform','rotate('+ang+')'); document.getElementById('mnbis').setAttribute('transform','rotate('+bis+')');
      var sur=document.getElementById('mnsur'); sur.textContent=T.south; sur.setAttribute('x',(114*Math.sin(r)).toFixed(1)); sur.setAttribute('y',(-114*Math.cos(r)+4).toFixed(1));
      document.getElementById('mno').textContent=EN?'Point the hour hand at the sun. The dashed line points south.':'Apunta la aguja de las horas al sol. La línea discontinua marca el sur.'; }
    rg.oninput=upd; document.getElementById('mnd').onchange=upd; upd(); }
};
})();
