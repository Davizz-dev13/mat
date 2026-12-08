(function(){
"use strict";
// ======================= M.A.T · Fabricantes (#/fabricantes) =======================
// Datos: fabricantes.json.gz (generado a partir de los campos «fabricante»/«constructores» de las fichas; cada fila enlaza a su ficha).
var DATA=null, DP=null;
function load(){ if(DP) return DP; DP=window.MAT_GET('fabricantes.json.gz').then(function(d){DATA=d;return d;}); return DP; }
var CATO=['aviones','helicopteros','blindados','tanques','armamento','buques','submarinos','logistica'];
var CATN={aviones:['Aviones','Aircraft'],helicopteros:['Helicópteros','Helicopters'],blindados:['Blindados','Armoured vehicles'],tanques:['Carros de combate','Tanks'],armamento:['Armamento','Armament'],buques:['Buques','Ships'],submarinos:['Submarinos','Submarines'],logistica:['Logística','Logistics']};
var HDR={"lockheed-martin": {"src": "https://thumb.wikimedia.org/wikipedia/commons/thumb/3/38/Lockheed_Martin_headquarters.jpg/1280px-Lockheed_Martin_headquarters.jpg", "page": "https://commons.wikimedia.org/wiki/File:Lockheed_Martin_headquarters.jpg", "lic": "CC BY-SA 3.0", "art": "Coolcaesar at en.wikipedia"}, "navantia": {"src": "https://thumb.wikimedia.org/wikipedia/commons/thumb/3/3c/Estaleiro_Navantia_Fene.JPG/1280px-Estaleiro_Navantia_Fene.JPG", "page": "https://commons.wikimedia.org/wiki/File:Estaleiro_Navantia_Fene.JPG", "lic": "CC BY-SA 3.0", "art": "PepedoCouto"}, "airbus": {"src": "https://thumb.wikimedia.org/wikipedia/commons/thumb/9/91/Toulouse_Si%C3%A8ge_Airbus.jpg/1280px-Toulouse_Si%C3%A8ge_Airbus.jpg", "page": "https://commons.wikimedia.org/wiki/File:Toulouse_Si%C3%A8ge_Airbus.jpg", "lic": "CC0", "art": "Nemausensis Asinus"}, "boeing": {"src": "https://thumb.wikimedia.org/wikipedia/commons/thumb/b/b1/Boeing_Everett_Plant.jpg/1280px-Boeing_Everett_Plant.jpg", "page": "https://commons.wikimedia.org/wiki/File:Boeing_Everett_Plant.jpg", "lic": "CC BY 2.0", "art": "Maurice King"}, "general-dynamics": {"src": "https://thumb.wikimedia.org/wikipedia/commons/thumb/0/06/General_Dynamics_Electric_Boat%2C_Groton%2C_CT.png/1280px-General_Dynamics_Electric_Boat%2C_Groton%2C_CT.png", "page": "https://commons.wikimedia.org/wiki/File:General_Dynamics_Electric_Boat,_Groton,_CT.png", "lic": "CC BY-SA 4.0", "art": "BDMillan"}, "rheinmetall": {"src": "https://thumb.wikimedia.org/wikipedia/commons/thumb/a/a7/Unterl%C3%BC%C3%9F_-_Rheinmetall_Defence.jpg/1280px-Unterl%C3%BC%C3%9F_-_Rheinmetall_Defence.jpg", "page": "https://commons.wikimedia.org/wiki/File:Unterl%C3%BC%C3%9F_-_Rheinmetall_Defence.jpg", "lic": "CC BY-SA 3.0", "art": "Oxfordian Kissuth"}, "indra": {"src": "https://thumb.wikimedia.org/wikipedia/commons/thumb/a/aa/F%C3%81BRICA_INDRA_San_Fernando_de_Henares.jpg/1280px-F%C3%81BRICA_INDRA_San_Fernando_de_Henares.jpg", "page": "https://commons.wikimedia.org/wiki/File:F%C3%81BRICA_INDRA_San_Fernando_de_Henares.jpg", "lic": "CC BY-SA 4.0", "art": "Luisangelzas"}, "northrop-grumman": {"src": "https://thumb.wikimedia.org/wikipedia/commons/thumb/3/32/Northrop_Grumman_office_in_Rolling_Meadows%2C_Illinois.jpg/1280px-Northrop_Grumman_office_in_Rolling_Meadows%2C_Illinois.jpg", "page": "https://commons.wikimedia.org/wiki/File:Northrop_Grumman_office_in_Rolling_Meadows,_Illinois.jpg", "lic": "CC0", "art": "Mysterymanblue"}, "bae-systems": {"src": "https://upload.wikimedia.org/wikipedia/commons/e/e1/BAE_Systems_Scotstoun_-_geograph.org.uk_-_671061.jpg", "page": "https://commons.wikimedia.org/wiki/File:BAE_Systems_Scotstoun_-_geograph.org.uk_-_671061.jpg", "lic": "CC BY-SA 2.0", "art": "Thomas Nugent"}, "dassault": {"src": "https://thumb.wikimedia.org/wikipedia/commons/thumb/b/bb/Si%C3%A8ge_social_de_Dassault_Aviation.jpg/1280px-Si%C3%A8ge_social_de_Dassault_Aviation.jpg", "page": "https://commons.wikimedia.org/wiki/File:Si%C3%A8ge_social_de_Dassault_Aviation.jpg", "lic": "CC0", "art": "McSyl"}, "kmw-nexter": {"src": "https://thumb.wikimedia.org/wikipedia/commons/thumb/c/cb/KNDS_%28M%C3%BCnchen-Allach%29_01.jpg/1280px-KNDS_%28M%C3%BCnchen-Allach%29_01.jpg", "page": "https://commons.wikimedia.org/wiki/File:KNDS_(M%C3%BCnchen-Allach)_01.jpg", "lic": "CC BY-SA 4.0", "art": "Wikitarisch"}};
window.MAT_FABRICANTES=function(app,X){
  var EN=window.MAT_LANG==='en', BY=X.BY, esc=X.esc;
  function L(es,en){return EN?en:es;}
  if(!DATA){ app.innerHTML='<p class="sub" style="padding:24px 0">'+L('Cargando fabricantes…','Loading manufacturers…')+'</p>'; load().then(function(){window.MAT_FABRICANTES(app,X);}).catch(function(){app.innerHTML='<p class="sub" style="padding:24px 0">'+L('No se pudieron cargar los fabricantes.','Could not load the manufacturers.')+'</p>';}); return; }
  var id=(X.p&&X.p[1])||'', F=null, i;
  for(i=0;i<DATA.fab.length;i++){ if(DATA.fab[i].k===id){ F=DATA.fab[i]; break; } }
  var h;
  function tname(c,t){ var T=X.TIPOS||[], j; for(j=0;j<T.length;j++){ if(T[j].c===c&&T[j].id===t) return (EN&&window.MAT_T)?window.MAT_T(T[j].n):T[j].n; } return CATN[c][EN?1:0]; }
  if(!F){
    h=X.crumbs([[L('Inicio','Home'),'#/'],[L('Fabricantes','Manufacturers')]])+'<div data-noi18n><h1>'+L('Fabricantes','Manufacturers')+'</h1><p class="sub">'+L('Qué ha fabricado cada empresa, en orden cronológico y por tipo, con enlace a cada ficha de M.A.T.','What each company has built, in chronological order and by type, linked to each M.A.T profile.')+'</p><div class="list">'+
    DATA.fab.map(function(f){ var n=f.i.filter(function(x){return BY[x[0]];}).length; return '<a class="row" href="#/fabricantes/'+f.k+'"><div class="m"><div class="nm">'+esc(f.n)+'</div><div class="ds">'+n+' '+(n===1?L('ficha','profile'):L('fichas','profiles'))+'</div></div><div class="ch">›</div></a>'; }).join('')+'</div></div>';
    return X.set(h);
  }
  var im=HDR[F.k]; var by={};
  F.i.forEach(function(x){ if(!BY[x[0]]) return; var key=x[1]+'|'+(x[2]||''); (by[key]=by[key]||[]).push(x); });
  var keys=Object.keys(by).sort(function(a,b){ var ca=a.split('|')[0], cb=b.split('|')[0]; return (CATO.indexOf(ca)-CATO.indexOf(cb))||(a<b?-1:1); });
  h=X.crumbs([[L('Inicio','Home'),'#/'],[L('Fabricantes','Manufacturers'),'#/fabricantes'],[F.n]]);
  h+='<div data-noi18n class="fabpg">';
  if(im) h+='<figure class="fabhd"><img src="'+esc(im.src)+'" alt="'+esc(F.n)+'" decoding="async"><figcaption>'+esc(im.art||'')+' · '+esc(im.lic)+' · <a href="'+esc(im.page)+'" target="_blank" rel="noopener">Wikimedia Commons</a></figcaption></figure>';
  h+='<h1>'+esc(F.n)+'</h1>';
  var de=EN?F.den:F.de; if(de) h+='<p class="sub">'+esc(de)+'</p>';
  h+='<p class="sub">'+L('Cronología de lo que ha fabricado, por secciones. Cada fila abre su ficha. Fuente de los datos: campo fabricante de cada ficha (y, aparte, sus menciones en otros campos);','Chronology of what it has built, by section. Each row opens its profile. Data source: the manufacturer field of each profile (and, separately, its mentions in other fields);')+' <a href="https://en.wikipedia.org/wiki/'+F.w+'" target="_blank" rel="noopener">Wikipedia: '+esc(F.n)+'</a>.</p>';
  h+='<div class="chips" role="group">'+keys.map(function(k,n){ var p=k.split('|'); return '<a class="chip" href="#fab-'+n+'" onclick="var e=document.getElementById(\'fab-'+n+'\');if(e){e.scrollIntoView({behavior:\'smooth\'});}return false;">'+esc(tname(p[0],p[1]))+' · '+by[k].length+'</a>'; }).join('')+'</div>';
  keys.forEach(function(k,n){ var p=k.split('|');
    h+='<h2 id="fab-'+n+'">'+esc(tname(p[0],p[1]))+'</h2><div class="list">'+by[k].map(function(x){ var a=BY[x[0]]; return '<a class="row" href="#/a/'+a.id+'"><div class="th">'+X.thumb(a)+'</div><div class="m"><div class="nm">'+esc(a.n)+'</div><div class="ds">'+(x[3]?x[3]:'—')+' · '+esc(CATN[x[1]][EN?1:0])+'</div></div><div class="ch">›</div></a>'; }).join('')+'</div>';
  });
  var P2=(F.p2||[]).filter(function(x){ return BY[x[0]]; });
  if(P2.length){
    h+='<h2 id="fab-p2">'+L('Sistemas y participación','Systems and involvement')+' · '+P2.length+'</h2>';
    h+='<p class="sub">'+L('Fichas donde la propia ficha menciona a la empresa fuera del campo fabricante (sensores, guerra electrónica, armamento, consorcios, modernizaciones). No implica que fabricara el vehículo, buque o avión completo. Debajo de cada fila, el texto citado de la ficha.','Profiles where the profile itself names the company outside the manufacturer field (sensors, electronic warfare, weapons, consortia, upgrades). It does not mean the company built the whole vehicle, ship or aircraft. Under each row, the text quoted from the profile.')+'</p>';
    h+='<div class="list">'+P2.map(function(x){ var a=BY[x[0]]; return '<a class="row" href="#/a/'+a.id+'"><div class="th">'+X.thumb(a)+'</div><div class="m"><div class="nm">'+esc(a.n)+'</div><div class="ds">'+(x[3]?x[3]:'—')+' · '+esc(CATN[x[1]][EN?1:0])+'</div><div class="ds" style="font-style:italic;opacity:.85;white-space:normal">«'+esc(EN?x[5]:x[4])+'»</div></div><div class="ch">›</div></a>'; }).join('')+'</div>';
  }
  h+='</div>';
  X.set(h);
};
})();
