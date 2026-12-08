(function(){
"use strict";
// ======================= M.A.T · ESPAÑA EN EL EXTERIOR (#/exterior) =======================
// Despliegues actuales de las FF. AA. españolas fuera de España. Datos: exterior.json.gz
// (EMAD / Ministerio de Defensa y prensa; cada cifra con su fuente y fecha; «—» si no se publica).
var DATA=null, DP=null, WORLD=null, WP=null;
function load(){ if(DP) return DP; DP=Promise.all([window.MAT_GET('exterior.json.gz'),loadW()]).then(function(z){DATA=z[0];return DATA;}).catch(function(e){DP=null;throw e;}); return DP; }
function loadW(){ if(WP) return WP; WP=window.MAT_GET('world.json.gz').then(function(w){ w.c.forEach(function(c){ var x0=999,y0=999,x1=-999,y1=-999; c.R=c.r.map(function(a){ var o=[],x=0,y=0; for(var i=0;i<a.length;i+=2){x+=a[i];y+=a[i+1];var X=x/100,Y=y/100;o.push(X,Y); if(X<x0)x0=X; if(X>x1)x1=X; if(Y<y0)y0=Y; if(Y>y1)y1=Y;} return o;}); c.bb=[x0,y0,x1,y1]; }); WORLD=w; return w; }).catch(function(e){WP=null;throw e;}); return WP; }
var FW={otan:['OTAN','NATO','#6fa3d6'],ue:['UE','EU','#d4ae4c'],onu:['ONU','UN','#7fc8e8'],coal:['Coalición','Coalition','#c98a6b'],bil:['Bilateral','Bilateral','#9fb070']};
var REG={todo:{b:[-84,62,-32,64],es:'Todo',en:'All'},europa:{b:[4,40,35,60],es:'Europa del Este',en:'Eastern Europe'},med:{b:[-8,54,0,47],es:'Mediterráneo y O. Medio',en:'Med & Middle East'},africa:{b:[-24,56,-30,22],es:'África e Índico',en:'Africa & Indian Ocean'}};
var TY=[['caza','Cazas','Fighters'],['heli','Helicópteros','Helicopters'],['avpat','Aviones de patrulla','Patrol aircraft'],['dron','Drones','Drones'],['fragata','Fragatas','Frigates'],['buque','Otros buques','Other ships'],['sub','Submarinos','Submarines'],['aa','Unidades antiaéreas','Air-defence units'],['radar','Radares','Radars'],['veh','Vehículos','Vehicles'],['carro','Carros de combate','Tanks'],['blind','Blindados','Armoured vehicles'],['art','Artillería y morteros','Artillery & mortars'],['misil','Misiles contracarro','Anti-tank missiles']];
var ST={r:'todo',f:'',sel:''};
window.MAT_EXTERIOR=function(app,X){
  var EN=window.MAT_LANG==='en', P=X.P, BY=X.BY, esc=X.esc;
  function L(es,en){return EN?en:es;}
  if(!DATA||!WORLD){app.innerHTML='<p class="sub" style="padding:24px 0">'+L('Cargando despliegues…','Loading deployments…')+'</p>'; load().then(function(){window.MAT_EXTERIOR(app,X);}).catch(function(){app.innerHTML='<p class="sub" style="padding:24px 0">'+L('No se pudieron cargar los datos. Comprueba la conexión.','Could not load the data. Check your connection.')+'</p>';}); return;}
  var o=X.qs(); if(o.d&&DATA.dep.some(function(d){return d.k===o.d;})) ST.sel=o.d;
  function nf(n){if(n==null) return '—'; var s=String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g,EN?',':'.'); return s;}
  function pn(k){var p=P[k]; if(!p) return k; return EN&&window.MAT_T?window.MAT_T(p.n):p.n;}
  function sl(i){var s=DATA.src[i]; return s?'<a href="'+esc(s[1])+'" target="_blank" rel="noopener">'+esc(s[0])+'</a> ('+esc(s[2])+')':'';}
  function vis(d){return !ST.f||(ST.f==='otros'?(d.fw==='coal'||d.fw==='bil'):d.fw===ST.f);}
  var DEP=DATA.dep;
  // totals
  var TT=0,NQ=0,TE={}; DEP.forEach(function(d){ if(d.q!=null) TT+=d.q; else NQ++; d.eq.forEach(function(e){ if(e.c&&e.q!=null) TE[e.t]=(TE[e.t]||0)+e.q; }); });
  var h=X.crumbs([[L('Inicio','Home'),'#/'],[L('España en el exterior','Spain abroad')]]);
  h+='<div data-noi18n class="expg"><h1 style="display:flex;align-items:center;gap:12px"><img class="flag" src="'+(P.espana?P.espana.flag:'flags/es.png')+'" alt=""><span>'+L('España en el exterior','Spain abroad')+'</span></h1>';
  h+='<p class="sub">'+L('Dónde están hoy las Fuerzas Armadas españolas fuera de España, cuántos militares hay y con qué material. Toca un país del mapa; arrastra y pellizca para moverte y ampliar.','Where the Spanish Armed Forces are deployed outside Spain today, how many troops and what equipment. Tap a country on the map; drag and pinch to move and zoom.')+'</p>';
  h+='<div class="exsum"><div class="exbig"><b>≈ '+nf(TT)+'</b><span>'+L('militares desplegados con cifra publicada','troops deployed with a published figure')+'</span></div><div class="exbig"><b>'+DEP.length+'</b><span>'+L('despliegues en el mapa','deployments on the map')+'</span></div></div>';
  h+='<div class="exeq">'+TY.filter(function(t){return TE[t[0]];}).map(function(t){ return '<div><b>'+(t[0]==='veh'?'+':'')+nf(TE[t[0]])+'</b><span>'+(EN?t[2]:t[1])+'</span></div>'; }).join('')+'</div>';
  h+='<p class="note exnote">'+L('Suma de las cifras publicadas; '+NQ+' despliegues no tienen cifra de militares («—»). Material: solo unidades contadas por la fuente; los carros Leopardo 2E, los VCI Pizarro o los Centauro no tienen cifra publicada. ','Sum of published figures; '+NQ+' deployments have no troop figure ("—"). Equipment: only units the source counts; Leopard 2E tanks, Pizarro IFVs or Centauros have no published figure. ')+esc(EN?DATA.plan.en:DATA.plan.es)+' <span class="onusrc">'+L('Fuente','Source')+': '+sl(DATA.plan.s)+'</span></p>';
  h+='<div class="chips exreg" role="group">'+Object.keys(REG).map(function(k){return '<button class="chip" data-r="'+k+'" aria-pressed="'+(ST.r===k)+'">'+(EN?REG[k].en:REG[k].es)+'</button>';}).join('')+'</div>';
  h+='<div class="exmapw"><div class="exzc"><button data-z="+" aria-label="'+L('Acercar','Zoom in')+'">+</button><button data-z="-" aria-label="'+L('Alejar','Zoom out')+'">−</button><button data-z="r" aria-label="'+L('Restablecer vista','Reset view')+'">⌂</button></div><svg id="exmap" viewBox="0 0 1000 700" role="img" aria-label="'+L('Mapa de despliegues','Deployments map')+'"></svg></div>';
  h+='<div class="chips exfw" role="group"><button class="chip" data-f="" aria-pressed="'+(!ST.f)+'">'+L('Todos','All')+'</button>'+['otan','ue','onu','otros'].map(function(k){ var c=k==='otros'?['Otros','Other','#9fb070']:FW[k]; return '<button class="chip" data-f="'+k+'" aria-pressed="'+(ST.f===k)+'"><i class="exdot" style="background:'+c[2]+'"></i>'+(EN?c[1]:c[0])+'</button>';}).join('')+'</div>';
  h+='<div id="excard"></div>';
  h+='<h2>'+L('Todos los despliegues','All deployments')+'</h2><div class="list" id="exlist"></div>';
  h+='<details class="fzcat"><summary><span>'+L('Terminados hace poco','Recently ended')+'</span><span class="cnt">'+DATA.fin.length+'</span></summary><div class="exfin">'+DATA.fin.map(function(f){return '<p>'+esc(EN?f.en:f.es)+' <span class="onusrc">'+L('Fuente','Source')+': '+sl(f.s)+'</span></p>';}).join('')+'</div></details>';
  h+='<p class="note">'+L('Datos a '+esc(DATA.fecha)+'. Fuentes: Estado Mayor de la Defensa (EMAD) y Ministerio de Defensa; la prensa solo para confirmar material. Los despliegues rotan: cada cifra lleva la fecha de su fuente. Cifra no publicada: «—».','Data as of '+esc(DATA.fecha)+'. Sources: Spanish Defence Staff (EMAD) and Ministry of Defence; press only to confirm equipment. Deployments rotate: each figure carries its source date. Unpublished figure: "—".')+'</p></div>';
  X.set(h,L('España en el exterior','Spain abroad'));
  var svg=document.getElementById('exmap'), card=document.getElementById('excard'), list=document.getElementById('exlist');
  var HOST={}; DEP.forEach(function(d){ if(d.p) HOST[d.p]=1; });
  var VW={z:1,x:0,y:0}, BK={z:1,x:0,y:0}, tmr=0, CT='';
  var DC={}; DEP.forEach(function(d){ if(d.p){ (DC[d.p]=DC[d.p]||[]).push(d); } });
  var CF={'otan':'#6fa3d6','ue':'#d4ae4c','onu':'#7fc8e8','coal':'#c98a6b','bil':'#9fb070'};
  function clampV(){ var z=VW.z; VW.x=Math.min(120,Math.max(1000-1000*z-120,VW.x)); VW.y=Math.min(90,Math.max(700-700*z-90,VW.y)); }
  function live(){ clampV(); var g=document.getElementById('exv'); if(!g) return; var s=VW.z/BK.z; g.setAttribute('transform','translate('+(VW.x-BK.x*s).toFixed(2)+' '+(VW.y-BK.y*s).toFixed(2)+') scale('+s.toFixed(4)+')'); clearTimeout(tmr); tmr=setTimeout(draw,130); }
  function zoomAt(vx,vy,f){ var z2=Math.min(14,Math.max(1,VW.z*f)); f=z2/VW.z; VW.x=vx-(vx-VW.x)*f; VW.y=vy-(vy-VW.y)*f; VW.z=z2; live(); }
  function draw(){
    clearTimeout(tmr); clampV(); BK={z:VW.z,x:VW.x,y:VW.y};
    var b=REG[ST.r].b, mid=(b[2]+b[3])/2, cl=Math.cos(mid*Math.PI/180), dx=(b[1]-b[0])*cl, dy=b[3]-b[2], k=Math.min(1000/dx,700/dy), ox=(1000-dx*k)/2, oy=(700-dy*k)/2;
    function px(lon,lat){ return [(ox+(lon-b[0])*cl*k)*VW.z+VW.x, (oy+(b[3]-lat)*k)*VW.z+VW.y]; }
    var cw=svg.getBoundingClientRect().width||360, u=1000/cw;
    var s='<defs><radialGradient id="exsea" cx="50%" cy="45%" r="75%"><stop offset="0" stop-color="#11202a"/><stop offset="1" stop-color="#090c0f"/></radialGradient><filter id="exglow" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="'+(3*u).toFixed(1)+'" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs><rect x="0" y="0" width="1000" height="700" fill="url(#exsea)"/><g id="exv">';
    var gl='', st0=VW.z>=4?5:10; for(var gx=-180; gx<=180; gx+=st0){ var g1=px(gx,85),g2=px(gx,-85); if(g1[0]<-5||g1[0]>1005) continue; gl+='M'+g1[0].toFixed(1)+' '+g1[1].toFixed(1)+'L'+g2[0].toFixed(1)+' '+g2[1].toFixed(1); } for(var gy=-80; gy<=80; gy+=st0){ var h1=px(-180,gy),h2=px(180,gy); if(h1[1]<-5||h1[1]>705) continue; gl+='M'+h1[0].toFixed(1)+' '+h1[1].toFixed(1)+'L'+h2[0].toFixed(1)+' '+h2[1].toFixed(1); }
    s+='<path d="'+gl+'" fill="none" stroke="#9fb4c0" stroke-opacity=".07" stroke-width="'+u.toFixed(2)+'"/>';
    var CC={}; DEP.forEach(function(d){ if(d.p&&vis(d)){ var o=CC[d.p]; if(!o||(d.q||0)>(o.q||0)) CC[d.p]=d; } });
    var SCd=DEP.filter(function(x){return x.k===ST.sel;})[0], SC=SCd?SCd.p:'', tol=0.55*u, top='', labs='';
    WORLD.c.forEach(function(c){ var bb=c.bb, p1=px(bb[0],bb[3]), p2=px(bb[2],bb[1]); if(p2[0]<-40||p1[0]>1040||p2[1]<-40||p1[1]>740) return;
      var d='';c.R.forEach(function(a){ var lx=-1e9,ly=-1e9,seg='',n=0; for(var i=0;i<a.length;i+=2){ var p=px(a[i],a[i+1]); if(Math.abs(p[0]-lx)+Math.abs(p[1]-ly)<tol&&i<a.length-2) continue; seg+=(n?'L':'M')+p[0].toFixed(1)+' '+p[1].toFixed(1); lx=p[0]; ly=p[1]; n++; } if(n>2) d+=seg+'Z'; });
      if(!d) return; var esp=c.k==='espana', ho=CC[c.k], on=ho&&(SC===c.k||CT===c.k);
      if(esp){ s+='<path d="'+d+'" fill="#5b4e22" filter="url(#exglow)" stroke="#e0bf55" stroke-width="'+(1.3*u).toFixed(2)+'" stroke-linejoin="round"/>'; }
      else if(ho){ var col=CF[ho.fw]; top+='<path class="excty" data-c="'+c.k+'" d="'+d+'" fill="'+col+'" fill-opacity="'+(on?0.6:0.3)+'" stroke="'+(on?'#fff':col)+'" stroke-opacity="'+(on?1:0.85)+'" stroke-width="'+((on?2.2:1.1)*u).toFixed(2)+'" stroke-linejoin="round"/>';
        if(VW.z>=2.2){ var lc=px((bb[0]+bb[2])/2,(bb[1]+bb[3])/2); labs+='<text x="'+lc[0].toFixed(1)+'" y="'+lc[1].toFixed(1)+'" text-anchor="middle" font-size="'+(11*u).toFixed(1)+'" fill="#e9e9e6" stroke="#0b0c0d" stroke-width="'+(3*u).toFixed(1)+'" paint-order="stroke" pointer-events="none" font-family="-apple-system,Segoe UI,Roboto,Arial,sans-serif">'+esc(pn(c.k))+'</text>'; } }
      else s+='<path d="'+d+'" fill="#1f272c" stroke="#3b464d" stroke-width="'+(0.7*u).toFixed(2)+'" stroke-linejoin="round"/>'; });
    s+=top+labs;
    var sel=null;
    DEP.forEach(function(d){ if(!vis(d)) return; var p=px(d.ll[1],d.ll[0]); if(p[0]<-20||p[0]>1020||p[1]<-20||p[1]>720) return; var on=ST.sel===d.k, col=FW[d.fw][2], r=(d.p?3.4:5.5)*u;
      var g='<g class="expin" data-k="'+d.k+'" tabindex="0" role="button" aria-label="'+esc(EN?d.mise:d.mis)+'"><circle cx="'+p[0].toFixed(1)+'" cy="'+p[1].toFixed(1)+'" r="'+(14*u).toFixed(1)+'" fill="transparent"/>'+(on?'<circle class="exhalo" cx="'+p[0].toFixed(1)+'" cy="'+p[1].toFixed(1)+'" r="'+(r+6*u).toFixed(1)+'" fill="none" stroke="#fff" stroke-opacity=".7" stroke-width="'+(1.4*u).toFixed(2)+'" pointer-events="none"/>':'')+'<circle cx="'+p[0].toFixed(1)+'" cy="'+p[1].toFixed(1)+'" r="'+(on?r*1.3:r).toFixed(1)+'" fill="'+(d.p?'#0b0c0d':col)+'" stroke="'+(on?'#fff':(d.p?col:'#0b0c0d'))+'" stroke-width="'+((on?2:1.4)*u).toFixed(2)+'"'+(d.est==='susp'?' stroke-dasharray="'+(2*u).toFixed(1)+' '+(1.5*u).toFixed(1)+'"':'')+'/></g>';
      if(on) sel=[g,p,d]; else s+=g; });
    if(sel){ s+=sel[0]; var lb=(EN?sel[2].ple:sel[2].pl).split(' (')[0], fs=12*u, tw=lb.length*fs*0.56+10*u, lx=Math.min(Math.max(sel[1][0]-tw/2,4),996-tw), ly=sel[1][1]-14*u-fs; if(ly<4) ly=sel[1][1]+10*u;
      s+='<g pointer-events="none"><rect x="'+lx.toFixed(1)+'" y="'+ly.toFixed(1)+'" width="'+tw.toFixed(1)+'" height="'+(fs+8*u).toFixed(1)+'" rx="'+(4*u).toFixed(1)+'" fill="#0b0c0d" fill-opacity=".88" stroke="#55634a" stroke-width="'+u.toFixed(2)+'"/><text x="'+(lx+5*u).toFixed(1)+'" y="'+(ly+fs+2*u).toFixed(1)+'" fill="#e9e9e6" font-size="'+fs.toFixed(1)+'" font-family="-apple-system,Segoe UI,Roboto,Arial,sans-serif">'+esc(lb)+'</text></g>'; }
    svg.innerHTML=s+'</g>';
  }
  function chooser(c){ var L2=(DC[c]||[]).filter(vis); CT=c; ST.sel=''; draw(); if(!L2.length){ card.innerHTML=''; return; } if(L2.length===1){ pick(L2[0].k,true,false); return; }
    card.innerHTML='<article class="excard"><div class="exch">'+X.flag(c,'flag')+'<div><h3>'+esc(pn(c))+'</h3><div class="ds">'+L('Varios despliegues. Elige uno.','Several deployments. Pick one.')+'</div></div><button class="exx" aria-label="'+L('Cerrar','Close')+'">×</button></div><div class="list">'+L2.map(function(d){ var fw=FW[d.fw]; return '<button class="row exrow" data-k="'+d.k+'"><div class="m"><div class="nm">'+esc(EN?d.mise:d.mis)+'</div><div class="ds"><i class="exdot" style="background:'+fw[2]+'"></i>'+esc(EN?fw[1]:fw[0])+'</div></div><div class="rt">'+(d.q!=null?nf(d.q):'—')+'</div></button>'; }).join('')+'</div></article>';
    card.querySelector('.exx').onclick=function(){ CT=''; card.innerHTML=''; draw(); };
    var r=card.getBoundingClientRect(); if(r.top>window.innerHeight-160) window.scrollTo({top:window.scrollY+r.top-70,behavior:'smooth'}); }
  // gestos: arrastrar, pellizcar, rueda, doble toque, botones
  (function(){ var ptr={}, st=null;
    function vb(ev){ var r=svg.getBoundingClientRect(); return [(ev.clientX-r.left)*1000/r.width,(ev.clientY-r.top)*1000/r.width]; }
    function hit(ev){ var el=document.elementFromPoint(ev.clientX,ev.clientY), n=el&&el.closest?el.closest('.expin,.excty'):null; if(!n) return; if(n.classList.contains('expin')) pick(n.getAttribute('data-k'),true,false); else chooser(n.getAttribute('data-c')); }
    svg.addEventListener('pointerdown',function(ev){ if(ev.button>0) return; ptr[ev.pointerId]=vb(ev); st={t:Date.now(),x:ev.clientX,y:ev.clientY,mv:0,n:Object.keys(ptr).length,d:0}; if(st.n===2){ var a=Object.keys(ptr).map(function(i){return ptr[i];}); st.d=Math.hypot(a[0][0]-a[1][0],a[0][1]-a[1][1]); } });
    svg.addEventListener('pointermove',function(ev){ if(!ptr[ev.pointerId]||!st) return; var o=ptr[ev.pointerId], n=vb(ev), ids=Object.keys(ptr);
      if(ids.length>=2){ var a=ids.map(function(i){return ptr[i];}); var d0=Math.hypot(a[0][0]-a[1][0],a[0][1]-a[1][1]), m0=[(a[0][0]+a[1][0])/2,(a[0][1]+a[1][1])/2]; ptr[ev.pointerId]=n; a=ids.map(function(i){return ptr[i];}); var d1=Math.hypot(a[0][0]-a[1][0],a[0][1]-a[1][1]), m1=[(a[0][0]+a[1][0])/2,(a[0][1]+a[1][1])/2]; st.mv=99; VW.x+=m1[0]-m0[0]; VW.y+=m1[1]-m0[1]; if(d0>0) zoomAt(m1[0],m1[1],d1/d0); else live(); return; }
      if(!st.mv&&Math.hypot(ev.clientX-st.x,ev.clientY-st.y)<6) return; st.mv=99; try{svg.setPointerCapture(ev.pointerId);}catch(e){} VW.x+=n[0]-o[0]; VW.y+=n[1]-o[1]; ptr[ev.pointerId]=n; svg.classList.add('exdrag'); live(); });
    function up(ev){ if(!ptr[ev.pointerId]) return; delete ptr[ev.pointerId]; svg.classList.remove('exdrag'); if(st&&st.mv===0&&st.n===1&&Date.now()-st.t<600&&ev.type==='pointerup') hit(ev); if(!Object.keys(ptr).length) st=null; else if(st) st.mv=99; }
    svg.addEventListener('pointerup',up); svg.addEventListener('pointercancel',up);
    svg.addEventListener('wheel',function(ev){ ev.preventDefault(); var p=vb(ev); zoomAt(p[0],p[1],Math.exp(-ev.deltaY*0.0016*(ev.deltaMode?30:1))); },{passive:false});
    svg.addEventListener('dblclick',function(ev){ var p=vb(ev); zoomAt(p[0],p[1],2); });
      app.querySelectorAll('.exzc button').forEach(function(bt){ bt.onclick=function(){ var a=bt.getAttribute('data-z'); if(a==='r'){ VW={z:1,x:0,y:0}; draw(); } else zoomAt(500,350,a==='+'?1.6:1/1.6); }; });
  })();
  function eqRow(e){ var a=e.id&&BY[e.id];
    var inner='<div class="th">'+(a?X.thumb(a):'<div class="nofoto">'+L('Sin ficha en M.A.T','No M.A.T profile')+'</div>')+'</div><div class="m"><div class="nm">'+esc(EN?e.en:e.es)+'</div><div class="ds">'+(a?esc(a.n)+' · ':'')+L('Fuente','Source')+': '+esc(DATA.src[e.s]?DATA.src[e.s][0].split(' · ')[0]:'')+' ('+esc(e.f||'')+')'+(e.c?'':' · <span class="exnc">'+L('no sumado al total','not in totals')+'</span>')+'</div></div><div class="rt">'+(e.qt?esc(EN?e.qt.replace('hasta','up to').replace('más de','over').replace('cerca de','about'):e.qt):nf(e.q))+'</div>';
    return a?'<a class="row exeqr" href="#/a/'+a.id+'">'+inner+'</a>':'<div class="row exeqr onunolink">'+inner+'</div>'; }
  function showCard(k,scroll){ var d=DEP.filter(function(x){return x.k===k;})[0]; if(!d){card.innerHTML='';return;}
    var fw=FW[d.fw], c='<article class="excard" aria-live="polite"><div class="exch">'+(d.p?X.flag(d.p,'flag'):'<span class="exsea">⚓</span>')+'<div><div class="exk" style="color:'+fw[2]+'">'+esc(EN?d.fwne:d.fwn)+'</div><h3>'+esc(EN?d.mise:d.mis)+'</h3><div class="ds">'+esc((d.p?pn(d.p)+' · ':'')+(EN?d.ple:d.pl))+' · '+L('desde ','since ')+esc(d.ini)+(d.est==='susp'?' · <b class="exsusp">'+L('en suspenso','on hold')+'</b>':'')+'</div></div><button class="exx" aria-label="'+L('Cerrar','Close')+'">×</button></div>';
    c+='<div class="extro"><b>'+(d.q!=null?esc(EN?(d.qt||'').replace('más de','over').replace('hasta','up to').replace(' observadores',' observers'):d.qt||nf(d.q)):'—')+'</b><span>'+L('militares','troops')+(d.q!=null?' · '+esc(EN?d.qfe:d.qf):' · '+L('cifra no publicada','figure not published'))+'</span></div>';
    c+='<div class="kicker">'+L('Material desplegado','Equipment deployed')+'</div>'+(d.eq.length?'<div class="list">'+d.eq.map(eqRow).join('')+'</div>':'<p class="sub" style="margin:6px 0">— '+L('(la fuente no publica el material)','(the source does not publish the equipment)')+'</p>');
    c+='<p class="exn">'+esc(EN?d.ne:d.n)+'</p>'+(d.onu?'<p class="exn"><a class="tag" href="#/onu">'+L('Material de UNIFIL en la sección ONU ›','UNIFIL equipment in the UN section ›')+'</a></p>':'');
    c+='<p class="exsrc">'+L('Fuente','Source')+': '+d.src.map(sl).join(' · ')+'</p><p class="exsrc">'+L('Datos a ','Data as of ')+esc(d.d)+'</p></article>';
    card.innerHTML=c; card.querySelector('.exx').onclick=function(){ ST.sel=''; card.innerHTML=''; draw(); };
    if(scroll){ var r=card.getBoundingClientRect(); if(r.top>window.innerHeight-120||r.top<0) window.scrollTo({top:window.scrollY+r.top-70,behavior:'smooth'}); } }
  function inReg(d,r){ var b=REG[r].b; return d.ll[1]>=b[0]&&d.ll[1]<=b[1]&&d.ll[0]>=b[2]&&d.ll[0]<=b[3]; }
  function pick(k,scroll,fromList){ ST.sel=k; CT=''; var d=DEP.filter(function(x){return x.k===k;})[0]; if(fromList&&d&&!inReg(d,ST.r)){ ST.r=['europa','med','africa','todo'].filter(function(r){return inReg(d,r);})[0]||'todo'; syncChips(); VW={z:1,x:0,y:0}; }
    draw(); showCard(k,scroll); try{history.replaceState(null,'','#/exterior?d='+k);}catch(e){} }
  function syncChips(){ app.querySelectorAll('.exreg .chip').forEach(function(b){b.setAttribute('aria-pressed',String(b.getAttribute('data-r')===ST.r));}); app.querySelectorAll('.exfw .chip').forEach(function(b){b.setAttribute('aria-pressed',String(b.getAttribute('data-f')===ST.f));}); }
  function drawList(){ var L2=DEP.filter(vis).slice().sort(function(a,b){return (b.q==null?-1:b.q)-(a.q==null?-1:a.q);});
    list.innerHTML=L2.map(function(d){ var fw=FW[d.fw]; return '<button class="row exrow" data-k="'+d.k+'">'+(d.p?X.flag(d.p,'flag'):'<span class="exsea">⚓</span>')+'<div class="m"><div class="nm">'+esc(EN?d.mise:d.mis)+'</div><div class="ds"><i class="exdot" style="background:'+fw[2]+'"></i>'+esc(EN?fw[1]:fw[0])+' · '+esc((d.p?pn(d.p)+' · ':'')+(EN?d.ple:d.pl).split(' (')[0])+(d.eq.length?' · '+d.eq.length+' '+L(d.eq.length>1?'medios':'medio',d.eq.length>1?'items':'item'):'')+'</div></div><div class="rt">'+(d.q!=null?nf(d.q):'—')+'</div></button>'; }).join(''); }
  svg.addEventListener('keydown',function(ev){ if(ev.key!=='Enter'&&ev.key!==' ') return; var g=ev.target.closest&&ev.target.closest('.expin'); if(g){ev.preventDefault(); pick(g.getAttribute('data-k'),true,false);} });
  card.addEventListener('click',function(ev){ var b=ev.target.closest('.exrow'); if(b) pick(b.getAttribute('data-k'),true,false); });
  list.addEventListener('click',function(ev){ var b=ev.target.closest('.exrow'); if(b){ pick(b.getAttribute('data-k'),false,true); window.scrollTo({top:Math.max(0,window.scrollY+svg.getBoundingClientRect().top-70),behavior:'smooth'}); } });
  app.querySelectorAll('.exreg .chip').forEach(function(b){ b.onclick=function(){ ST.r=b.getAttribute('data-r'); VW={z:1,x:0,y:0}; syncChips(); draw(); }; });
  app.querySelectorAll('.exfw .chip').forEach(function(b){ b.onclick=function(){ ST.f=b.getAttribute('data-f'); syncChips(); draw(); drawList(); }; });
  draw(); drawList(); if(ST.sel) showCard(ST.sel,false);
};
})();
