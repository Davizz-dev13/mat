(function(){
"use strict";
// M.A.T · Radar de barcos (#/radar, selector Aviones / Barcos / Ambos).
// Buques de guerra (portaaviones, anfibios, destructores, fragatas, submarinos, patrulleros y grupos) con su ULTIMA POSICION CONOCIDA, fecha y fuente. Los datos estan en flotas.json,
// escritos a mano a partir de fuentes publicas (cada punto cita la suya). No es seguimiento en directo: los buques de
// guerra no emiten AIS en operaciones. Sin servidor y sin IA. Mapa: Leaflet + OpenStreetMap (lo carga radar.js).
var TYPES={portaaviones:['portaaviones','aircraft carrier'],anfibio:['buque anfibio de asalto','amphibious assault ship'],destructor:['destructor','destroyer'],fragata:['fragata','frigate'],submarino:['submarino','submarine'],patrullero:['patrullero','patrol vessel'],grupo:['grupo de buques','group of ships']};
var GR={todos:null,grandes:['portaaviones','anfibio'],escoltas:['destructor','fragata','patrullero','grupo'],submarinos:['submarino']};
var H=null, F={filter:'todos',ships:null,mk:{},ring:{},sel:null,on:true,L:null,map:null,note:null};
var CSS='.rd-fl-chips{display:flex;gap:6px;flex-wrap:wrap;padding:0 0 10px}.rd-fl-box{margin:0 16px 14px}.rd-fl-box h3{margin:0}.rd-fl-top{display:flex;justify-content:space-between;align-items:baseline;gap:10px;margin:14px 0 8px}'
+'.rd-fl-list{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));gap:8px}'
+'.rd-fl-list a{display:flex;gap:10px;align-items:center;text-decoration:none;color:inherit;background:var(--s1);border:1px solid var(--line);border-radius:10px;padding:9px 10px}'
+'.rd-fl-list a:hover,.rd-fl-list a.on{border-color:var(--rg)}.rd-fl-list .i{flex:0 0 34px;height:34px;display:flex;align-items:center;justify-content:center}'
+'.rd-fl-list .m{min-width:0;flex:1}.rd-fl-list b{display:block;font-size:14px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.rd-fl-list .m span{display:block;font-size:12px;color:var(--mu)}'
+'.rd-age-b{flex:0 0 auto;font-size:11px;font-weight:800;padding:3px 7px;border-radius:99px;border:1px solid;white-space:nowrap}'
+'.rd-age-b.a0{color:#3ddc84;border-color:#3ddc84}.rd-age-b.a1{color:#ffb347;border-color:#ffb347}.rd-age-b.a2{color:#ff6b6b;border-color:#ff6b6b}'
+'.rd-ship{background:none;border:0}.rd-ship .lb{position:absolute;left:50%;top:100%;transform:translateX(-50%);white-space:nowrap;font:700 11px system-ui,sans-serif;color:#fff;background:rgba(11,12,13,.82);border:1px solid rgba(255,255,255,.18);padding:1px 6px;border-radius:5px;margin-top:2px;pointer-events:none}'
+'.rd-ship svg{display:block;filter:drop-shadow(0 1px 2px rgba(0,0,0,.7))}.rd-ship.sel svg{filter:drop-shadow(0 0 6px #fff)}'
+'.rd-fp{padding:14px 16px 16px}.rd-fp .hd{display:flex;gap:10px;align-items:center}.rd-fp h2{margin:0;font-size:19px;line-height:1.15}.rd-fp .sub2{color:var(--mu);font-size:13px;margin-top:2px}'
+'.rd-fp .close{margin-left:auto;background:none;border:1px solid var(--line);color:var(--mu);border-radius:8px;width:32px;height:32px;cursor:pointer}'
+'.rd-fp .pos{margin-top:12px;background:var(--s1);border:1px solid var(--line);border-radius:10px;padding:10px 12px;font-size:14px;line-height:1.45}.rd-fp .pos b{font-size:15px}'
+'.rd-fp .warn{margin-top:8px;font-size:12.5px;color:#ffb347}.rd-fp .warn.a2{color:#ff6b6b}.rd-fp p{font-size:14px;line-height:1.5;margin:10px 0 0}'
+'.rd-fp ul.src{margin:6px 0 0;padding-left:18px;font-size:13px}.rd-fp ul.src a{color:var(--rg)}.rd-fp .disc{margin-top:12px;font-size:12px;color:var(--mu);line-height:1.45}'
+'.rd-fl-leg{display:flex;gap:12px;flex-wrap:wrap;font-size:12px;color:var(--mu);margin:0 0 8px}.rd-fl-leg i{display:inline-block;width:9px;height:9px;border-radius:50%;margin-right:5px}';
function ageDays(d){ var t=Date.parse(d+'T12:00:00Z'); return Math.max(0,Math.round((Date.now()-t)/86400000)); }
function cls(n){ return n<=7?0:(n<=14?1:2); }
var COL=['#3ddc84','#ffb347','#ff6b6b'];
function agoTxt(n){ if(n<=0) return H.T('hoy','today'); if(n===1) return H.T('ayer','yesterday'); return H.T('hace '+n+' días',n+' days ago'); }
function dTxt(d){ var x=new Date(d+'T12:00:00Z'); return x.toLocaleDateString(H.EN()?'en-GB':'es-ES',{day:'numeric',month:'long',year:'numeric',timeZone:'UTC'}); }
function badge(n){ var c=cls(n); return '<span class="rd-age-b a'+c+'">'+agoTxt(n)+(c===2?' · '+H.T('antigua','old'):c===1?' · '+H.T('desfasada','dated'):'')+'</span>'; }
function icon(s,sel){ var n=ageDays(s.date), c=COL[cls(n)], big=(s.type==='portaaviones'||s.type==='anfibio'), w=sel?(big?50:42):(big?42:34), lab=sel||(H.map&&H.map.getZoom()>=4), am=s.type==='anfibio';
  var hull=s.type==='submarino'?'<rect x="2" y="6" width="30" height="5" rx="2.5" fill="'+c+'" stroke="#0b0c0d" stroke-width="1.5"/><rect x="13" y="2.5" width="6" height="4.5" rx="1" fill="'+c+'" stroke="#0b0c0d" stroke-width="1.3"/>'
   :!big?'<path d="M2 9 L9 5 H25 L32 9 L25 13 H9 Z" fill="'+c+'" stroke="#0b0c0d" stroke-width="1.5"/><rect x="13" y="7.5" width="6" height="3" fill="#0b0c0d" opacity=".45"/>'
   :am?'<path d="M3 9 L7 5 H27 L31 9 L27 13 H7 Z" fill="'+c+'" stroke="#0b0c0d" stroke-width="1.5"/><rect x="10" y="7" width="14" height="4" fill="#0b0c0d" opacity=".35"/>'
   :'<path d="M2 6 H25 L32 9 L25 14 H4 L2 11 Z" fill="'+c+'" stroke="#0b0c0d" stroke-width="1.5"/><rect x="26" y="6.2" width="3.2" height="3.4" fill="#0b0c0d" opacity=".55"/><line x1="6" y1="10" x2="24" y2="10" stroke="#0b0c0d" stroke-width="1" opacity=".5"/>';
  return H.L.divIcon({className:'rd-ship'+(sel?' sel':''),html:'<svg width="'+w+'" height="'+Math.round(w*.45)+'" viewBox="0 0 34 15">'+hull+'</svg>'+(lab?'<span class="lb">'+H.esc(s.name)+' · '+agoTxt(n)+'</span>':''),iconSize:[w,Math.round(w*.45)],iconAnchor:[w/2,Math.round(w*.45)/2]}); }
function T2(s,k){ return (H.EN()?s[k+'_en']:s[k+'_es'])||s[k+'_es']||''; }
function find(id){ var a=F.ships||[]; for(var i=0;i<a.length;i++) if(a[i].id===id) return a[i]; return null; }
function fichaOf(s){ var it=(window.MAT_DATA&&window.MAT_DATA.items)||[]; for(var i=0;i<it.length;i++) if(it[i].id===s.fid) return it[i]; return null; }
function fichaCard(s){ var f=fichaOf(s); if(!f) return ''; var th=f.img&&(f.img.th||f.img.src), sp=[];
  if(f.desp) sp.push(H.T('Desplaza ','Displacement ')+H.nf(f.desp)+' t'); if(f.eslora) sp.push(H.T('Eslora ','Length ')+H.nf(f.eslora)+' m'); if(f.kn) sp.push(H.nf(f.kn)+' kn'); if(f.anio) sp.push(H.T('Desde ','Since ')+f.anio);
  return '<div class="rd-sec">'+H.T('Ficha M.A.T','M.A.T fact sheet')+'</div><a class="rd-fi" href="#/a/'+f.id+'">'+(th?'<img src="'+H.esc(th)+'" alt="" loading="lazy">':'')+'<div style="min-width:0"><div class="n">'+H.esc(f.n)+'</div><div class="r">'+H.esc(f.rol||'')+(sp.length?'<br>'+sp.join(' · '):'')+'</div><div class="go">'+H.T('Ver ficha M.A.T ›','View M.A.T fact sheet ›')+'</div></div></a>'; }
function panel(s){ var n=ageDays(s.date), c=cls(n);
  var warn=c===0?'':'<div class="warn a'+c+'">⚠ '+(c===1?H.T('Posición desfasada: tiene más de una semana, el buque puede estar en otro sitio.','Dated position: more than a week old, the ship may be elsewhere.'):H.T('Posición antigua: tiene más de dos semanas y probablemente ya no es válida.','Old position: more than two weeks old and probably no longer valid.'))+'</div>';
  return '<div class="rd-fp"><div class="hd">'+H.cflag(s.cc)+'<div style="min-width:0"><h2>'+H.esc(s.name)+'</h2><div class="sub2">'+H.esc(s.hull)+' · '+H.esc(T2(s,'cls'))+' · '+H.esc(H.cname(s.cc))+'</div></div><button type="button" class="close" id="rd-fp-x" aria-label="'+H.T('Cerrar','Close')+'">✕</button></div>'
  +'<div class="pos">'+H.T('Última posición conocida','Last known position')+'<br><b>'+H.esc(T2(s,'zone'))+'</b><br>'+dTxt(s.date)+' · '+badge(n)+'<br><span style="color:var(--mu);font-size:12.5px">'+H.T('Posición aproximada (±'+H.nf(s.prec)+' km)','Approximate position (±'+H.nf(s.prec)+' km)')+'</span>'+warn+'</div>'
  +'<p><b>'+H.T('Qué es: ','What it is: ')+'</b>'+H.esc((TYPES[s.type]||TYPES.grupo)[H.EN()?1:0])+'. '+H.esc(T2(s,'grp'))+'.</p>'
  +'<p>'+H.esc(T2(s,'note'))+'</p>'+fichaCard(s)
  +'<div class="rd-sec">'+H.T('Fuente','Source')+'</div><ul class="src">'+(s.src||[]).map(function(r){ return '<li><a href="'+H.esc(r.u)+'" target="_blank" rel="noopener">'+H.esc(r.n)+'</a></li>'; }).join('')+'</ul>'
  +'<div class="disc">'+H.T('No es una posición en directo: los buques de guerra no emiten su posición cuando operan. El punto es la zona indicada por la fuente en esa fecha, no la posición real del buque.','This is not a live position: warships do not broadcast their position while operating. The marker is the area named by the source on that date, not the ship\'s real position.')+'</div></div>'; }
function select(id,fromList){ var s=find(id); if(!s||!F.map) return; F.sel=id; if(H.onShip) H.onShip(); draw();
  var sd=document.getElementById('rd-side'); if(sd){ sd.innerHTML=panel(s); var x=document.getElementById('rd-fp-x'); if(x) x.onclick=function(){ clear(true); }; }
  try{ history.replaceState(history.state,'','#/radar?b='+id); }catch(e){}
  F.map.setView([s.lat,s.lon],Math.max(F.map.getZoom(),4),{animate:true});
  var m=document.getElementById('rd-map'); if(window.innerWidth<980&&m&&fromList) m.scrollIntoView({behavior:'smooth',block:'start'});
  list(); }
function clear(reset){ var had=F.sel; F.sel=null; if(had){ draw(); list(); if(reset){ try{ history.replaceState(history.state,'','#/radar'); }catch(e){} var sd=document.getElementById('rd-side'); if(sd&&H.ph) sd.innerHTML=H.ph(); } } }
function vis(s){ var g=GR[F.filter]; return !g||g.indexOf(s.type)>=0; }
function draw(){ if(!F.map||!F.ships) return; var L=F.L;
  Object.keys(F.mk).forEach(function(k){ F.map.removeLayer(F.mk[k]); }); Object.keys(F.ring).forEach(function(k){ F.map.removeLayer(F.ring[k]); }); F.mk={}; F.ring={};
  if(!F.on) return;
  F.ships.forEach(function(s){ if(!vis(s)&&F.sel!==s.id) return; var n=ageDays(s.date), c=COL[cls(n)], sel=F.sel===s.id;
    F.ring[s.id]=L.circle([s.lat,s.lon],{radius:s.prec*1000,color:c,weight:1.2,dashArray:cls(n)?'3 5':'6 4',opacity:cls(n)===2?.55:.85,fillColor:c,fillOpacity:sel?.12:.05,interactive:false}).addTo(F.map);
    F.mk[s.id]=L.marker([s.lat,s.lon],{icon:icon(s,sel),keyboard:false,zIndexOffset:2000+(sel?1000:0),opacity:cls(n)===2?.7:1}).addTo(F.map);
    F.mk[s.id].on('click',function(e){ if(e&&e.originalEvent) L.DomEvent.stopPropagation(e); select(s.id,false); }); }); }
function list(){ var ul=document.getElementById('rd-fl-list'); if(!ul||!F.ships) return;
  var arr=F.ships.filter(vis).sort(function(a,b){ return a.date<b.date?1:a.date>b.date?-1:a.name.localeCompare(b.name); });
  ul.innerHTML=arr.map(function(s){ var n=ageDays(s.date); return '<li><a href="#" data-b="'+s.id+'" class="'+(F.sel===s.id?'on':'')+'"><span class="i">'+H.cflag(s.cc)+'</span><span class="m"><b>'+H.esc(s.name)+'</b><span>'+H.esc(T2(s,'zone'))+'</span></span>'+badge(n)+'</a></li>'; }).join('');
  var c=document.getElementById('rd-fl-cnt'); if(c) c.textContent=arr.length+' '+H.T('buques','ships');
  var ch=document.getElementById('rd-fl-chips'); if(ch){ var lbl={todos:H.T('Todos','All'),grandes:H.T('Portaaviones y anfibios','Carriers and amphibious'),escoltas:H.T('Destructores y fragatas','Destroyers and frigates'),submarinos:H.T('Submarinos','Submarines')};
    ch.innerHTML=Object.keys(GR).map(function(k){ var n=F.ships.filter(function(s){ var g=GR[k]; return !g||g.indexOf(s.type)>=0; }).length; return n||k==='todos'?'<button type="button" class="rd-chip'+(F.filter===k?'':' off')+'" data-f="'+k+'">'+lbl[k]+' <span class="n">'+n+'</span></button>':''; }).join(''); } }
function box(){ return '<div class="rd-fl-box"><div class="rd-fl-top"><h3>'+H.T('Buques de guerra','Warships')+'</h3><span id="rd-fl-cnt" style="color:var(--mu);font-size:13px"></span></div>'
  +'<div class="rd-fl-leg"><span><i style="background:'+COL[0]+'"></i>'+H.T('Hasta 7 días','Up to 7 days')+'</span><span><i style="background:'+COL[1]+'"></i>'+H.T('8 a 14 días (desfasada)','8 to 14 days (dated)')+'</span><span><i style="background:'+COL[2]+'"></i>'+H.T('Más de 14 días (antigua)','Over 14 days (old)')+'</span></div>'
  +'<div class="rd-fl-chips" id="rd-fl-chips"></div>'
  +'<ul class="rd-fl-list" id="rd-fl-list"><li style="color:var(--mu)">…</li></ul>'
  +'<div class="rd-note" id="rd-fl-note" style="margin-top:10px"></div></div>'; }
window.MAT_FLOTAS={
  init:function(h){ H=h; F.L=h.L; F.map=h.map; F.sel=null; F.map.on('zoomend',draw);
    if(!document.getElementById('rd-fcss')){ var st=document.createElement('style'); st.id='rd-fcss'; st.textContent=CSS; document.head.appendChild(st); }
    var host=document.getElementById('rd-fleetbox'); if(host) host.innerHTML=box();
    var cp=document.getElementById('rd-fl-chips'); if(cp) cp.onclick=function(e){ var b=e.target.closest('[data-f]'); if(!b) return; F.filter=b.getAttribute('data-f'); draw(); list(); };
    var ul=document.getElementById('rd-fl-list'); if(ul) ul.onclick=function(e){ var a=e.target.closest('a[data-b]'); if(!a) return; e.preventDefault(); select(a.getAttribute('data-b'),true); };
    return fetch('flotas.json?v='+h.V()).then(function(r){ if(!r.ok) throw new Error('HTTP '+r.status); return r.json(); }).then(function(j){
      F.ships=(j.ships||[]).filter(function(s){ return typeof s.lat==='number'&&typeof s.lon==='number'&&s.date; });
      var nt=document.getElementById('rd-fl-note'); if(nt) nt.innerHTML='<b>'+H.T('Aviso.','Notice.')+'</b> '+H.esc(H.EN()?j.nota_en:j.nota_es)+' '+H.T('Actualizado: ','Updated: ')+dTxt(j.updated)+'.';
      draw(); list();
      var want=(location.hash.match(/[?&]b=([a-z0-9-]+)/i)||[])[1]; if(want&&find(want.toLowerCase())) select(want.toLowerCase(),false);
    }).catch(function(){ var ul2=document.getElementById('rd-fl-list'); if(ul2) ul2.innerHTML='<li style="color:var(--mu)">'+H.T('No se pudieron cargar los buques ahora mismo.','Could not load the ships right now.')+'</li>'; }); },
  show:function(on){ F.on=!!on; draw(); },
  clear:function(){ if(F.sel){ F.sel=null; draw(); list(); } },
  has:function(){ return !!F.sel; }
};
})();
