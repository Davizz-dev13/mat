(function(){
"use strict";
// ============ M.A.T · Policía Nacional y Guardia Civil (#/fyse) ============
// Sección propia e INDEPENDIENTE de las Fuerzas Armadas: sus datos (fyse.json.gz) no se
// mezclan con data.json.gz, inventario, totales por país, #/fuerzas, comparador ni Duelo.
var DATA=null, DP=null, BYID={};
function load(){ if(DP) return DP; DP=window.MAT_GET('fyse.json.gz').then(function(d){DATA=d; d.items.forEach(function(x){BYID[x.id]=x;}); return d;}); return DP; }
function css(){ if(document.getElementById('fyse-css')) return; var s=document.createElement('style'); s.id='fyse-css';
 s.textContent='.fyhd{display:flex;align-items:center;gap:12px}.fyhd img{width:40px;height:27px;border-radius:3px;flex:0 0 40px}'+
 '.fytabs{margin:12px 0 4px}.fytabs .chip{font-size:14px;padding:9px 14px}.fysub{margin:6px 0 10px}'+
 '.fyrow .th{background:#0d0f10}.fyrow .th img{object-fit:cover}.fyrow .th img.fysvg{object-fit:contain;padding:6px;background:#15181a}'+
 '.fyst{font-weight:600}.fyst.act{color:#8fbf7a}.fyst.his{color:#d6b25e}.fyst.prev{color:#7aa7d6}'+
 '.fytl{list-style:none;margin:6px 0 14px;padding:0;border-left:2px solid var(--line)}.fytl li{position:relative;padding:6px 0 10px 16px;font-size:14px;line-height:1.45}'+
 '.fytl li:before{content:"";position:absolute;left:-6px;top:11px;width:10px;height:10px;border-radius:50%;background:#d6b25e}.fytl b{display:block;color:#d6b25e;font-size:13px;letter-spacing:.02em}'+
 '.fynote{border:1px solid var(--line);border-radius:var(--r);padding:10px 12px;font-size:12.5px;line-height:1.45;color:var(--mu);background:var(--s1);margin:10px 0}'+
 '.fysrc{font-size:13px;line-height:1.5}.fysrc a{word-break:break-word}.fyhero img.fysvg{object-fit:contain;max-height:40vh;padding:24px;background:#111}'+
 '.fyhr{position:relative;border-radius:var(--r);overflow:hidden;margin:14px 0 10px;min-height:250px;background:#0d0f10;display:flex;align-items:flex-end}'+'.fyhr>img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;filter:brightness(.7) saturate(.85);transition:filter .3s}.fyhr:hover>img{filter:none}'+'.fyhr:after{content:"";position:absolute;inset:0;background:linear-gradient(0deg,rgba(8,10,10,.92) 0%,rgba(8,10,10,.25) 65%,rgba(8,10,10,0) 100%);pointer-events:none}'+'.fyhr .fyhi{position:relative;z-index:1;padding:18px 16px;pointer-events:none}.fyhr .fyk{font-size:12px;letter-spacing:.14em;text-transform:uppercase;color:#c8f03c;font-weight:700}'+'.fyhr h2.fyhn{margin:2px 0 4px;font-size:34px;line-height:1.05;text-transform:uppercase;letter-spacing:.01em}.fyhr .fyhs{font-size:14px;color:#d8dcd8;line-height:1.4;max-width:560px}'+'.fyhc{font-size:11.5px;color:var(--mu);margin:0 0 12px}.fyhc a{color:inherit}'+'.fystats{display:grid;grid-template-columns:repeat(2,1fr);gap:8px;margin:0 0 12px}@media(min-width:700px){.fystats{grid-template-columns:repeat(4,1fr)}}'+'.fystat{border:1px solid var(--line);border-radius:var(--r);background:var(--s1);padding:11px 12px}.fystat b{display:block;font-size:24px;line-height:1.1;color:#c8f03c;font-weight:700}.fystat span{display:block;font-size:12px;color:var(--mu);margin-top:3px;line-height:1.3}'+'.fygrid{display:grid;grid-template-columns:repeat(2,1fr);gap:10px;margin:8px 0 14px}@media(min-width:700px){.fygrid{grid-template-columns:repeat(3,1fr)}}@media(min-width:1000px){.fygrid{grid-template-columns:repeat(4,1fr)}}'+'.fycard{display:block;border:1px solid var(--line);border-radius:var(--r);background:var(--s1);overflow:hidden;color:inherit;text-decoration:none}.fycard .fci{aspect-ratio:16/10;background:#0d0f10;overflow:hidden}'+'.fycard .fci img{width:100%;height:100%;object-fit:cover;display:block;filter:brightness(.7) saturate(.8);transition:filter .25s}.fycard:hover .fci img{filter:none}.fycard .fci img.fysvg{object-fit:contain;padding:14px;background:#15181a;filter:none}'+'.fycard .fcb{padding:8px 10px 10px}.fycard .fcn{font-size:14px;font-weight:600;line-height:1.25}.fycard .fcd{font-size:12px;color:var(--mu);margin-top:3px;line-height:1.35}'+'.fycmp{width:100%;border-collapse:collapse;font-size:13.5px;margin:6px 0 4px}.fycmp th,.fycmp td{border-bottom:1px solid var(--line);padding:8px 8px;text-align:left;vertical-align:top;line-height:1.35}.fycmp th{color:var(--mu);font-weight:600;font-size:12px;width:24%}.fycmp thead th{color:#c8f03c;font-size:13px;text-transform:uppercase;letter-spacing:.04em}'+'.fycap{color:var(--mu)}.fycnt{color:var(--dim);font-weight:400}';
 document.head.appendChild(s); }
var GU={seg:['Seguridad ciudadana y orden público','Public safety & public order'],esp:['Intervención y operaciones especiales','Intervention & special operations'],inv:['Investigación e información','Investigation & intelligence'],apo:['Medios aéreos y marítimos','Air & maritime assets'],org:['Comisarías generales, enlaces y formación','Headquarters, liaison & training']};
var GV={heli:['Helicópteros','Helicopters'],avion:['Aviones','Aircraft'],barco:['Embarcaciones','Boats & patrol ships'],tierra:['Vehículos terrestres','Land vehicles'],moto:['Motocicletas','Motorcycles']};
var BN={pn:['Policía Nacional','National Police'],gc:['Guardia Civil','Civil Guard']};
var ST={act:['En servicio','In service'],his:['Histórico','Historical'],prev:['Previsto','Planned']};
var KN={hist:['Cuerpo / etapa histórica','Historical corps / era'],unit:['Unidad','Unit'],veh:['Vehículo / medio','Vehicle / asset']};
var FX={
 pn:{u:'https://es.wikipedia.org/wiki/Cuerpo_Nacional_de_Polic%C3%ADa',hero:'pv-cupra',
  nat:['Instituto armado de naturaleza civil','Armed institute of civil nature'],dep:['Ministerio del Interior','Ministry of the Interior'],
  fund:['13 de marzo de 1986','13 March 1986'],ef:['76 700 (2025)','76,700 (2025)'],pr:['3960 M€ (2026)','€3.96 bn (2026)'],
  lema:null,fest:['Ángeles Custodios (2 de octubre)','Guardian Angels (2 October)'],col:['Azul','Blue'],
  sub:['Policía civil de ámbito nacional: seguridad ciudadana en las capitales y grandes ciudades, investigación, extranjería y fronteras.','Civilian national police: public safety in the capitals and large cities, investigation, immigration and borders.']},
 gc:{u:'https://es.wikipedia.org/wiki/Guardia_Civil',hero:'gc-saer',
  nat:['Instituto armado de naturaleza militar (gendarmería)','Armed institute of military nature (gendarmerie)'],dep:['Ministerio del Interior y Ministerio de Defensa','Ministry of the Interior and Ministry of Defence'],
  fund:['28 de marzo de 1844','28 March 1844'],ef:['92 549 (2025)','92,549 (2025)'],pr:['3672 M€ (2026)','€3.672 bn (2026)'],
  lema:['«El honor es mi divisa»','"Honour is my badge"'],fest:['Virgen del Pilar','Our Lady of the Pillar'],col:['Verde','Green'],
  sub:['Instituto armado de naturaleza militar con despliegue en todo el territorio: casas cuartel, tráfico, medio rural, costas y fronteras.','Military-nature armed institute deployed across the whole territory: barracks-homes, traffic, rural areas, coasts and borders.']}};
window.MAT_FYSE_IDS=function(){return DATA?Object.keys(BYID):[];};
window.MAT_FYSE=function(app,X){
  css();
  var EN=window.MAT_LANG==='en', esc=X.esc;
  function L(es,en){return EN?en:es;} function T(p){return EN?p[1]:p[0];}
  if(!DATA){app.innerHTML='<p class="sub" style="padding:24px 0">'+L('Cargando Policía Nacional y Guardia Civil…','Loading National Police & Civil Guard…')+'</p>'; load().then(function(){window.MAT_FYSE(app,X);}).catch(function(){app.innerHTML='<p class="sub" style="padding:24px 0">'+L('No se pudieron cargar los datos. Comprueba la conexión.','Could not load the data. Check your connection.')+'</p>';}); return;}
  var TITLE=L('Policía Nacional y Guardia Civil','National Police & Civil Guard');
  var path=(location.hash.split('?')[0]||'').replace(/^#\/?/,'').split('/'), id=path[1]?decodeURIComponent(path[1]):'';
  function isSvg(u){return /\.svg/i.test(u||'');}
  function thumb(x){ return x.img?'<img'+(isSvg(x.img.src)?' class="fysvg"':'')+' src="'+esc(x.img.th)+'" data-fb="'+esc(x.img.src)+'" alt="" loading="lazy" decoding="async">':window.MAT_PH(x,(x.k==='veh'?({heli:'heli',barco:'ship',avion:'plane',moto:'moto'}[x.g]||'truck'):'emb')); }
  function stl(x){ return '<span class="fyst '+x.st+'">'+T(ST[x.st]||ST.act)+'</span>'; }
  function YY(x){ return EN&&x.yen?x.yen:x.y; }
  function row(x){ var ds=(x.sig&&x.sig!==x.n?'<b>'+esc(x.sig)+'</b> · ':'')+(x.y&&x.y!=='—'?esc(EN&&x.yen?x.yen:EN?x.y.replace(/hoy/g,'today').replace(/previsto/,'planned').replace(/años (\d0)–(\d0)/,'$1s–$2s'):x.y)+' · ':'')+stl(x)+(x.fs?' · <span class="fycap">'+L('Fuente','Source')+': '+esc(EN&&x.fsen?x.fsen:x.fs)+'</span>':'');
    return '<a class="row fyrow" href="#/fyse/'+encodeURIComponent(x.id)+'"><div class="th">'+thumb(x)+'</div><div class="m"><div class="nm">'+esc(EN&&x.nen?x.nen:x.n)+'</div><div class="ds">'+ds+'</div></div><div class="ch">›</div></a>'; }
  function card(x){ var ds=(x.sig&&x.sig!==x.n?esc(x.sig)+' · ':'')+(x.y&&x.y!=='—'?esc(EN&&x.yen?x.yen:EN?x.y.replace(/hoy/g,'today').replace(/previsto/,'planned').replace(/años (\d0)–(\d0)/,'$1s–$2s'):x.y)+' · ':'')+stl(x);
    return '<a class="fycard" href="#/fyse/'+encodeURIComponent(x.id)+'"><div class="fci">'+thumb(x)+'</div><div class="fcb"><div class="fcn">'+esc(EN&&x.nen?x.nen:x.n)+'</div><div class="fcd">'+ds+'</div></div></a>'; }
  function src(L2){ return L2.map(function(i){var s=DATA.src[i]; return s?'<li><a href="'+esc(s[1])+'" target="_blank" rel="noopener">'+(s[3]?esc(s[3])+': '+esc(s[0])+' ('+esc(s[4]||'')+')':'Wikipedia'+(s[2]==='en'?' (en)':' (es)')+': '+esc(s[0]))+'</a></li>':'';}).join(''); }
  // ---------------- ficha ----------------
  if(id){ var x=BYID[id]; if(!x){ X.set(X.crumbs([[L('Inicio','Home'),'#/'],[TITLE,'#/fyse']])+'<p class="empty">—</p>',TITLE); return; }
    var bt=x.k==='hist'?'his':x.k==='unit'?'uni':'veh';
    var h=X.crumbs([[L('Inicio','Home'),'#/'],[TITLE,'#/fyse'],[T(BN[x.b]),'#/fyse?t='+x.b+'&s='+bt],[x.sig||x.n]]);
    h+='<div data-noi18n class="dwrap"><div>';
    if(x.img) h+='<figure class="dhero fyhero" style="margin-bottom:0"><img'+(isSvg(x.img.src)?' class="fysvg"':'')+' src="'+esc(x.img.src)+'" alt="'+esc(x.n)+'"></figure><div class="credit"><span class="fycap">'+esc(EN?x.img.cen:x.img.ces)+'</span> · '+L('Foto','Photo')+': <a href="'+esc(x.img.credit)+'" target="_blank" rel="noopener">Wikimedia Commons'+(x.img.lic?' ('+esc(x.img.lic)+')':'')+' — '+L('autor y licencia','author and licence')+'</a></div>';
    else h+=window.MAT_PHBIG(x,(x.k==='veh'?({heli:'heli',barco:'ship',avion:'plane',moto:'moto'}[x.g]||'truck'):'emb'))+(window.MAT_VERFOTOS?window.MAT_VERFOTOS(x,'',(BN[x.b]?BN[x.b][0]:'')):'');
    h+='</div><div><div class="kicker">'+T(BN[x.b])+' · '+T(x.k==='unit'?(GU[x.g]||KN.unit):x.k==='veh'?(GV[x.g]||KN.veh):KN.hist)+'</div><h1>'+esc(EN&&x.nen?x.nen:x.n)+'</h1>';
    h+='<div class="tags"><span class="tag on"><img class="flag" src="flags/es.png" alt="">'+T(BN[x.b])+'</span>'+(x.sig?'<span class="tag">'+esc(x.sig)+'</span>':'')+'<span class="tag">'+T(ST[x.st]||ST.act)+'</span></div>';
    h+='<p class="lead">'+esc(EN?x.en:x.es)+'</p></div></div>';
    var sp=function(k,v){return '<div class="sp"><span class="k">'+esc(k)+'</span><span class="v">'+(v==null||v===''?'—':esc(v))+'</span></div>';};
    h+='<div data-noi18n><h2>'+L('Ficha','Profile')+'</h2><div class="specs">'+sp(L('Cuerpo','Force'),T(BN[x.b]))+sp(L('Tipo','Type'),T(KN[x.k]))+sp(x.k==='veh'?L('Periodo de uso','Period of use'):L('Fechas','Dates'),EN&&x.yen?x.yen:EN?x.y.replace(/hoy/g,'today').replace(/previsto/,'planned').replace(/años (\d0)–(\d0)/,'$1s–$2s').replace('casi de baja','nearly retired').replace('retirado','retired'):x.y)+sp(L('Estado','Status'),T(ST[x.st]||ST.act))+
      x.f.map(function(f){return sp(EN?f[1]:f[0],EN?f[3]:f[2]);}).join('')+'</div>';
    h+='<h2>'+L('Fuentes','Sources')+'</h2><ul class="bul fysrc">'+src(x.s)+'</ul>';
    var PR=x.s.some(function(i){return DATA.src[i]&&DATA.src[i][3];});
    h+='<p class="note">'+(PR?L('Texto propio a partir de las fuentes enlazadas (organismos oficiales, fabricantes y prensa), con su fecha; cifras tal como figuran en ellas («No publicado» o «—» si no constan). ','Own wording based on the linked sources (official bodies, manufacturers and press), with their dates; figures as they appear there ("Not published" or "—" if not stated). '):L('Texto propio a partir de los artículos de Wikipedia enlazados; cifras tal como figuran en ellos («—» si no constan). ','Own wording based on the linked Wikipedia articles; figures as they appear there ("—" if not stated). '))+L('Esta sección no se suma a los datos de las Fuerzas Armadas.','This section is not added to the Armed Forces data.')+'</p>';
    h+='<div class="btns"><a class="btn pri" href="#/fyse?t='+x.b+'&s='+bt+'">'+L('Volver','Back')+'</a></div></div>';
    X.set(h,x.n); return; }
  // ---------------- portada de la sección ----------------
  var o=X.qs(), B=o.t==='gc'?'gc':'pn', S=o.s==='his'?'his':o.s==='veh'?'veh':'uni';
  var mine=DATA.items.filter(function(x){return x.b===B;});
  var nU=mine.filter(function(x){return x.k==='unit';}).length, nV=mine.filter(function(x){return x.k==='veh';}).length, nH=mine.filter(function(x){return x.k==='hist';}).length;
  var h=X.crumbs([[L('Inicio','Home'),'#/'],[TITLE]]);
  h+='<div data-noi18n><h1 class="fyhd"><img src="flags/es.png" alt=""><span>'+TITLE+'</span></h1>';
  
  var F=FX[B], HI=BYID[F.hero];
  h+='<div class="fyhr">'+(HI&&HI.img?'<img src="'+esc(HI.img.src)+'" alt="'+esc(EN&&HI.nen?HI.nen:HI.n)+'">':'')+'<div class="fyhi"><div class="fyk">'+L('Fuerzas y Cuerpos de Seguridad del Estado','State Security Forces and Corps')+'</div><h2 class="fyhn">'+T(BN[B])+'</h2><div class="fyhs">'+T(F.sub)+'</div></div></div>';
  if(HI&&HI.img) h+='<p class="fyhc">'+L('Foto','Photo')+': '+esc(EN&&HI.nen?HI.nen:HI.n)+' · <a href="'+esc(HI.img.credit)+'" target="_blank" rel="noopener">Wikimedia Commons'+(HI.img.lic?' ('+esc(HI.img.lic)+')':'')+'</a></p>';
  h+='<div class="fystats"><div class="fystat"><b>'+T(F.fund).replace(/^.* de /,'').replace(/^.* /,'')+'</b><span>'+L('Año de fundación','Year founded')+'</span></div><div class="fystat"><b>'+T(F.ef).replace(/ \(.*/,'')+'</b><span>'+L('Efectivos (2025)','Personnel (2025)')+'</span></div><div class="fystat"><b>'+T(F.pr).replace(/ \(.*/,'')+'</b><span>'+L('Presupuesto (2026)','Budget (2026)')+'</span></div><div class="fystat"><b>'+nU+' · '+nV+'</b><span>'+L('Unidades · vehículos y medios en esta sección','Units · vehicles and assets in this section')+'</span></div></div>';
  h+='<p class="fyhc">'+L('Fundación, efectivos y presupuesto: ','Founding, personnel and budget: ')+'<a href="'+F.u+'" target="_blank" rel="noopener">Wikipedia (es)</a>, '+L('consultada el 9 de diciembre de 2026.','accessed 9 December 2026.')+'</p>';
  h+='<p class="sub">'+esc(EN?DATA.intro.en:DATA.intro.es)+'</p>';
  h+='<div class="chips fytabs" role="tablist" aria-label="'+L('Cuerpo','Force')+'"><a class="chip" role="tab" href="#/fyse?t=pn&s='+S+'" aria-pressed="'+(B==='pn')+'">'+L('Policía Nacional','National Police')+'</a><a class="chip" role="tab" href="#/fyse?t=gc&s='+S+'" aria-pressed="'+(B==='gc')+'">'+L('Guardia Civil','Civil Guard')+'</a></div>';
  h+='<div class="chips fysub" role="group"><a class="chip" href="#/fyse?t='+B+'&s=uni" aria-pressed="'+(S==='uni')+'">'+L('Unidades','Units')+' <span class="fycnt">'+nU+'</span></a><a class="chip" href="#/fyse?t='+B+'&s=veh" aria-pressed="'+(S==='veh')+'">'+L('Vehículos y medios','Vehicles & assets')+' <span class="fycnt">'+nV+'</span></a><a class="chip" href="#/fyse?t='+B+'&s=his" aria-pressed="'+(S==='his')+'">'+L('Historia','History')+' <span class="fycnt">'+nH+'</span></a></div>';
  if(S==='his'){
    h+='<h2>'+L('Cronología','Timeline')+'</h2><ul class="fytl">'+DATA.hist[B].map(function(e){return '<li><b>'+esc(e[0])+'</b>'+esc(EN?e[2]:e[1])+'</li>';}).join('')+'</ul>';
    var hs=mine.filter(function(x){return x.k==='hist';});
    h+='<h2>'+L('Cuerpos y etapas','Corps and eras')+' <span class="cnt">'+hs.length+'</span></h2><div class="list">'+hs.map(row).join('')+'</div>';
  } else if(S==='uni'){
    ['esp','seg','inv','apo','org'].forEach(function(g){ var l=mine.filter(function(x){return x.k==='unit'&&x.g===g;}); if(!l.length) return;
      h+='<details class="fzcat" open><summary><span>'+T(GU[g])+'</span><span class="cnt">'+l.length+'</span></summary><div class="fygrid">'+l.map(card).join('')+'</div></details>'; });
  } else {
    ['heli','avion','barco','moto','tierra'].forEach(function(g){ var l=mine.filter(function(x){return x.k==='veh'&&x.g===g;}); if(!l.length) return;
      l.sort(function(a,b){var r={act:0,prev:1,his:2}; return (r[a.st]-r[b.st]);});
      h+='<details class="fzcat" open><summary><span>'+T(GV[g])+'</span><span class="cnt">'+l.length+'</span></summary><div class="fygrid">'+l.map(card).join('')+'</div></details>'; });
  }
    var CR=[[L('Naturaleza','Nature'),'nat'],[L('Depende de','Reports to'),'dep'],[L('Fundación','Founded'),'fund'],[L('Efectivos','Personnel'),'ef'],[L('Presupuesto','Budget'),'pr'],[L('Lema','Motto'),'lema'],[L('Festividad','Patron day'),'fest'],[L('Color del uniforme','Uniform colour'),'col']];
  h+='<details class="fzcat" open><summary><span>'+L('Comparativa','Side by side')+'</span></summary><table class="fycmp"><thead><tr><th></th><th>'+T(BN.pn)+'</th><th>'+T(BN.gc)+'</th></tr></thead><tbody>'+CR.map(function(r){var a=FX.pn[r[1]],b=FX.gc[r[1]];return '<tr><th>'+r[0]+'</th><td>'+(a?esc(T(a)):'—')+'</td><td>'+(b?esc(T(b)):'—')+'</td></tr>';}).join('')+'</tbody></table><p class="fyhc">'+L('Fuente: infobox y texto de Wikipedia (es): ','Source: Wikipedia (es) infobox and text: ')+'<a href="'+FX.pn.u+'" target="_blank" rel="noopener">Cuerpo Nacional de Policía</a> · <a href="'+FX.gc.u+'" target="_blank" rel="noopener">Guardia Civil</a>. '+L('«—» = sin dato en la fuente.','"—" = not stated in the source.')+'</p></details>';
  h+='<div class="fynote">'+esc(EN?DATA.note.en:DATA.note.es)+'</div>';
  h+='<p class="note">'+L('Datos y fotos de Wikipedia (es/en) y Wikimedia Commons, revisados el ','Data and photos from Wikipedia (es/en) and Wikimedia Commons, checked on ')+esc(DATA.fecha)+'. '+L('Motocicletas: fuentes oficiales, fabricantes y prensa, con la fecha en cada ficha.','Motorcycles: official sources, manufacturers and press, with the date on each entry.')+'</p></div>';
  X.set(h,TITLE);
};
})();
