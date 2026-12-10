(function(){
"use strict";
// M.A.T · Radar (#/radar). Aviones militares que emiten ADS-B ahora, su recorrido desde que
// encendieron el transpondedor y lo más destacado de los últimos días.
// Datos de aviones: adsb.lol (ODbL 1.0) y, si falla, adsb.fi. Los recoge un job de GitHub Actions (scripts/radar_snapshot.py) y los publica
// como JSON estáticos en la rama radar-data: sin servidor propio. MAT_RADAR_DATA permite apuntar a otra URL. Mapa: Leaflet + teselas © OpenStreetMap.
var DATA=(window.MAT_RADAR_DATA||'https://raw.githubusercontent.com/Davizz-dev13/mat/radar-data').replace(/\/+$/,'');
var TY={"C17":["transporte","boeing-c-17-globemaster-iii"],"C5M":["transporte","lockheed-c-5-galaxy"],"C5":["transporte","lockheed-c-5-galaxy"],"C30J":["transporte","lockheed-martin-c-130j-super-hercules"],"C130":["transporte","lockheed-c-130-hercules"],"A400":["transporte","airbus-a400m-atlas"],"C295":["transporte","airbus-c-295"],"C27J":["transporte","alenia-c-27j-spartan"],"KC2":["transporte","kawasaki-c-2"],"AN12":["transporte","antonov-an-12"],"AN26":["transporte","antonov-an-26"],"IL76":["transporte","ilyushin-il-76"],"Y20":["transporte","xian-y-20"],"E390":["transporte","embraer-c-390-millennium"],"C212":["transporte","casa-c-212-aviocar"],"CN35":["transporte","casa-iptn-cn-235"],"DHC6":["transporte","de-havilland-canada-dhc-6-twin-otter"],"V22":["transporte","bell-boeing-v-22-osprey"],"G222":["transporte",""],"K35R":["cisterna","boeing-kc-135-stratotanker"],"K35E":["cisterna","boeing-kc-135-stratotanker"],"KC46":["cisterna","boeing-kc-46-pegasus"],"A332":["cisterna","airbus-a330"],"A310":["cisterna","airbus-a310"],"KC10":["cisterna","mcdonnell-douglas-kc-10-extender"],"IL78":["cisterna","ilyushin-il-78"],"E3TF":["awacs","boeing-e-3-sentry"],"E3CF":["awacs","boeing-e-3-sentry"],"E737":["awacs","boeing-e-7-wedgetail"],"E7":["awacs","boeing-e-7-wedgetail"],"E2":["awacs","northrop-grumman-e-2-hawkeye"],"A50":["awacs","beriev-a-50"],"SB20":["awacs","saab-2000"],"E6":["isr","boeing-e-6-mercury"],"E8":["isr","northrop-grumman-e-8-joint-stars"],"R135":["isr","boeing-rc-135"],"E4":["isr","boeing-e-4"],"P8":["isr","boeing-p-8-poseidon"],"P3":["isr","lockheed-p-3-orion"],"P1":["isr","kawasaki-p-1"],"ATL2":["isr","breguet-atlantic"],"U2":["isr",""],"B350":["isr","beechcraft-super-king-air"],"Q4":["dron","northrop-grumman-rq-4-global-hawk"],"Q9":["dron","general-atomics-mq-9-reaper"],"MQ9":["dron","general-atomics-mq-9-reaper"],"Q1":["dron","general-atomics-mq-1-predator"],"MQ4":["dron","northrop-grumman-mq-4c-triton"],"HRON":["dron","iai-heron"],"DRON":["dron",""],"F16":["caza","general-dynamics-f-16-fighting-falcon"],"F15":["caza","mcdonnell-douglas-f-15-eagle"],"F15E":["caza","mcdonnell-douglas-f-15e-strike-eagle"],"F18":["caza","mcdonnell-douglas-f-a-18-hornet"],"F18S":["caza","boeing-f-a-18e-f-super-hornet"],"F18H":["caza","mcdonnell-douglas-f-a-18-hornet"],"F35":["caza","lockheed-martin-f-35-lightning-ii"],"F22":["caza","lockheed-martin-f-22-raptor"],"EUFI":["caza","eurofighter-typhoon"],"RFAL":["caza","dassault-rafale"],"GRIF":["caza","saab-jas-39-gripen"],"TOR":["caza","panavia-tornado"],"MIR2":["caza","dassault-mirage-2000"],"F5":["caza","northrop-f-5"],"F4":["caza","mcdonnell-douglas-f-4-phantom-ii"],"A10":["ataque","fairchild-republic-a-10-thunderbolt-ii"],"AV8B":["ataque","mcdonnell-douglas-av-8b-harrier-ii"],"G18":["caza","boeing-ea-18g-growler"],"EA18":["caza","boeing-ea-18g-growler"],"B52":["bombardero","boeing-b-52-stratofortress"],"B1":["bombardero","rockwell-b-1-lancer"],"B2":["bombardero",""],"TU95":["bombardero","tupolev-tu-95"],"T160":["bombardero","tupolev-tu-160"],"TU22":["bombardero","tupolev-tu-22m"],"HAWK":["entrenamiento","bae-systems-hawk"],"TEX2":["entrenamiento","beechcraft-t-6-texan-ii"],"T38":["entrenamiento","northrop-t-38-talon"],"T7":["entrenamiento","boeing-t-7-red-hawk"],"PC21":["entrenamiento","pilatus-pc-21"],"PC9":["entrenamiento","pilatus-pc-9"],"PC7":["entrenamiento","pilatus-pc-7"],"T34T":["entrenamiento","beechcraft-t-34-mentor"],"TUCA":["entrenamiento","embraer-emb-312-tucano"],"M346":["entrenamiento","leonardo-m-346"],"M339":["entrenamiento","aermacchi-mb-339"],"L39":["entrenamiento","aero-l-39-albatros"],"ALJ":["entrenamiento","dassault-dornier-alpha-jet"],"C101":["entrenamiento","casa-c-101-aviojet"],"G115":["entrenamiento","grob-g-115"],"G120":["entrenamiento","grob-g-120"],"G12T":["entrenamiento","grob-g-120tp"],"KT1":["entrenamiento","kai-kt-1-woongbi"],"MF17":["entrenamiento","pac-mfi-17-mushshak"],"Z42":["entrenamiento",""],"DA40":["entrenamiento",""],"C172":["entrenamiento",""],"P28A":["entrenamiento",""],"SR20":["entrenamiento",""],"TWR":["entrenamiento",""],"GLIM":["entrenamiento",""],"BE9L":["entrenamiento","beechcraft-king-air"],"H60":["helicoptero","sikorsky-uh-60-black-hawk"],"S70":["helicoptero","sikorsky-uh-60-black-hawk"],"H47":["helicoptero","boeing-ch-47-chinook"],"H53":["helicoptero","sikorsky-ch-53-sea-stallion"],"H53S":["helicoptero","sikorsky-ch-53e-super-stallion"],"H64":["helicoptero","boeing-ah-64-apache"],"UH1":["helicoptero","bell-uh-1-iroquois"],"UH1Y":["helicoptero","bell-uh-1y-venom"],"AH1":["helicoptero","bell-ah-1-cobra"],"H72":["helicoptero","eurocopter-uh-72-lakota"],"EC45":["helicoptero","eurocopter-ec145"],"EC35":["helicoptero","eurocopter-ec135"],"EC25":["helicoptero","eurocopter-ec725"],"AS32":["helicoptero","eurocopter-as332-super-puma"],"AS3B":["helicoptero","eurocopter-as532-cougar"],"AS65":["helicoptero","eurocopter-as565-panther"],"AS55":["helicoptero",""],"A139":["helicoptero","agustawestland-aw139"],"A169":["helicoptero","agustawestland-aw169"],"A119":["helicoptero",""],"A109":["helicoptero","agustawestland-aw109"],"A149":["helicoptero","agustawestland-aw149"],"EH10":["helicoptero","agustawestland-aw101"],"NH90":["helicoptero","nhindustries-nh90"],"TIGR":["helicoptero","eurocopter-tiger"],"LYNX":["helicoptero","westland-lynx"],"WILD":["helicoptero","agustawestland-aw159-wildcat"],"B212":["helicoptero","bell-212"],"B412":["helicoptero","bell-412"],"B407":["helicoptero",""],"B06":["helicoptero",""],"B429":["helicoptero","bell-429-globalranger"],"S76":["helicoptero",""],"S92":["helicoptero","sikorsky-s-92"],"MI8":["helicoptero","mil-mi-8"],"MI17":["helicoptero","mil-mi-17"],"MI24":["helicoptero","mil-mi-24"],"MI26":["helicoptero","mil-mi-26"],"KA52":["helicoptero","kamov-ka-50"],"GAZL":["helicoptero","aerospatiale-gazelle"],"ALO3":["helicoptero","aerospatiale-alouette-iii"],"PUMA":["helicoptero","aerospatiale-sa-330-puma"],"H160":["helicoptero","airbus-helicopters-h160"],"EC30":["helicoptero",""],"EC55":["helicoptero",""],"R44":["helicoptero",""],"GLEX":["vip","bombardier-global-express"],"GLF4":["vip","gulfstream-iv"],"GLF5":["vip","gulfstream-v"],"GLF6":["vip","gulfstream-g650-g700-g800"],"CL60":["vip","bombardier-challenger-600-series"],"LJ35":["vip","learjet-35"],"LJ45":["vip","learjet-45"],"F900":["vip","dassault-falcon-900"],"FA7X":["vip","dassault-falcon-7x"],"FA50":["vip","dassault-falcon-50"],"F2TH":["vip","dassault-falcon-2000"],"E35L":["vip","embraer-legacy-600"],"C560":["vip","cessna-citation-v"],"C56X":["vip","cessna-citation-excel"],"C550":["vip","cessna-citation-ii"],"A319":["vip","airbus-a319"],"A320":["vip","airbus-a320"],"A321":["vip","airbus-a321"],"A21N":["vip","airbus-a321neo"],"A342":["vip","airbus-a340"],"A343":["vip","airbus-a340"],"A359":["vip","airbus-a350"],"A333":["vip","airbus-a330"],"B737":["vip","boeing-737"],"B738":["vip","boeing-737"],"B752":["vip","boeing-757"],"B762":["vip","boeing-767"],"B763":["vip","boeing-767"],"B744":["vip","boeing-747"],"B748":["vip","boeing-747"],"B742":["vip","boeing-747"],"IL96":["vip","ilyushin-il-96"],"IL62":["vip","ilyushin-il-62"],"T154":["vip","tupolev-tu-154"],"A148":["transporte","antonov-an-148"],"SU95":["vip","yakovlev-sj-100"],"PC12":["transporte","pilatus-pc-12"],"BE20":["transporte","beechcraft-super-king-air"],"SW4":["transporte","fairchild-swearingen-metroliner"],"E145":["transporte","embraer-erj-family"],"E135":["vip","embraer-erj-family"],"AN124":["transporte","antonov-an-124-ruslan"],"A124":["transporte","antonov-an-124-ruslan"],"C2":["transporte",""],"GA6C":["vip",""],"LJ31":["vip",""],"LJ60":["vip",""],"FA8X":["vip",""],"C55B":["vip",""],"C25A":["vip",""],"C680":["vip",""],"C750":["vip",""],"E50P":["vip",""],"E550":["vip",""],"P180":["vip",""],"GL5T":["vip",""],"A20N":["vip",""],"B734":["vip",""],"B736":["vip",""],"B733":["vip",""],"B739":["vip",""],"B764":["vip",""],"B77L":["vip",""],"B77W":["vip",""],"T204":["vip",""],"E190":["vip",""],"E75S":["vip",""],"E120":["transporte",""],"D228":["transporte",""],"D328":["transporte",""],"C208":["transporte",""],"F406":["transporte",""],"L410":["transporte",""],"M28":["transporte",""],"DH8A":["transporte",""],"DH8B":["transporte",""],"DH8C":["transporte",""],"DH8D":["transporte",""],"AT43":["transporte",""],"AT45":["transporte",""],"AT72":["transporte",""],"AT76":["transporte",""],"F50":["transporte",""],"A748":["transporte",""],"B190":["transporte",""],"PC6T":["transporte",""],"TBM7":["transporte",""],"C82R":["entrenamiento",""],"SR22":["entrenamiento",""],"AN72":["transporte",""],"C160":["transporte",""],"H500":["helicoptero",""],"B505":["helicoptero",""],"AS50":["helicoptero",""],"EC20":["helicoptero",""],"A189":["helicoptero",""],"MI28":["helicoptero",""],"H1":["helicoptero",""],"S61":["helicoptero",""],"B47G":["helicoptero",""],"E121":["transporte","embraer-emb-121-xingu"],"PZ3T":["entrenamiento","pzl-130-orlik"],"DA42":["entrenamiento",""],"F260":["entrenamiento","siai-marchetti-sf-260"],"AJET":["entrenamiento","dassault-dornier-alpha-jet"],"AN32":["transporte","antonov-an-32"],"C182":["entrenamiento",""],"SURN":["helicoptero","kai-kuh-1-surion"],"A345":["vip","airbus-a340"],"SF34":["transporte","saab-340"],"EXPL":["helicoptero",""],"TBM9":["transporte",""],"CT4":["entrenamiento","pac-ct-4-airtrainer"],"BE30":["transporte","beechcraft-super-king-air"],"M345":["entrenamiento","aermacchi-m-345"],"C68A":["vip","cessna-citation-latitude"],"E110":["transporte","embraer-emb-110-bandeirante"],"FA10":["vip",""],"CL2T":["transporte","canadair-cl-415"],"R66":["helicoptero",""],"T206":["transporte",""],"F100":["vip",""],"C150":["entrenamiento",""],"AT8T":["isr",""],"CRJ7":["vip",""],"W3":["helicoptero","pzl-w-3-sok"],"H2":["helicoptero",""],"AT75":["transporte",""],"C135":["isr",""],"GL7T":["vip",""],"BE58":["transporte",""],"AN28":["transporte","antonov-an-28"],"PC24":["vip",""],"E314":["ataque","embraer-emb-314-super-tucano"],"SIRA":["otro",""],"S211":["entrenamiento",""]};
var DR=[["KC-46","cisterna","boeing-kc-46-pegasus"],["KC-767","cisterna","boeing-kc-767"],["E-767","awacs","boeing-e-767"],["MRTT|KC-30|Voyager|Ph[e\u00e9]nix","cisterna","airbus-a330-mrtt"],["A310.*MRTT|CC-150","cisterna","airbus-cc-150-polaris"],["KC-130","cisterna","lockheed-martin-kc-130"],["HC-130","transporte","lockheed-hc-130"],["MC-130","transporte","lockheed-mc-130"],["EC-130","isr","lockheed-ec-130h-compass-call"],["AC-130","ataque","lockheed-ac-130"],["LC-130","transporte","lockheed-lc-130"],["EA-37","isr","l3harris-ea-37b-compass-call"],["\\bC-40","vip","boeing-c-40"],["\\bC-32","vip","boeing-c-32"],["VC-25","vip","boeing-vc-25"],["E-4B","isr","boeing-e-4"],["T-45|Goshawk","entrenamiento","mcdonnell-douglas-t-45-goshawk"],["UH-72|Lakota","helicoptero","eurocopter-uh-72-lakota"],["MH-60T|Jayhawk","helicoptero","sikorsky-mh-60-jayhawk"],["[MS]H-60[RSB]|Seahawk|Romeo|Sierra","helicoptero","sikorsky-sh-60-seahawk"],["HH-60M","helicoptero","sikorsky-hh-60m-medevac"],["HH-60|Pave Hawk","helicoptero","sikorsky-hh-60-pave-hawk"],["WC-135","isr","boeing-wc-135-constant-phoenix"],["OC-135","isr","boeing-oc-135b-open-skies"],["RC-135|Rivet Joint|Cobra Ball|Combat Sent","isr","boeing-rc-135"],["EC-135","isr","boeing-ec-135"],["E-3|Sentry","awacs","boeing-e-3-sentry"],["AEW|Wedgetail|E-7","awacs","boeing-e-7-wedgetail"],["GlobalEye","awacs","globaleye"],["RC-12|Guardrail","isr","beechcraft-rc-12-guardrail"],["C-12|Huron","transporte","beechcraft-c-12-huron"],["U-28|Draco","isr","pilatus-u-28-draco"],["HC-144|Ocean Sentry","isr","eads-hc-144-ocean-sentry"],["Persuader","isr",""],["P-8|Poseidon","isr","boeing-p-8-poseidon"],["Global Hawk|RQ-4","dron","northrop-grumman-rq-4-global-hawk"],["MQ-9|Reaper","dron","general-atomics-mq-9-reaper"],["Triton|MQ-4C","dron","northrop-grumman-mq-4c-triton"],["CH-53K","helicoptero","sikorsky-ch-53k-king-stallion"],["AH-1Z|Viper","helicoptero","bell-ah-1z-viper"],["UH-1N","helicoptero","bell-uh-1n-twin-huey"],["UH-1Y","helicoptero","bell-uh-1y-venom"],["E-11A","isr","bombardier-global-express"],["Open Skies","isr","boeing-oc-135b-open-skies"],["F-15EX","caza","boeing-f-15ex-eagle-ii"],["F-16V","caza","lockheed-martin-f-16v-viper"],["CF-18","caza","mcdonnell-douglas-cf-18-hornet"]];
var ICAO=[[16384,18431,"zw"],[24576,28671,"mz"],[32768,65535,"za"],[65536,98303,"eg"],[98304,131071,"ly"],[131072,163839,"ma"],[163840,196607,"tn"],[196608,198655,"bw"],[204800,208895,"bi"],[212992,217087,"cm"],[217088,219135,"km"],[221184,225279,"cg"],[229376,233471,"ci"],[253952,258047,"ga"],[262144,266239,"et"],[270336,274431,"gq"],[278528,282623,"gh"],[286720,290815,"gn"],[294912,296959,"gw"],[303104,305151,"ls"],[311296,315391,"ke"],[327680,331775,"lr"],[344064,348159,"mg"],[360448,364543,"mw"],[368640,370687,"mv"],[376832,380927,"ml"],[385024,387071,"mr"],[393216,395263,"mu"],[401408,405503,"ne"],[409600,413695,"ng"],[425984,430079,"ug"],[434176,438271,"qa"],[442368,446463,"cf"],[450560,454655,"rw"],[458752,462847,"sn"],[475136,477183,"sc"],[483328,485375,"sl"],[491520,495615,"so"],[499712,501759,"sz"],[507904,511999,"sd"],[524288,528383,"tz"],[540672,544767,"td"],[557056,561151,"tg"],[565248,569343,"zm"],[573440,577535,"cd"],[589824,593919,"ao"],[606208,608255,"bj"],[614400,616447,"cv"],[622592,624639,"dj"],[630784,634879,"gm"],[638976,643071,"bf"],[647168,649215,"st"],[655360,688127,"dz"],[688128,692223,"bs"],[696320,698367,"bb"],[700416,702463,"bz"],[704512,712703,"co"],[712704,716799,"cr"],[720896,724991,"cu"],[729088,733183,"sv"],[737280,741375,"gt"],[745472,749567,"gy"],[753664,757759,"ht"],[761856,765951,"hn"],[770048,772095,"vc"],[778240,782335,"jm"],[786432,790527,"ni"],[794624,798719,"pa"],[802816,806911,"do"],[811008,815103,"tt"],[819200,823295,"sr"],[827392,829439,"ag"],[835584,837631,"gd"],[851968,884735,"mx"],[884736,917503,"ve"],[1048576,2097151,"ru"],[2101248,2103295,"na"],[2105344,2107391,"er"],[3145728,3407871,"it"],[3407872,3670015,"es"],[3670016,3932159,"fr"],[3932160,4194303,"de"],[4194304,4194751,"bm"],[4194752,4194815,"ky"],[4195072,4195327,"tc"],[4342069,4342258,"ky"],[4342272,4343551,"bm"],[4343552,4343961,"ky"],[4344576,4344831,"im"],[4439552,4439807,"bm"],[4450048,4451069,"im"],[4451070,4452095,"gg"],[4194304,4456447,"gb"],[4456448,4489215,"at"],[4489216,4521983,"be"],[4521984,4554751,"bg"],[4554752,4587519,"dk"],[4587520,4620287,"fi"],[4620288,4653055,"gr"],[4653056,4685823,"hu"],[4685824,4718591,"no"],[4718592,4751359,"nl"],[4751360,4784127,"pl"],[4784128,4816895,"pt"],[4816896,4849663,"cz"],[4849664,4882431,"ro"],[4882432,4915199,"se"],[4915200,4947967,"ch"],[4947968,4980735,"tr"],[4980736,5013503,"rs"],[5013504,5015551,"cy"],[5021696,5025791,"ie"],[5029888,5033983,"is"],[5046272,5048319,"lu"],[5054464,5056511,"mt"],[5062656,5064703,"mc"],[5242880,5244927,"sm"],[5246976,5249023,"al"],[5249024,5251071,"hr"],[5253120,5255167,"lv"],[5257216,5259263,"lt"],[5261312,5263359,"md"],[5265408,5267455,"sk"],[5269504,5271551,"si"],[5273600,5275647,"uz"],[5275648,5308415,"ua"],[5308416,5310463,"by"],[5312512,5314559,"ee"],[5316608,5318655,"mk"],[5320704,5322751,"ba"],[5324800,5326847,"ge"],[5328896,5330943,"tj"],[5332992,5335039,"me"],[6291456,6293503,"am"],[6293504,6295551,"az"],[6295552,6297599,"kg"],[6297600,6299647,"tm"],[6815744,6817791,"bt"],[6819840,6821887,"fm"],[6823936,6825983,"mn"],[6828032,6830079,"kz"],[6832128,6834175,"pw"],[7340032,7344127,"af"],[7348224,7352319,"bd"],[7356416,7360511,"mm"],[7364608,7368703,"kw"],[7372800,7376895,"la"],[7380992,7385087,"np"],[7389184,7391231,"om"],[7397376,7401471,"kh"],[7405568,7438335,"sa"],[7438336,7471103,"kr"],[7471104,7503871,"kp"],[7503872,7536639,"iq"],[7536640,7569407,"ir"],[7569408,7602175,"il"],[7602176,7634943,"jo"],[7634944,7667711,"lb"],[7667712,7700479,"my"],[7700480,7733247,"ph"],[7733248,7766015,"pk"],[7766016,7798783,"sg"],[7798784,7831551,"lk"],[7831552,7864319,"sy"],[7901184,7905279,"hk"],[7864320,8126463,"cn"],[8126464,8388607,"au"],[8388608,8650751,"in"],[8650752,8912895,"jp"],[8912896,8945663,"th"],[8945664,8978431,"vn"],[8978432,8982527,"ye"],[8994816,8998911,"bh"],[8998912,9000959,"bn"],[9003008,9007103,"ae"],[9007104,9009151,"sb"],[9011200,9015295,"pg"],[9015296,9017343,"tw"],[9043968,9076735,"id"],[9437184,9439231,"mh"],[9441280,9443327,"sk"],[9445376,9447423,"ws"],[10485760,11534335,"us"],[12582912,12845055,"ca"],[13107200,13139967,"nz"],[13139968,13144063,"fj"],[13148160,13150207,"nr"],[13156352,13158399,"lc"],[13160448,13162495,"to"],[13164544,13166591,"ki"],[13172736,13174783,"vu"],[13176832,13178879,"ad"],[13180928,13182975,"dm"],[13185024,13187071,"kn"],[13189120,13191167,"ss"],[13193216,13195263,"tl"],[13201408,13203455,"tv"],[14680064,14942207,"ar"],[14942208,15204351,"br"],[15204352,15208447,"cl"],[15220736,15224831,"ec"],[15237120,15241215,"py"],[15253504,15257599,"pe"],[15269888,15273983,"uy"],[15286272,15290367,"bo"]];

function EN(){ return window.MAT_LANG==='en'; }
function T(es,en){ return EN()?en:es; }
function esc(s){ return String(s==null?'':s).replace(/[&<>"']/g,function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]; }); }
function V(){ var s=document.querySelector('script[data-v]'); return (s&&s.getAttribute('data-v'))||'1'; }
function nf(n,d){ if(n==null||isNaN(n)) return '—'; return Number(n).toLocaleString(EN()?'en-GB':'es-ES',{maximumFractionDigits:d||0}); }
function hm(sec){ sec=Math.max(0,Math.round(sec/60)); var h=Math.floor(sec/60), m=sec%60; return h?(h+' h '+(m<10?'0':'')+m+' min'):(m+' min'); }
function hhmm(ts){ var d=new Date(ts*1000); return d.toLocaleTimeString(EN()?'en-GB':'es-ES',{hour:'2-digit',minute:'2-digit'}); }
function dshort(ts){ var d=new Date(ts*1000); return d.toLocaleDateString(EN()?'en-GB':'es-ES',{day:'numeric',month:'short'}).replace('.',''); }
function dlong(s){ var p=String(s).split('-'); var d=new Date(Date.UTC(+p[0],+p[1]-1,+p[2],12)); return d.toLocaleDateString(EN()?'en-GB':'es-ES',{day:'numeric',month:'long',year:'numeric',timeZone:'UTC'}); }
function hav(a1,o1,a2,o2){ var R=6371,r=Math.PI/180,dp=(a2-a1)*r,dl=(o2-o1)*r; var x=Math.sin(dp/2)*Math.sin(dp/2)+Math.cos(a1*r)*Math.cos(a2*r)*Math.sin(dl/2)*Math.sin(dl/2); return 2*R*Math.asin(Math.min(1,Math.sqrt(x))); }
var CAT={
 caza:{c:'#ff5a4e',es:'Cazas',en:'Fighters',s:'jet'},
 ataque:{c:'#ff8a3d',es:'Ataque',en:'Attack',s:'jet'},
 bombardero:{c:'#e0457b',es:'Bombarderos',en:'Bombers',s:'bomb'},
 cisterna:{c:'#35c9d8',es:'Cisternas',en:'Tankers',s:'heavy'},
 awacs:{c:'#c39bff',es:'AWACS',en:'AWACS',s:'awacs'},
 isr:{c:'#8d7dff',es:'Vigilancia e inteligencia',en:'Surveillance & ISR',s:'heavy'},
 dron:{c:'#ff6ad5',es:'Drones',en:'Drones',s:'drone'},
 transporte:{c:'#a7cc6c',es:'Transporte',en:'Transport',s:'prop'},
 helicoptero:{c:'#f2a65a',es:'Helicópteros',en:'Helicopters',s:'heli'},
 entrenamiento:{c:'#6fb7ff',es:'Entrenadores',en:'Trainers',s:'jet'},
 vip:{c:'#e8e4d8',es:'Autoridades y enlace',en:'VIP & liaison',s:'heavy'},
 otro:{c:'#9aa0a6',es:'Otros / sin tipo',en:'Other / no type',s:'prop'}
};
var CORDER=['caza','ataque','bombardero','awacs','isr','cisterna','dron','transporte','helicoptero','entrenamiento','vip','otro'];
var PROP={C130:1,C30J:1,A400:1,C295:1,CN35:1,C27J:1,G222:1,C160:1,AN12:1,AN26:1,AN32:1,DHC6:1,C212:1,D228:1,D328:1,L410:1,M28:1,C208:1,DH8A:1,DH8B:1,DH8C:1,DH8D:1,AT43:1,AT45:1,AT72:1,AT75:1,AT76:1,B350:1,BE20:1,BE9L:1,BE30:1,PC12:1,SW4:1,E121:1,E110:1,P3:1,ATL2:1,TEX2:1,PC21:1,PC9:1,PC7:1,T34T:1,TUCA:1,G120:1,G12T:1,G115:1,TWR:1,KT1:1,PZ3T:1,E314:1,V22:1,E2:1,SB20:1,SF34:1,F406:1,C172:1,P28A:1,DA40:1,DA42:1,SR20:1,SR22:1,C182:1,F260:1,CT4:1,MF17:1,Z42:1};
var SH={
 jet:'<path d="M16 2.5l1.9 7.6 9.6 7.4v2.1l-9.5-2.9-.5 6.8 3.4 2.7v1.6l-4.9-1.2-4.9 1.2v-1.6l3.4-2.7-.5-6.8-9.5 2.9v-2.1l9.6-7.4z"/>',
 heavy:'<path d="M16 2c1.1 0 1.6 1.4 1.6 2.9v6.3l11.6 6.1v2.1l-11.6-3.4-.3 8.1 3.7 2.6v1.7L16 27.3l-5 1.1v-1.7l3.7-2.6-.3-8.1-11.6 3.4v-2.1l11.6-6.1V4.9C14.4 3.4 14.9 2 16 2z"/>',
 awacs:'<path d="M16 2c1.1 0 1.6 1.4 1.6 2.9v6.3l11.6 6.1v2.1l-11.6-3.4-.3 8.1 3.7 2.6v1.7L16 27.3l-5 1.1v-1.7l3.7-2.6-.3-8.1-11.6 3.4v-2.1l11.6-6.1V4.9C14.4 3.4 14.9 2 16 2z"/><circle cx="16" cy="17.6" r="4.6" fill="#0b0c0d" stroke="currentColor" stroke-width="1.8"/><path d="M11.6 17.6h8.8" stroke="currentColor" stroke-width="1.2"/>',
 prop:'<path d="M16 3c1 0 1.4 1 1.4 2.5V11l12.4 1.5v2l-12.4.5-.4 8 4.5 1.5v1.7l-5.5-.6-5.5.6v-1.7l4.5-1.5-.4-8-12.4-.5v-2L14.6 11V5.5C14.6 4 15 3 16 3z"/><path d="M8 9.2v5.6M24 9.2v5.6" stroke="currentColor" stroke-width="1.6"/>',
 bomb:'<path d="M16 3l2.8 8.5L31 20.5v2.3l-12-3.3-.9 5.4 3.7 2.6v1.3L16 27.6l-5.8 1.2v-1.3l3.7-2.6-.9-5.4L1 22.8v-2.3l12.2-9z"/>',
 drone:'<path d="M16 6.5c.9 0 1.3 1.3 1.3 2.6V13l13.7 1.2v1.5l-13.7.2-.3 8 3.5 3-.7 1-3.8-1.8-3.8 1.8-.7-1 3.5-3-.3-8L1 15.7v-1.5L14.7 13V9.1c0-1.3.4-2.6 1.3-2.6z"/>',
 heli:'<circle cx="16" cy="13" r="11" fill="none" stroke="currentColor" stroke-width="1.1" stroke-dasharray="3 2.2" opacity=".85"/><ellipse cx="16" cy="13.2" rx="3.6" ry="5.8"/><rect x="15.2" y="17.5" width="1.6" height="10.5" rx=".8"/><rect x="12.4" y="26.4" width="7.2" height="1.7" rx=".8"/>'
};
function shapeOf(cat,typ){ var s=(CAT[cat]||CAT.otro).s; if((cat==='transporte'||cat==='isr'||cat==='entrenamiento'||cat==='otro')&&typ){ s=PROP[typ]?'prop':(cat==='entrenamiento'?'jet':'heavy'); } if(cat==='transporte'&&!typ) s='prop'; return s; }
function svgIcon(cat,typ,size,rot,extra){ var k=CAT[cat]||CAT.otro;
  return '<svg viewBox="0 0 32 32" width="'+size+'" height="'+size+'" style="color:'+k.c+';fill:'+k.c+';transform:rotate('+(rot||0)+'deg)'+(extra||'')+'" aria-hidden="true">'+SH[shapeOf(cat,typ)]+'</svg>'; }
var DBP=null, DB={};
function loadDB(){ if(DBP) return DBP; DBP=window.MAT_GET('radar_db.json.gz').then(function(d){ DB=d||{}; DBOK=true; return DB; }).catch(function(){ DBP=null; DBOK=true; return DB; }); return DBP; }
var BYID=null;
function byId(id){ if(!BYID){ BYID={}; ((window.MAT_DATA&&window.MAT_DATA.items)||[]).forEach(function(x){ BYID[x.id]=x; }); } return BYID[id]; }
function prettyDesc(s){ if(!s) return ''; return String(s).split(' ').map(function(w){ return (w.length>=3&&/^[A-Z]+$/.test(w)&&!/^(MRTT|AEWC|AEW|VIP|USAF|RAF|NATO|ISR|SAR|BAE)$/.test(w))?w.charAt(0)+w.slice(1).toLowerCase():w; }).join(' ').replace(/Mcdonnell-douglas/i,'McDonnell Douglas').replace(/Mcdonnell/,'McDonnell'); }
var DRX=null;
function info(a){
  if(!DRX) DRX=DR.map(function(r){ return [new RegExp(r[0],'i'),r[1],r[2]]; });
  var d=DB[a.hex]||null, desc=d&&d[0]||'', typ=a.type||(d&&d[2])||'', cat='', fid='';
  for(var i=0;i<DRX.length;i++){ if(desc&&DRX[i][0].test(desc)){ cat=DRX[i][1]; fid=DRX[i][2]||''; break; } }
  if(!cat&&TY[typ]){ cat=TY[typ][0]; fid=TY[typ][1]; }
  if(!cat) cat='otro';
  if(/^HBAL/.test(a.flight||'')) cat='otro';
  var f=fid?byId(fid):null;
  var name=prettyDesc(desc)||(f?f.n:'')||typ||T('Tipo no publicado','Type not published');
  return {cat:cat,fid:f?fid:'',f:f,name:name,typ:typ,desc:desc,op:d&&d[3]||'',reg:a.reg||(d&&d[1])||'',d7:d&&d[5]||0,h7:d&&d[6]||0};
}
function iso(hex,reg){ if(/^LX-N/i.test(reg||'')) return 'nato'; var n=parseInt(String(hex).replace('~',''),16); if(isNaN(n)) return ''; var lo=0,hi=ICAO.length-1; while(lo<=hi){ var m=(lo+hi)>>1, r=ICAO[m]; if(n<r[0]) hi=m-1; else if(n>r[1]) lo=m+1; else return r[2]; } return ''; }
var DN={};
function cname(c){ if(!c) return T('Desconocido','Unknown'); if(c==='nato') return T('OTAN','NATO'); var L=EN()?'en':'es'; try{ if(!DN[L]) DN[L]=new Intl.DisplayNames([L],{type:'region'}); return DN[L].of(c.toUpperCase())||c.toUpperCase(); }catch(e){ return c.toUpperCase(); } }
function cflag(c){ if(!c) return ''; if(c==='nato') return '<span class="rd-nato" title="OTAN">✦</span>'; return '<img class="rd-fl" src="flags/'+c+'.png" alt="" loading="lazy" onerror="this.style.display=\'none\'">'; }
var css=''
+'.rd{--rg:#d6b25e;margin:0 -16px;padding:0}'
+'.rd-top{padding:6px 16px 10px}.rd-top h1{margin:4px 0 2px;font-size:26px;letter-spacing:.02em;display:flex;align-items:center;gap:10px}'
+'.rd-top p.sub{margin:0;color:var(--mu);font-size:14px;line-height:1.45}'
+'.rd-scope{width:30px;height:30px;flex:0 0 30px;border-radius:50%;border:1.5px solid var(--rg);position:relative;overflow:hidden;background:radial-gradient(circle,rgba(214,178,94,.18) 0,rgba(214,178,94,0) 70%)}'
+'.rd-scope:before{content:"";position:absolute;inset:0;background:conic-gradient(from 0deg,rgba(214,178,94,0) 0deg,rgba(214,178,94,0) 280deg,rgba(214,178,94,.75) 360deg);animation:rdsw 2.6s linear infinite}'
+'.rd-scope:after{content:"";position:absolute;left:50%;top:50%;width:4px;height:4px;margin:-2px;border-radius:50%;background:var(--rg)}'
+'@keyframes rdsw{to{transform:rotate(360deg)}}@media (prefers-reduced-motion:reduce){.rd-scope:before{animation:none}}'
+'.rd-tabs{display:flex;gap:6px;padding:0 16px 10px}.rd-tabs a{flex:1;text-align:center;text-decoration:none;padding:9px 8px;border:1px solid var(--line);border-radius:8px;color:var(--mu);font-weight:700;font-size:14px;background:var(--s1)}'
+'.rd-tabs a.on{color:#111;background:var(--rg);border-color:var(--rg)}'
+'.rd-live{display:flex;align-items:center;gap:8px;flex-wrap:wrap;padding:0 16px 8px;font-size:14px}'
+'.rd-dot{width:9px;height:9px;flex:0 0 9px;border-radius:50%;background:#3ddc84;animation:rdp 1.8s infinite}.rd-dot.off{background:#c0392b;animation:none}'
+'@keyframes rdp{0%{box-shadow:0 0 0 0 rgba(61,220,132,.6)}70%{box-shadow:0 0 0 8px rgba(61,220,132,0)}100%{box-shadow:0 0 0 0 rgba(61,220,132,0)}}'
+'#rd-cnt{flex:1 1 0;min-width:0}.rd-live b{font-size:20px;color:var(--tx)}.rd-live .u{color:var(--mu);font-size:12.5px}'
+'.rd-bar{display:flex;gap:8px;padding:0 16px 8px;align-items:center}'
+'.rd-bar input,.rd-bar select{background:var(--s1);border:1px solid var(--line);color:var(--tx);border-radius:8px;height:40px;padding:0 10px;font:inherit;font-size:14px;min-width:0}'
+'.rd-bar input{flex:1 1 auto}.rd-bar select{flex:0 0 40%;max-width:220px}'
+'.rd-chips{display:flex;gap:6px;overflow-x:auto;padding:0 16px 10px;scrollbar-width:none;-webkit-overflow-scrolling:touch}.rd-chips::-webkit-scrollbar{display:none}'
+'.rd-chip{flex:0 0 auto;display:flex;align-items:center;gap:6px;border:1px solid var(--line);background:var(--s1);color:var(--tx);border-radius:999px;padding:6px 11px;font-size:13px;cursor:pointer;white-space:nowrap;font-family:inherit}'
+'.rd-chip i{width:9px;height:9px;border-radius:50%;display:inline-block}.rd-chip.off{opacity:.42}.rd-chip .n{color:var(--mu);font-size:12px}'
+'.rd-wrap{position:relative}'
+'.rd-map{height:62vh;min-height:360px;max-height:720px;background:#0b0e11;border-top:1px solid var(--line);border-bottom:1px solid var(--line)}'
+'.rd-map.dark img.leaflet-tile{filter:invert(1) hue-rotate(185deg) brightness(.82) contrast(.92) saturate(.35)}'
+'.rd-map.leaflet-container{background:#0b0e11}.rd-map.dark.leaflet-container{background:#283136}.rd .leaflet-control-attribution{font-size:10px;background:rgba(11,12,13,.78)!important;color:#aaa}.rd .leaflet-control-attribution a{color:#d6b25e}'
+'.rd .leaflet-bar a{background:#15181b;color:#e9e9e6;border-color:#2a2e32}.rd .leaflet-bar a:hover{background:#1f2327}'
+'.rd-ac{background:none;border:0}.rd-ac svg{display:block;filter:drop-shadow(0 0 1.5px #000) drop-shadow(0 1px 2px rgba(0,0,0,.8))}'
+'.rd-ac.sel svg{filter:drop-shadow(0 0 2px #fff) drop-shadow(0 0 7px rgba(214,178,94,.95))}'
+'.rd-ac .lb{position:absolute;left:100%;top:0;margin-left:3px;white-space:nowrap;font:700 10.5px/1.2 -apple-system,Segoe UI,Roboto,sans-serif;color:#e9e9e6;text-shadow:0 0 3px #000,0 0 3px #000;pointer-events:none}'
+'.rd-ac.emg svg{animation:rdem 1s infinite}@keyframes rdem{50%{opacity:.25}}'
+'.rd-mapbtns{position:absolute;right:10px;top:10px;z-index:500;display:flex;flex-direction:column;gap:6px}'
+'.rd-mb{background:rgba(17,19,21,.9);border:1px solid #3a3f44;color:#e9e9e6;border-radius:8px;font:600 12px/1 -apple-system,Segoe UI,Roboto,sans-serif;padding:8px 9px;cursor:pointer}.rd-mb.on{border-color:var(--rg);color:var(--rg)}'
+'.rd-leg{position:absolute;left:10px;bottom:22px;z-index:500;background:rgba(14,17,20,.88);border:1px solid #2f3439;border-radius:8px;padding:6px 8px;font-size:11px;color:#cfd2d4;display:none}'
+'.rd-leg .g{height:7px;width:140px;border-radius:4px;margin:4px 0 2px}.rd-leg .ab{display:flex;justify-content:space-between;color:#9aa0a6}'
+'.rd-pan{margin:0;padding:14px 16px 6px;border-bottom:1px solid var(--line);background:linear-gradient(180deg,#121519,#0b0c0d)}'
+'.rd-ph{display:flex;gap:12px;align-items:flex-start}.rd-pi{width:52px;height:52px;flex:0 0 52px;border-radius:12px;background:#0e1114;border:1px solid #2a2e32;display:flex;align-items:center;justify-content:center}'
+'.rd-ph h2{margin:0;padding:0;border:0;color:var(--tx);font-size:24px;letter-spacing:.04em;line-height:1.1;overflow-wrap:anywhere}.rd-ph .ty{color:#e4e1d8;font-size:14.5px;margin-top:3px;line-height:1.3}.rd-ph .co{color:var(--mu);font-size:13px;margin-top:5px;display:flex;align-items:center;gap:6px;flex-wrap:wrap}'
+'.rd-x{margin-left:auto;background:none;border:1px solid var(--line);color:var(--mu);border-radius:8px;width:38px;height:38px;font-size:20px;cursor:pointer;flex:0 0 38px}'
+'.rd-fl{width:20px;height:14px;object-fit:cover;border-radius:2px;display:inline-block;vertical-align:-2px}.rd-nato{color:#7fb2ff;font-size:14px}'
+'.rd-cat{display:inline-block;font-size:11px;font-weight:800;letter-spacing:.06em;text-transform:uppercase;border-radius:4px;padding:2px 6px;color:#111}'
+'.rd-kp{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px;margin:12px 0 4px}.rd-kp div{background:var(--s1);border:1px solid var(--line);border-radius:8px;padding:7px 8px;min-width:0}'
+'.rd-kp small{display:block;color:var(--mu);font-size:10.5px;text-transform:uppercase;letter-spacing:.06em}.rd-kp b{display:block;font-size:15px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.rd-kp span{display:block;color:var(--mu);font-size:11.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}'
+'.rd-sec{margin:14px 0 6px;font-size:12px;font-weight:800;letter-spacing:.1em;text-transform:uppercase;color:var(--rg)}'
+'.rd-trk{background:var(--s1);border:1px solid var(--line);border-left:3px solid var(--rg);border-radius:8px;padding:10px 12px}'
+'.rd-trk .big{font-size:22px;font-weight:800;line-height:1.15}.rd-trk .big small{font-size:13px;color:var(--mu);font-weight:600}'
+'.rd-trk .ln{color:var(--mu);font-size:13px;margin-top:3px}.rd-trk .ln b{color:var(--tx)}.rd-prof{margin-top:8px;width:100%;height:64px;display:block}'
+'.rd-btns{display:flex;flex-wrap:wrap;gap:6px;margin-top:10px}.rd-btn{background:#15181b;border:1px solid #33383d;color:var(--tx);border-radius:8px;padding:8px 10px;font:600 13px/1 -apple-system,Segoe UI,Roboto,sans-serif;cursor:pointer;text-decoration:none}.rd-btn.on{border-color:var(--rg);color:var(--rg)}'
+'.rd-fi{display:flex;gap:12px;align-items:center;background:var(--s1);border:1px solid rgba(214,178,94,.35);border-radius:10px;padding:10px;text-decoration:none;color:inherit}'
+'.rd-fi img{width:96px;height:64px;object-fit:cover;border-radius:6px;flex:0 0 96px;background:#000}.rd-fi .n{font-weight:800;font-size:15px}.rd-fi .r{color:var(--mu);font-size:12.5px;line-height:1.35;margin-top:2px}.rd-fi .go{color:var(--rg);font-weight:800;font-size:13px;margin-top:4px}'
+'.rd-dl{display:grid;grid-template-columns:auto minmax(0,1fr);gap:3px 12px;font-size:13.5px;margin:4px 0 10px}.rd-dl dt{color:var(--mu)}.rd-dl dd{margin:0;overflow-wrap:anywhere}'
+'.rd-body{padding:0 16px}'
+'.rd-list{list-style:none;margin:0;padding:0}.rd-list li{border-bottom:1px solid var(--line)}.rd-list a{display:flex;align-items:center;gap:10px;padding:9px 2px;text-decoration:none;color:inherit;min-width:0}'
+'.rd-list .i{flex:0 0 26px;display:flex;justify-content:center}.rd-list .m{flex:1 1 auto;min-width:0}.rd-list .m b{display:block;font-size:14.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.rd-list .m>span{display:block;color:var(--mu);font-size:12.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}'
+'.rd-list .v{flex:0 0 auto;text-align:right;font-size:13px;color:var(--tx)}.rd-list .v small{display:block;color:var(--mu);font-size:11.5px}'
+'.rd-more{display:block;width:100%;margin:8px 0;background:var(--s1);border:1px solid var(--line);color:var(--tx);border-radius:8px;padding:10px;font:600 14px -apple-system,Segoe UI,Roboto,sans-serif;cursor:pointer}'
+'.rd-h3{display:flex;justify-content:space-between;align-items:baseline;gap:8px;margin:18px 0 6px;flex-wrap:wrap}.rd-h3 h3{margin:0;font-size:17px}.rd-h3 span{color:var(--mu);font-size:12.5px}'
+'.rd-hb{display:flex;align-items:center;gap:8px;margin:6px 0;font-size:13px}.rd-hb .l{flex:0 0 46%;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.rd-hb .b{flex:1 1 auto;height:10px;background:#16191c;border-radius:5px;overflow:hidden}.rd-hb .b i{display:block;height:100%;border-radius:5px}.rd-hb .n{flex:0 0 auto;color:var(--mu);font-size:12px;min-width:54px;text-align:right}'
+'.rd-kpis{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px;padding:0 16px 10px}.rd-kpis div{background:var(--s1);border:1px solid var(--line);border-radius:8px;padding:8px;min-width:0}.rd-kpis b{display:block;font-size:19px;color:var(--rg)}.rd-kpis small{color:var(--mu);font-size:11.5px;line-height:1.2;display:block}'
+'.rd-note{margin:18px 0 6px;padding:11px 13px;border:1px solid #3a3f44;border-left:3px solid var(--rg);border-radius:8px;background:#111417;font-size:13px;color:#cfd2d4;line-height:1.5}.rd-note b{color:var(--tx)}.rd-note a{color:var(--rg)}'
+'.rd-src{font-size:12px;color:var(--mu);margin:8px 0 2px;line-height:1.45}.rd-src a{color:var(--rg)}'
+'.rd-emg{margin:0 16px 8px;padding:8px 10px;border-radius:8px;background:#3a1010;border:1px solid #c0392b;color:#ffd6d0;font-size:13px;display:none}'
+'.rd-wait{padding:30px 16px;color:var(--mu);text-align:center;list-style:none}'
+'.rd-days{display:flex;align-items:flex-end;gap:6px;height:120px;padding:4px 0}.rd-days div{flex:1;display:flex;flex-direction:column;align-items:center;justify-content:flex-end;height:100%;min-width:0}.rd-days i{display:block;width:100%;background:linear-gradient(180deg,#d6b25e,#7a6431);border-radius:4px 4px 0 0}.rd-days b{font-size:11px;color:var(--tx);margin-bottom:2px}.rd-days span{font-size:10.5px;color:var(--mu);margin-top:3px;white-space:nowrap}'
+'.rd-rec{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}.rd-rc{display:block;text-align:left;background:var(--s1);border:1px solid var(--line);border-left:3px solid var(--c);border-radius:8px;padding:9px 10px;color:inherit;cursor:pointer;min-width:0;font-family:inherit}'+'.rd-rc .k{display:flex;align-items:center;gap:6px;font-size:11px;font-weight:800;letter-spacing:.06em;text-transform:uppercase;color:var(--c)}.rd-rc .h,.rd-rc .w,.rd-rc .z{display:block}.rd-rc{overflow:hidden}.rd-rc .h{font-size:20px;font-weight:800;margin:3px 0 1px;color:var(--tx)}.rd-rc .w{font-size:12.5px;color:#e4e1d8;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.rd-rc .z{font-size:11.5px;color:var(--mu);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;margin-top:1px}'+'@media (min-width:700px){.rd-rec{grid-template-columns:repeat(4,minmax(0,1fr))}}'+'.rd-two{display:block}.rd-cols{display:block}'
+'@media (min-width:980px){.rd{margin:0}.rd-two{display:grid;grid-template-columns:minmax(0,1fr) 380px;border:1px solid var(--line);border-radius:10px;overflow:hidden;margin:0 16px}.rd-map{height:640px;max-height:none;border:0}.rd-side{border-left:1px solid var(--line);max-height:640px;overflow:auto;background:#0d1012}.rd-pan{border-bottom:0}.rd-side .rd-ph0{padding:18px;color:var(--mu);font-size:14px;line-height:1.5}.rd-cols{display:grid;grid-template-columns:1fr 1fr;gap:28px}}'
+'@media (max-width:979px){.rd-side .rd-ph0{display:none}}';
var stEl=null; function addCss(){ if(stEl&&stEl.isConnected) return; stEl=document.createElement('style'); stEl.textContent=css; document.head.appendChild(stEl); }
var LP=null;
function leaflet(){ if(window.L&&window.L.map) return Promise.resolve(window.L); if(LP) return LP;
  LP=new Promise(function(res,rej){ if(!document.querySelector('link[href^="leaflet.css"]')){ var l=document.createElement('link'); l.rel='stylesheet'; l.href='leaflet.css?v='+V(); document.head.appendChild(l); }
    var s=document.createElement('script'); s.src='leaflet.js?v='+V(); s.onload=function(){ if(window.L&&window.L.map) res(window.L); else { LP=null; rej(new Error('leaflet')); } }; s.onerror=function(){ LP=null; rej(new Error('leaflet')); }; document.head.appendChild(s); });
  return LP; }
function makeHeat(L){
  return L.Layer.extend({
    initialize:function(pts,o){ this._p=pts||[]; this._o=L.Util.extend({r:14,blur:12},o||{}); },
    setData:function(p){ this._p=p||[]; this._cz=null; this._mxs=null; this._draw(); },
    onAdd:function(map){ this._map=map; var c=this._c=L.DomUtil.create('canvas','leaflet-zoom-hide'); c.style.position='absolute'; c.style.pointerEvents='none'; map.getPanes().overlayPane.appendChild(c); map.on('moveend zoomend resize',this._draw,this); this._draw(); },
    onRemove:function(map){ map.off('moveend zoomend resize',this._draw,this); if(this._c&&this._c.parentNode) this._c.parentNode.removeChild(this._c); this._c=null; },
    _pal:function(){ if(this._pl) return this._pl; var c=document.createElement('canvas'); c.width=1; c.height=256; var g=c.getContext('2d'), gr=g.createLinearGradient(0,0,0,256);
      var G={0:'rgba(40,20,90,0)',0.22:'#3b2a8f',0.42:'#7b3fd1',0.6:'#d6457b',0.78:'#ff8a3d',1:'#ffe9a8'}; for(var k in G) gr.addColorStop(+k,G[k]); g.fillStyle=gr; g.fillRect(0,0,1,256); return (this._pl=g.getImageData(0,0,1,256).data); },
    _stamp:function(r,b){ var key=r+'|'+b; if(this._st&&this._stK===key) return this._st; var s=document.createElement('canvas'), rr=r+b; s.width=s.height=rr*2; var g=s.getContext('2d');
      g.shadowOffsetX=g.shadowOffsetY=rr*2; g.shadowBlur=b; g.shadowColor='black'; g.beginPath(); g.arc(-rr,-rr,r,0,Math.PI*2,true); g.closePath(); g.fill(); this._stK=key; return (this._st=s); },
    _src:function(z){ var o=this._o; if(!o.coarse||z>=4) return this._p; if(this._cz) return this._cz; var m={}, out=[]; this._p.forEach(function(p){ var k=Math.floor(p[0])+'|'+Math.floor(p[1]); var c=m[k]; if(!c){ c=m[k]=[0,0,0]; out.push(c); } c[0]+=p[0]*p[2]; c[1]+=p[1]*p[2]; c[2]+=p[2]; }); out.forEach(function(c){ c[0]/=c[2]; c[1]/=c[2]; }); return (this._cz=out); },
    _mx:function(P){ var w=P.map(function(p){ return p[2]||1; }).sort(function(a,b){ return a-b; }); return w.length?w[Math.floor(w.length*0.97)]||w[w.length-1]:1; },
    _draw:function(){ var map=this._map; if(!map||!this._c) return; var sz=map.getSize(), c=this._c; var tl=map.containerPointToLayerPoint([0,0]); L.DomUtil.setPosition(c,tl); c.width=sz.x; c.height=sz.y;
      var g=c.getContext('2d'); g.clearRect(0,0,sz.x,sz.y); var z=map.getZoom(), o=this._o, P=this._src(z);
      var r=Math.round(o.r*(o.coarse?(z<4?Math.pow(2,z)/5:Math.pow(2,z-4)*0.75):1)); r=Math.max(o.coarse?3:4,Math.min(r,o.coarse?30:16)); var bl=Math.max(3,Math.round(r*(o.blur/o.r)));
      var st=this._stamp(r,bl), rr=st.width/2, b=map.getBounds().pad(0.15), any=false;
      var key=P===this._p?'f':'c'; if(!this._mxs) this._mxs={}; if(!this._mxs[key]) this._mxs[key]=this._mx(P); var mx=Math.log(1+this._mxs[key]), kk=o.k||0.3;
      for(var i=0;i<P.length;i++){ var p=P[i]; if(!b.contains([p[0],p[1]])) continue; var q=map.latLngToContainerPoint([p[0],p[1]]); var aa=Math.min(1,Math.log(1+(p[2]||1))/mx); g.globalAlpha=Math.max(0.015,kk*(o.pw?Math.pow(aa,o.pw):aa)); g.drawImage(st,q.x-rr,q.y-rr); any=true; }
      if(!any) return; var img=g.getImageData(0,0,sz.x,sz.y), d=img.data, pal=this._pal(); for(var j=0;j<d.length;j+=4){ var a=d[j+3]; if(!a) continue; var k=a*4; d[j]=pal[k]; d[j+1]=pal[k+1]; d[j+2]=pal[k+2]; d[j+3]=Math.min(230,a*1.25); } g.putImageData(img,0,0); }
  });
}
var S={fitted:false,map:null,L:null,mk:{},data:null,at:0,err:0,sel:null,trk:null,heat:null,heatOn:false,follow:false,filt:{},q:'',pais:'',timer:null,anim:null,list:15,dark:true,base:null,hist:null,hheat:null,ctx:null,root:null,hoySince:null};
function alive(){ return /^#\/radar/.test(location.hash) && S.root && S.root.isConnected; }
function stop(){ if(S.timer){ clearInterval(S.timer); S.timer=null; } if(S.anim){ clearInterval(S.anim); S.anim=null; } }
function F(a){ return {hex:a[0],flight:a[1],reg:a[2],type:a[3],lat:a[4],lon:a[5],alt:a[6],gs:a[7],trk:a[8],sq:a[9],seen:a[10],cat:a[11],vr:a[12],mlat:a[13],since:a[14]}; }
function fetchJSON(u,ms){ var c=('AbortController' in window)?new AbortController():null, tm=c?setTimeout(function(){ c.abort(); },ms||15000):null;
  return fetch(u,c?{signal:c.signal}:{}).then(function(r){ if(tm) clearTimeout(tm); if(!r.ok) throw new Error('HTTP '+r.status); return r.json(); }); }
function shell(tab){
  var en=EN();
  return '<div class="rd" data-noi18n>'
  +'<div class="rd-top">'+S.ctx.crumbs([[en?'Home':'Inicio','#/'],[en?'Air radar':'Radar aéreo']])
  +'<h1><span class="rd-scope" aria-hidden="true"></span>'+(en?'Air radar':'Radar aéreo')+'</h1>'
  +'<p class="sub">'+(en?'Military aircraft broadcasting their position right now, with the route each has flown.':'Aviones militares que están emitiendo su posición ahora mismo, con su recorrido.')+'</p></div>'
  +'<nav class="rd-tabs"><a href="#/radar" class="'+(tab==='live'?'on':'')+'">'+(en?'● Live':'● En directo')+'</a><a href="#/radar/dias" class="'+(tab==='dias'?'on':'')+'">'+(en?'Recent days':'Últimos días')+'</a></nav>'
  +'<div id="rd-main"></div></div>';
}
function attribution(){ return '<p class="rd-src">'+T('Aviones: <a href="https://adsb.lol" target="_blank" rel="noopener">adsb.lol</a> (licencia <a href="https://opendatacommons.org/licenses/odbl/1-0/" target="_blank" rel="noopener">ODbL 1.0</a>) y, de reserva, <a href="https://adsb.fi" target="_blank" rel="noopener">adsb.fi</a> · Mapa © <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a> · Fichas: M.A.T','Aircraft: <a href="https://adsb.lol" target="_blank" rel="noopener">adsb.lol</a> (<a href="https://opendatacommons.org/licenses/odbl/1-0/" target="_blank" rel="noopener">ODbL 1.0</a> licence) and, as backup, <a href="https://adsb.fi" target="_blank" rel="noopener">adsb.fi</a> · Map © <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a> · Fact sheets: M.A.T')+'</p>'; }
function notice(){ return '<div class="rd-note">'+T('<b>Aviso.</b> Solo aparecen los aviones que emiten su posición por ADS-B (o que se localizan por multilateración) y que capta la red pública de receptores de adsb.lol. Muchos vuelos militares llevan el transpondedor apagado o no emiten posición, así que <b>esto no es todo lo que vuela</b>. Los datos llegan con segundos o minutos de retraso, pueden tener huecos y no se garantiza que sean en tiempo real. Uso solo informativo. El tipo, la matrícula y la clasificación salen de la base de datos pública de adsb.lol y pueden contener errores; el país se deduce del bloque de direcciones ICAO asignado a cada Estado. Los recorridos de hoy los registra M.A.T a partir de esos mismos datos públicos.','<b>Notice.</b> Only aircraft that broadcast their position via ADS-B (or are located by multilateration) and are picked up by the adsb.lol public receiver network appear here. Many military flights keep their transponder off or do not broadcast a position, so <b>this is not everything that is flying</b>. Data arrive seconds or minutes late, may have gaps and are not guaranteed to be real time. For information only. Type, registration and classification come from the adsb.lol public database and may contain errors; the country is inferred from the ICAO address block assigned to each state. Today\'s routes are recorded by M.A.T from that same public data.')+'</div>'; }
function legend(){ return '<div class="rd-leg" id="rd-leg"><div>'+T('Altitud','Altitude')+'</div><div class="g" style="background:linear-gradient(90deg,#ff7a45,#ffd166,#7bdc8f,#35c9d8,#7f8cff,#d38bff)"></div><div class="ab"><span>0</span><span>20.000</span><span>40.000 ft</span></div><div class="ab" style="margin-top:2px;opacity:.85"><span>┄ '+T('tramo sin datos','gap, no data')+'</span></div></div>'; }
function liveHTML(){
  return '<div class="rd-live" id="rd-live"><span class="rd-dot" id="rd-dot"></span><span id="rd-cnt">'+T('Conectando con el radar…','Connecting to the radar…')+'</span></div>'
  +'<div class="rd-emg" id="rd-emg"></div>'
  +'<div class="rd-avl" id="rd-avl" role="status" aria-live="polite"></div>'
  +'<div class="rd-acts"><button type="button" class="rd-btn rd-act" id="rd-avb" aria-expanded="false" aria-controls="rd-av">🔔 '+T('Avisos de avistamientos','Sighting alerts')+'</button><button type="button" class="rd-btn rd-act" id="rd-shb">📤 '+T('Compartir','Share')+'</button></div>'
  +'<div class="rd-av" id="rd-av" hidden></div>'
  +'<div class="rd-bar"><input id="rd-q" type="search" enterkeyhint="search" autocomplete="off" placeholder="'+T('Indicativo, matrícula, tipo…','Callsign, registration, type…')+'" aria-label="'+T('Buscar','Search')+'"><select id="rd-pais" aria-label="'+T('País','Country')+'"><option value="">'+T('Todos los países','All countries')+'</option></select></div>'
  +'<div class="rd-chips" id="rd-chips"></div>'
  +'<div class="rd-two"><div class="rd-wrap"><div class="rd-map dark" id="rd-map"></div>'
  +'<div class="rd-mapbtns"><button type="button" class="rd-mb" id="rd-sat">'+T('Satélite','Satellite')+'</button><button type="button" class="rd-mb" id="rd-fit">'+T('Ver todos','Show all')+'</button></div>'+legend()+'</div>'
  +'<div class="rd-side" id="rd-side">'+ph()+'</div></div>'
  +'<div class="rd-body"><div class="rd-cols" id="rd-aircols"><div><div class="rd-h3"><h3>'+T('En el aire ahora','In the air now')+'</h3><span id="rd-lcnt"></span></div><ul class="rd-list" id="rd-list"></ul><div id="rd-lmore"></div></div>'
  +'<div><div class="rd-h3"><h3>'+T('Misiones más largas de hoy','Longest missions today')+'</h3><span id="rd-hoyt"></span></div><ul class="rd-list" id="rd-hoy"><li class="rd-wait">…</li></ul></div></div>'
  +notice()+attribution()+'</div>';
}
function visible(a){ var i=a._i||(a._i=info(a)); if(S.filt[i.cat]===false) return false; if(S.pais&&a._c!==S.pais) return false;
  if(S.q){ var hay=(a.flight+' '+a.reg+' '+a.type+' '+a.hex+' '+i.name+' '+cname(a._c)).toLowerCase(); if(hay.indexOf(S.q)<0) return false; } return true; }
function altCol(ft){ if(ft==null||ft<0) return '#ff7a45'; var s=[[0,'#ff7a45'],[5000,'#ffb347'],[12000,'#ffd166'],[20000,'#7bdc8f'],[28000,'#35c9d8'],[36000,'#7f8cff'],[45000,'#d38bff']]; for(var i=s.length-1;i>=0;i--) if(ft>=s[i][0]) return s[i][1]; return s[0][1]; }
function mkIcon(a,sel){ var i=a._i||(a._i=info(a)); var L=S.L, z=S.map?S.map.getZoom():3, sz=(i.cat==='helicoptero'||i.cat==='entrenamiento'||i.cat==='vip'||i.cat==='otro')?20:(i.cat==='caza'||i.cat==='ataque')?21:24; if(z>=7) sz+=4; if(sel) sz+=6;
  var emg=/^(7500|7600|7700)$/.test(a.sq||'');
  var lb=(z>=6||sel)?'<span class="lb">'+esc(a.flight||a.reg||a.hex.toUpperCase())+'</span>':'';
  return L.divIcon({className:'rd-ac'+(sel?' sel':'')+(emg?' emg':''),html:svgIcon(i.cat,a.type,sz,a.trk==null?0:a.trk)+lb,iconSize:[sz,sz],iconAnchor:[sz/2,sz/2]}); }
function render(){ if(!S.data||!S.map) return; var L=S.L, seen={}, cnt={}, n=0, pais={}, z=S.map.getZoom();
  S.data.forEach(function(a){ var i=a._i||(a._i=info(a)); cnt[i.cat]=(cnt[i.cat]||0)+1; if(a._c) pais[a._c]=(pais[a._c]||0)+1; });
  S.data.forEach(function(a){ var ok=visible(a)||S.sel===a.hex; var m=S.mk[a.hex]; seen[a.hex]=1; if(!ok){ if(m){ S.map.removeLayer(m); delete S.mk[a.hex]; } a._m=null; return; } n++;
    var sel=S.sel===a.hex;
    if(!m){ m=S.mk[a.hex]=L.marker([a.lat,a.lon],{icon:mkIcon(a,sel),keyboard:false,zIndexOffset:sel?1000:0}).addTo(S.map); m._h=a.hex; m.on('click',function(e){ if(e&&e.originalEvent) L.DomEvent.stopPropagation(e); select(this._h,true); }); m._k=''; }
    else m.setLatLng([a.lat,a.lon]);
    var key=(a.trk||0)+'|'+sel+'|'+(z>=6)+'|'+(z>=7)+'|'+a.sq+'|'+a.flight;
    if(m._k!==key){ m.setIcon(mkIcon(a,sel)); m._k=key; m.setZIndexOffset(sel?1000:0); }
    a._m=m; });
  Object.keys(S.mk).forEach(function(h){ if(!seen[h]){ S.map.removeLayer(S.mk[h]); delete S.mk[h]; } });
  var ch=document.getElementById('rd-chips'); if(ch){ ch.innerHTML=CORDER.filter(function(k){ return cnt[k]; }).map(function(k){ return '<button type="button" class="rd-chip'+(S.filt[k]===false?' off':'')+'" data-c="'+k+'"><i style="background:'+CAT[k].c+'"></i>'+(EN()?CAT[k].en:CAT[k].es)+' <span class="n">'+cnt[k]+'</span></button>'; }).join(''); }
  var ps=document.getElementById('rd-pais'); if(ps&&document.activeElement!==ps){ var cur=S.pais; var arr=Object.keys(pais).map(function(c){ return [c,cname(c),pais[c]]; }).sort(function(x,y){ return y[2]-x[2]||x[1].localeCompare(y[1]); });
    ps.innerHTML='<option value="">'+T('Todos los países','All countries')+' ('+S.data.length+')</option>'+arr.map(function(r){ return '<option value="'+r[0]+'"'+(r[0]===cur?' selected':'')+'>'+esc(r[1])+' ('+r[2]+')</option>'; }).join(''); }
  var cn=document.getElementById('rd-cnt'); if(cn) cn.innerHTML='<b>'+nf(S.data.length)+'</b> '+T('aviones militares emitiendo ahora','military aircraft broadcasting now')+' <span class="u">· '+nf(S.data.filter(function(a){ return a.alt==null||a.alt>=0; }).length)+' '+T('en el aire','in the air')+'</span>'+(n!==S.data.length?' <span class="u">· '+nf(n)+' '+T('con tus filtros','with your filters')+'</span>':'')+' <span class="u" id="rd-age"></span>';
  ageTxt();
  var dot=document.getElementById('rd-dot'); if(dot) dot.className='rd-dot'+(S.err>2?' off':'');
  var em=S.data.filter(function(a){ return /^(7500|7600|7700)$/.test(a.sq||''); }), ee=document.getElementById('rd-emg');
  if(ee){ if(em.length){ ee.style.display='block'; ee.innerHTML='⚠ '+em.map(function(a){ var w={7700:T('emergencia','emergency'),7600:T('fallo de radio','radio failure'),7500:T('interferencia ilícita','unlawful interference')}[a.sq]; return '<a href="#" data-h="'+a.hex+'" style="color:#fff">'+esc(a.flight||a.reg||a.hex.toUpperCase())+'</a> '+T('transmite el código','is squawking')+' '+a.sq+' ('+w+')'; }).join(' · '); } else ee.style.display='none'; }
  list();
  if(S.sel) panelLive(false);
  try{ if(!AV.ct||AV.ctDone) avCheck(); if(AV.open&&S.sel!==AV.lsel){ AV.lsel=S.sel; avPanel(); } }catch(e){ if(window.console) console.warn('avisos',e); }
}
function ageTxt(){ var ag=document.getElementById('rd-age'); if(!ag||!S.at) return; var age=Math.max(0,Math.round(Date.now()/1000-S.at)); ag.textContent='· '+T('actualizado ','updated ')+(age<90?T('hace '+age+' s',age+' s ago'):T('a las ','at ')+hhmm(S.at)); }
function list(){ var ul=document.getElementById('rd-list'); if(!ul||!S.data) return; var v=S.data.filter(visible).sort(function(x,y){ return (y.alt==null?-2:y.alt)-(x.alt==null?-2:x.alt); });
  var lc=document.getElementById('rd-lcnt'); if(lc) lc.textContent=nf(v.length)+' '+T('aviones','aircraft');
  ul.innerHTML=v.slice(0,S.list).map(function(a){ var i=a._i; return '<li><a href="#" data-h="'+a.hex+'"><span class="i">'+svgIcon(i.cat,a.type,22,45)+'</span><span class="m"><b>'+esc(a.flight||a.reg||a.hex.toUpperCase())+'</b><span>'+cflag(a._c)+' '+esc(i.name)+'</span></span><span class="v">'+(a.alt!=null&&a.alt<0?T('En tierra','On ground'):(a.alt==null?'—':nf(a.alt)+' ft'))+'<small>'+(a.gs==null?'':nf(a.gs*1.852)+' km/h')+'</small></span></a></li>'; }).join('')||'<li class="rd-wait">'+T('Ningún avión con estos filtros.','No aircraft match these filters.')+'</li>';
  var mo=document.getElementById('rd-lmore'); if(mo) mo.innerHTML=v.length>S.list?'<button type="button" class="rd-more" id="rd-more">'+T('Ver más','Show more')+' ('+(v.length-S.list)+')</button>':''; }
function poll(){ if(!alive()){ stop(); return; } if(document.hidden&&S.data&&!avActive()) return;
  fetchJSON(DATA+'/radar_mil.json?t='+Math.floor(Date.now()/60000),20000).then(function(j){ if(!alive()) return; if(!j||!j.ac) throw new Error('bad');
    var prev={}; (S.data||[]).forEach(function(a){ prev[a.hex]=a; });
    S.data=j.ac.map(function(r){ var a=F(r); a._c=iso(a.hex,a.reg); var p=prev[a.hex]; if(p&&p._i&&p.type===a.type) a._i=p._i; a._t=j.now-(a.seen||0); a._pts=(p&&p._pts)||[]; var last=a._pts[a._pts.length-1]; if(!last||last[1]!==a.lat||last[2]!==a.lon) a._pts.push([a._t,a.lat,a.lon,a.alt,a.gs]); if(a._pts.length>3000) a._pts.shift(); return a; });
    S.at=j.now; S.err=0; render();
    if(!S.fitted&&!S.sel&&S.map){ S.fitted=true; var v0=S.data.filter(function(a){ return a.alt==null||a.alt>=0; }); if(v0.length>3) S.map.fitBounds(S.L.latLngBounds(v0.map(function(a){ return [a.lat,a.lon]; })),{padding:[16,16],maxZoom:4}); }
    if(S.sel&&S.trk&&S.trk.h===S.sel){ var a=find(S.sel); if(a&&S.trk.cur&&S.trk.cur.length){ var lp=S.trk.cur[S.trk.cur.length-1]; if(a._t-lp[0]>=20&&a._t-lp[0]<1800){ S.trk.cur.push([a._t,a.lat,a.lon,a.alt,a.gs]); drawTrack(S.trk.cur,true); trackBox(); } } }
  }).catch(function(){ S.err++; var cn=document.getElementById('rd-cnt'); if(cn&&!S.data) cn.textContent=T('No se pudieron cargar los datos de aviones. Reintentando…','Could not load the aircraft data. Retrying…'); var dot=document.getElementById('rd-dot'); if(dot&&S.err>2) dot.className='rd-dot off'; }); }
function animate(){ if(!alive()){ stop(); return; } if(!S.data||!S.map) return; var now=Date.now()/1000, r=Math.PI/180; S.data.forEach(function(a){ if(!a._m||a.gs==null||a.trk==null||(a.alt!=null&&a.alt<0)||a.gs<40) return; var dt=Math.min(45,now-a._t); if(dt<=0) return; var km=a.gs*1.852*dt/3600;
    var la=a.lat+km/111.2*Math.cos(a.trk*r), lo=a.lon+km/(111.2*Math.max(.2,Math.cos(a.lat*r)))*Math.sin(a.trk*r); a._m.setLatLng([la,lo]); if(S.sel===a.hex&&S.follow) S.map.panTo([la,lo],{animate:false}); });
  ageTxt(); }
function find(h){ if(!S.data) return null; for(var i=0;i<S.data.length;i++) if(S.data[i].hex===h) return S.data[i]; return null; }
function select(h,fromMap){ S.fromMap=!!fromMap; S.sel=h; S.follow=false; S.trk=null; if(location.hash!=='#/radar?h='+h){ try{ history.replaceState(history.state,'','#/radar?h='+h); }catch(e){} }
  drawTrack(null); render();
  var sd=document.getElementById('rd-side'); if(!sd) return;
  sd.innerHTML='<div class="rd-pan" id="rd-pan"></div>'; panelLive(true);
  if(window.innerWidth<980&&fromMap){ setTimeout(function(){ var p=document.getElementById('rd-pan'); if(p) p.scrollIntoView({behavior:'smooth',block:'start'}); },80); }
  loadTrack(h); }
function ph(){ return '<div class="rd-ph0">'+T('Toca un avión del mapa para ver su ficha y el recorrido que ha hecho desde que encendió el transpondedor.','Tap an aircraft on the map to see its fact sheet and the route it has flown since switching on its transponder.')+'</div>'; }
function unselect(){ S.sel=null; S.follow=false; S.trk=null; drawTrack(null); try{ history.replaceState(history.state,'','#/radar'); }catch(e){} var sd=document.getElementById('rd-side'); if(sd) sd.innerHTML=ph(); render(); }
function kp(lbl,val,sub){ return '<div><small>'+lbl+'</small><b>'+val+'</b><span>'+(sub||'&nbsp;')+'</span></div>'; }
function fichaCard(i){ if(!i||!i.f) return ''; var f=i.f, th=f.img&&(f.img.th||f.img.src);
  var specs=[]; if(f.vel) specs.push(T('Vel. máx. ','Top speed ')+nf(f.vel)+' km/h'); if(f.alc) specs.push(T('Alcance ','Range ')+nf(f.alc)+' km'); if(f.techo) specs.push(T('Techo ','Ceiling ')+nf(f.techo)+' m');
  return '<div class="rd-sec">'+T('Ficha M.A.T','M.A.T fact sheet')+'</div><a class="rd-fi" href="#/a/'+f.id+'">'+(th?'<img src="'+esc(th)+'" alt="" loading="lazy">':'')+'<div style="min-width:0"><div class="n">'+esc(f.n)+'</div><div class="r">'+esc(f.rol||'')+(specs.length?'<br>'+specs.join(' · '):'')+'</div><div class="go">'+T('Ver ficha M.A.T ›','View M.A.T fact sheet ›')+'</div></div></a>'; }
function compass(d){ var es=['N','NNE','NE','ENE','E','ESE','SE','SSE','S','SSO','SO','OSO','O','ONO','NO','NNO'], en=['N','NNE','NE','ENE','E','ESE','SE','SSE','S','SSW','SW','WSW','W','WNW','NW','NNW']; return (EN()?en:es)[Math.round(d/22.5)%16]; }
function headHTML(a,i){ var c=CAT[i.cat]||CAT.otro, cc=a._c||iso(a.hex,i.reg);
  return '<div class="rd-ph"><div class="rd-pi">'+svgIcon(i.cat,i.typ,36,0)+'</div><div style="min-width:0;flex:1"><h2>'+esc(a.flight||i.reg||String(a.hex).toUpperCase())+'</h2><div class="ty">'+esc(i.name)+'</div><div class="co"><span class="rd-cat" style="background:'+c.c+'">'+(EN()?c.en:c.es)+'</span>'+cflag(cc)+' '+esc(cname(cc))+'</div></div><button type="button" class="rd-x" id="rd-close" aria-label="'+T('Cerrar','Close')+'">×</button></div>'; }
function dlHTML(a,i){ var r=[]; r.push([T('Indicativo','Callsign'),a.flight||'—']); r.push([T('Matrícula / serial','Registration / serial'),i.reg||'—']); r.push([T('Código ICAO del tipo','ICAO type code'),i.typ||'—']); if(i.desc) r.push([T('Modelo (base de datos)','Model (database)'),prettyDesc(i.desc)]);
  r.push([T('Dirección ICAO','ICAO address'),String(a.hex).toUpperCase()]); r.push([T('País (bloque ICAO)','Country (ICAO block)'),cname(a._c||iso(a.hex,i.reg))]); if(i.op) r.push([T('Operador registrado','Registered operator'),prettyDesc(i.op)]);
  if(i.d7) r.push([T('Últimos 7 días','Last 7 days'),T(i.d7+(i.d7===1?' día':' días')+' en el aire, '+nf(i.h7,1)+' h de vuelo',i.d7+(i.d7===1?' day':' days')+' airborne, '+nf(i.h7,1)+' flight hours')]);
  return '<dl class="rd-dl">'+r.map(function(x){ return '<dt>'+esc(x[0])+'</dt><dd>'+esc(x[1])+'</dd>'; }).join('')+'</dl>'; }
function panelLive(first){ var el=document.getElementById('rd-pan'); if(!el) return; var a=find(S.sel);
  if(!a){ if(first){ var stub={hex:S.sel,flight:'',reg:'',type:''}; var i0=info(stub); stub._c=iso(S.sel,i0.reg); el.innerHTML=headHTML(stub,i0)+'<p class="rd-note" style="margin-top:12px">'+T('Este avión no está emitiendo su posición ahora mismo. Abajo tienes su último recorrido registrado, si lo hay.','This aircraft is not broadcasting its position right now. Its last recorded route is shown below, if there is one.')+'</p><div class="rd-sec">'+T('Recorrido','Route')+'</div><div id="rd-trkbox"></div>'+fichaCard(i0)+'<div class="rd-sec">'+T('Datos del avión','Aircraft data')+'</div>'+dlHTML(stub,i0); var x=document.getElementById('rd-close'); if(x) x.onclick=unselect; }
    else if(!el.getAttribute('data-gone')){ el.setAttribute('data-gone','1'); var k=document.getElementById('rd-kp'); if(k) k.outerHTML='<p class="rd-note" style="margin-top:12px">'+T('Ha dejado de emitir (transpondedor apagado, aterrizaje o fuera de cobertura).','It has stopped broadcasting (transponder off, landed or out of coverage).')+'</p>'; }
    return; }
  var i=a._i||(a._i=info(a));
  if(first||!document.getElementById('rd-kp')){ el.removeAttribute('data-gone'); el.innerHTML=headHTML(a,i)+'<div class="rd-kp" id="rd-kp"></div><div class="rd-sec">'+T('Recorrido desde que encendió el transpondedor','Route since the transponder came on')+'</div><div id="rd-trkbox"><div class="rd-trk"><div class="ln">'+T('Cargando su recorrido…','Loading its route…')+'</div></div></div>'+fichaCard(i)+'<div class="rd-sec">'+T('Datos del avión','Aircraft data')+'</div>'+dlHTML(a,i); var x2=document.getElementById('rd-close'); if(x2) x2.onclick=unselect; if(S.trk) trackBox(); }
  var alt=a.alt!=null&&a.alt<0?T('En tierra','On ground'):(a.alt==null?'—':nf(a.alt)+' ft'), altm=a.alt>0?nf(a.alt*0.3048)+' m':'';
  var vr=a.vr==null?'—':(Math.abs(a.vr)<200?T('Nivelado','Level'):(a.vr>0?'↑ ':'↓ ')+nf(Math.abs(a.vr))+' ft/min');
  var sqn={7700:T('EMERGENCIA','EMERGENCY'),7600:T('Fallo de radio','Radio failure'),7500:T('Interferencia ilícita','Unlawful interference')}[a.sq]||'';
  var k2=document.getElementById('rd-kp'); if(k2) k2.innerHTML=kp(T('Altitud','Altitude'),alt,altm)+kp(T('Velocidad','Speed'),a.gs==null?'—':nf(a.gs*1.852)+' km/h',a.gs==null?'':nf(a.gs)+' kt')+kp(T('Rumbo','Heading'),a.trk==null?'—':a.trk+'°',a.trk==null?'':compass(a.trk))
   +kp(T('Vertical','Vertical'),vr,'')+kp('Squawk',esc(a.sq||'—'),sqn)+kp(T('Señal','Signal'),a.mlat?'MLAT':'ADS-B',T('hace '+(a.seen||0)+' s',(a.seen||0)+' s ago'));
}
function sessionsOf(p,gap){ var out=[], cur=[]; for(var i=0;i<p.length;i++){ if(cur.length&&p[i][0]-cur[cur.length-1][0]>gap){ out.push(cur); cur=[]; } cur.push(p[i]); } if(cur.length) out.push(cur); return out; }
function loadTrack(h){ var sh=String(h).slice(-1).toLowerCase(); if(!/[0-9a-f]/.test(sh)) sh='0'; fetchJSON(DATA+'/radar_tracks_'+sh+'.json?t='+Math.floor(Date.now()/60000),20000).catch(function(){ return null; }).then(function(j){ if(S.sel!==h||!alive()) return; var a=find(h); if(j&&j.p) j={p:j.p[h]||[],gap:j.gap};
  var pts=(j&&j.p)||[], gap=(j&&j.gap)||1800, mine=(a&&a._pts)||[]; var all=pts.concat(mine.map(function(p){ return [p[0],p[1],p[2],p[3],p[4]]; }));
  all=all.filter(function(p){ return p[3]==null||p[3]>=0; }).sort(function(x,y){ return x[0]-y[0]; }); var ded=[]; all.forEach(function(p){ var l=ded[ded.length-1]; if(!l||p[0]-l[0]>=10) ded.push(p); });
  var ss=sessionsOf(ded,gap); S.trk={h:h,all:ded,ss:ss,cur:ss.length?ss[ss.length-1]:[]}; drawTrack(S.trk.cur); trackBox(); if(S.trk.cur.length>2&&(!a||!S.fromMap)&&(S.trk.cur[S.trk.cur.length-1][0]-S.trk.cur[0][0])>600) fitTrack(true); }); }
function trackBox(){ var el=document.getElementById('rd-trkbox'); if(!el||!S.trk) return; var t=S.trk, cur=t.cur, a=find(t.h);
  if(!cur||cur.length<2){ el.innerHTML='<div class="rd-trk"><div class="ln">'+T('Aún no hay recorrido guardado de este avión: M.A.T empieza a registrar su ruta en cuanto aparece en el radar. Vuelve en unos minutos y verás la línea.','No route saved for this aircraft yet: M.A.T starts recording its route as soon as it shows up on the radar. Come back in a few minutes to see the line.')+'</div></div>'; return; }
  var t0=cur[0][0], t1=cur[cur.length-1][0], liveNow=a&&(Date.now()/1000-t1)<900, km=0, mx=0; for(var i=1;i<cur.length;i++) km+=hav(cur[i-1][1],cur[i-1][2],cur[i][1],cur[i][2]); cur.forEach(function(p){ if(p[3]>mx) mx=p[3]; });
  var since=S.hoySince, partial=since&&(t0-since)<300;
  var other=t.ss.filter(function(s){ return s!==cur&&s.length>1; });
  el.innerHTML='<div class="rd-trk"><div class="big">'+(t1-t0<120?T('Recién detectado','Just detected'):hm(t1-t0))+' <small>'+(t1-t0<120?'':liveNow?T('en el aire, y sigue','airborne, and counting'):T('en el aire','airborne'))+'</small></div>'
   +'<div class="ln">'+T('Primera señal ','First signal ')+'<b>'+hhmm(t0)+'</b>'+(new Date(t0*1000).toDateString()!==new Date().toDateString()?' ('+dshort(t0)+')':'')+' · '+T('última ','last ')+'<b>'+hhmm(t1)+'</b></div>'
   +'<div class="ln">'+T('Distancia ≈ ','Distance ≈ ')+'<b>'+nf(km)+' km</b> · '+T('altitud máx. ','max altitude ')+'<b>'+nf(mx)+' ft</b></div>'
   +(partial?'<div class="ln" style="font-size:12px">* '+T('M.A.T registra recorridos desde las ','M.A.T has been recording routes since ')+hhmm(since)+(new Date(since*1000).toDateString()!==new Date().toDateString()?' ('+dshort(since)+')':'')+T('; puede que llevara más tiempo volando.','; it may have been flying for longer.')+'</div>':'')
   +profile(cur)
   +'<div class="rd-btns"><button type="button" class="rd-btn" id="rd-tfit">'+T('Ver recorrido entero','Show whole route')+'</button><button type="button" class="rd-btn'+(S.heatOn?' on':'')+'" id="rd-theat">'+T('Mapa de calor','Heat map')+'</button>'+(a?'<button type="button" class="rd-btn'+(S.follow?' on':'')+'" id="rd-tfol">'+T('Seguir','Follow')+'</button>':'')+'<button type="button" class="rd-btn" id="rd-share">'+T('Compartir','Share')+'</button></div>'
   +(other.length?'<div class="ln" style="margin-top:8px">'+T('Otros vuelos registrados (36 h): ','Other recorded flights (36 h): ')+other.slice(-4).reverse().map(function(s){ return '<a href="#" class="rd-oldss" data-k="'+t.ss.indexOf(s)+'" style="color:var(--rg)">'+(new Date(s[0][0]*1000).toDateString()!==new Date().toDateString()?dshort(s[0][0])+' ':'')+hhmm(s[0][0])+'–'+hhmm(s[s.length-1][0])+'</a>'; }).join(' · ')+(cur!==t.ss[t.ss.length-1]?' · <a href="#" class="rd-oldss" data-k="'+(t.ss.length-1)+'" style="color:var(--rg)">'+T('el último','latest')+'</a>':'')+'</div>':'')
   +'</div>';
  var b1=document.getElementById('rd-tfit'); if(b1) b1.onclick=fitTrack;
  var b2=document.getElementById('rd-theat'); if(b2) b2.onclick=function(){ S.heatOn=!S.heatOn; drawTrack(S.trk.cur); trackBox(); };
  var b3=document.getElementById('rd-tfol'); if(b3) b3.onclick=function(){ S.follow=!S.follow; b3.classList.toggle('on',S.follow); var x=find(t.h); if(S.follow&&x&&x._m) S.map.setView(x._m.getLatLng(),Math.max(S.map.getZoom(),7)); };
  var b4=document.getElementById('rd-share'); if(b4) b4.onclick=function(){ var u=location.origin+location.pathname+'#/radar?h='+t.h, ttl=(a&&(a.flight||a.reg))||t.h.toUpperCase(); if(navigator.share){ navigator.share({title:'M.A.T · '+T('Radar aéreo','Air radar')+' · '+ttl,url:u}).catch(function(){}); } else if(navigator.clipboard){ navigator.clipboard.writeText(u).then(function(){ b4.textContent=T('Enlace copiado ✓','Link copied ✓'); }).catch(function(){}); } };
  [].slice.call(el.querySelectorAll('.rd-oldss')).forEach(function(x){ x.onclick=function(e){ e.preventDefault(); var s=S.trk.ss[+x.getAttribute('data-k')]; if(!s) return; S.trk.cur=s; drawTrack(s); fitTrack(); trackBox(); }; });
}
function profile(cur){ var W=320,H=64; var t0=cur[0][0], t1=cur[cur.length-1][0], d=Math.max(1,t1-t0), mx=1; cur.forEach(function(p){ if(p[3]>mx) mx=p[3]; }); mx=Math.max(mx,5000);
  var path='M'+cur.map(function(p){ return ((p[0]-t0)/d*W).toFixed(1)+' '+(H-14-Math.max(0,p[3]||0)/mx*(H-26)).toFixed(1); }).join('L');
  return '<svg class="rd-prof" viewBox="0 0 '+W+' '+H+'" aria-label="'+T('Perfil de altitud','Altitude profile')+'"><defs><linearGradient id="rdpg" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#ff7a45"/><stop offset=".5" stop-color="#7bdc8f"/><stop offset="1" stop-color="#7f8cff"/></linearGradient></defs><path d="'+path+'L'+W+' '+(H-14)+'L0 '+(H-14)+'Z" fill="rgba(214,178,94,.10)"/><path d="'+path+'" fill="none" stroke="url(#rdpg)" stroke-width="2"/><text x="2" y="9" fill="#9aa0a6" font-size="9">'+nf(mx)+' ft</text><text x="2" y="'+(H-2)+'" fill="#9aa0a6" font-size="9">'+hhmm(t0)+'</text><text x="'+(W-2)+'" y="'+(H-2)+'" fill="#9aa0a6" font-size="9" text-anchor="end">'+hhmm(t1)+'</text></svg>'; }
var TRL=null;
function drawTrack(cur,keep){ var L=S.L, map=S.map; if(!map||!L) return; if(TRL){ map.removeLayer(TRL); TRL=null; } if(S.heat){ map.removeLayer(S.heat); S.heat=null; } var lg=document.getElementById('rd-leg'); if(lg) lg.style.display='none';
  if(!cur||cur.length<2) return; TRL=L.layerGroup();
  var seg=[], col=null;
  function flush(){ if(seg.length>1){ L.polyline(seg,{color:'#000',weight:6,opacity:.45,interactive:false}).addTo(TRL); L.polyline(seg,{color:col,weight:3,opacity:.95,interactive:false}).addTo(TRL); } }
  for(var i=0;i<cur.length;i++){ var c=altCol(cur[i][3]), ll=[cur[i][1],cur[i][2]];
    if(i&&cur[i][0]-cur[i-1][0]>900){ flush(); seg=[]; L.polyline([[cur[i-1][1],cur[i-1][2]],ll],{color:'#c9ced3',weight:1.5,opacity:.7,dashArray:'4 6',interactive:false}).addTo(TRL); }
    else if(col&&c!==col&&seg.length){ seg.push(ll); flush(); seg=[seg[seg.length-1]]; }
    if(!seg.length||seg[seg.length-1]!==ll) seg.push(ll); col=c; }
  flush();
  L.circleMarker([cur[0][1],cur[0][2]],{radius:5,color:'#fff',weight:2,fillColor:'#3ddc84',fillOpacity:1}).bindTooltip(T('Primera señal ','First signal ')+hhmm(cur[0][0]),{direction:'top'}).addTo(TRL);
  TRL.addTo(map); if(lg) lg.style.display='block';
  if(S.heatOn){ var HL=makeHeat(L); S.heat=new HL(cur.map(function(p){ return [p[1],p[2],1]; }),{r:9,blur:12,k:0.35}).addTo(map); } }
function fitTrack(noScroll){ if(!S.trk||!S.trk.cur||S.trk.cur.length<2) return; var b=S.L.latLngBounds(S.trk.cur.map(function(p){ return [p[1],p[2]]; })); S.map.fitBounds(b,{padding:[30,30],maxZoom:9}); if(noScroll!==true&&window.innerWidth<980){ var m=document.getElementById('rd-map'); if(m) m.scrollIntoView({behavior:'smooth',block:'start'}); } }
function loadHoy(){ fetchJSON(DATA+'/radar_hoy.json?t='+Math.floor(Date.now()/60000),20000).then(function(j){ if(!alive()) return; S.hoySince=j.since; if(S.trk) trackBox(); var ul=document.getElementById('rd-hoy'); if(!ul) return; var now=j.now;
    var tt=document.getElementById('rd-hoyt'); if(tt) tt.textContent=j.since?T('registro de M.A.T desde ','M.A.T record since ')+hhmm(j.since)+(new Date(j.since*1000).toDateString()!==new Date().toDateString()?' ('+dshort(j.since)+')':''):'';
    var rows=(j.top||[]).filter(function(r){ return !/^HBAL/.test(r[1]||''); }).slice(0,10);
    if(!rows.length){ ul.innerHTML='<li class="rd-wait">'+T('Aún no hay datos suficientes de hoy.','Not enough data for today yet.')+'</li>'; return; }
    loadDB().then(function(){ if(!alive()) return; ul.innerHTML=rows.map(function(r){ var a={hex:r[0],flight:r[1],reg:r[2],type:r[3]}; var i=info(a), c=iso(r[0],i.reg), on=now-r[5]<900;
      return '<li><a href="#" data-h="'+r[0]+'"><span class="i">'+svgIcon(i.cat,i.typ,22,45)+'</span><span class="m"><b>'+esc(r[1]||i.reg||r[0].toUpperCase())+'</b><span>'+cflag(c)+' '+esc(i.name)+'</span></span><span class="v"><b>'+hm(r[5]-r[4])+'</b><small>'+(on?T('sigue en el aire','still airborne'):hhmm(r[4])+'–'+hhmm(r[5]))+'</small></span></a></li>'; }).join(''); });
  }).catch(function(){ var ul=document.getElementById('rd-hoy'); if(ul) ul.innerHTML='<li class="rd-wait">'+T('No disponible ahora mismo.','Not available right now.')+'</li>'; }); }
function setBase(){ var L=S.L; if(S.base) S.map.removeLayer(S.base); var m=document.getElementById('rd-map'), sat=!S.dark;
  S.base=sat?L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',{maxZoom:18,crossOrigin:'anonymous',attribution:'Imagery © <a href="https://www.esri.com" target="_blank" rel="noopener">Esri</a>, Maxar, Earthstar Geographics · '+T('Datos','Data')+': <a href="https://adsb.lol" target="_blank" rel="noopener">adsb.lol</a> (ODbL)'}):L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:18,crossOrigin:'anonymous',attribution:'© <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a> · '+T('Datos','Data')+': <a href="https://adsb.lol" target="_blank" rel="noopener">adsb.lol</a> (ODbL)'});
  S.base.addTo(S.map); if(m) m.classList.toggle('dark',!sat); var b=document.getElementById('rd-sat'); if(b) b.classList.toggle('on',sat); }
function initMap(id,center,zoom){ var L=S.L; var map=L.map(id,{zoomControl:true,worldCopyJump:true,minZoom:window.innerWidth>=700?2:1,maxZoom:18}).setView(center,zoom);
  map.attributionControl.setPrefix('<a href="https://leafletjs.com" target="_blank" rel="noopener">Leaflet</a>'); return map; }
function pickFromList(e){ var a=e.target.closest('a[data-h]'); if(!a) return; e.preventDefault(); var h=a.getAttribute('data-h'); var x=find(h); select(h,false); if(x&&S.map) S.map.setView([x.lat,x.lon],Math.max(S.map.getZoom(),6)); var m=document.getElementById('rd-map'); if(m&&window.innerWidth<980) m.scrollIntoView({behavior:'smooth',block:'start'}); }
function live(){ var main=document.getElementById('rd-main'); main.innerHTML=liveHTML();
  leaflet().then(function(L){ if(!alive()) return; S.L=L; S.map=initMap('rd-map',[40,-15],window.innerWidth>=980?3:2); S.mk={}; setBase();
    S.map.on('zoomend',render);
    document.getElementById('rd-sat').onclick=function(){ S.dark=!S.dark; setBase(); };
    document.getElementById('rd-fit').onclick=function(){ var v=(S.data||[]).filter(visible); if(!v.length) return; S.map.fitBounds(L.latLngBounds(v.map(function(a){ return [a.lat,a.lon]; })),{padding:[20,20],maxZoom:8}); };
    var q=document.getElementById('rd-q'); q.oninput=function(){ S.q=q.value.trim().toLowerCase(); render(); };
    document.getElementById('rd-pais').onchange=function(e){ S.pais=e.target.value; render(); };
    document.getElementById('rd-chips').onclick=function(e){ var b=e.target.closest('.rd-chip'); if(!b) return; var c=b.getAttribute('data-c'); var only=Object.keys(S.filt).length===0; if(only){ CORDER.forEach(function(k){ S.filt[k]=(k===c); }); } else { S.filt[c]=S.filt[c]===false; if(CORDER.every(function(k){ return S.filt[k]!==false; })||CORDER.every(function(k){ return S.filt[k]===false; })) S.filt={}; } render(); };
    xCss(); avInit(); document.getElementById('rd-shb').onclick=shOpen;
    document.getElementById('rd-list').onclick=pickFromList; document.getElementById('rd-hoy').onclick=pickFromList; document.getElementById('rd-emg').onclick=pickFromList;
    document.getElementById('rd-lmore').onclick=function(e){ if(e.target.id==='rd-more'){ S.list+=30; list(); } };
    loadDB().then(function(){ if(S.data){ S.data.forEach(function(a){ a._i=null; }); render(); } });
    stop(); poll(); S.timer=setInterval(poll,60000); S.anim=setInterval(animate,1000); loadHoy(); setTimeout(function(){ if(alive()) loadHoy(); },120000);
    var want=(location.hash.match(/[?&]h=(~?[0-9a-f]{6})/i)||[])[1]; if(want){ want=want.toLowerCase(); var tries=0; (function w(){ if(!alive()) return; if(S.data||tries>25){ var x=find(want); select(want,false); if(x) S.map.setView([x.lat,x.lon],6); return; } tries++; setTimeout(w,300); })(); }
  }).catch(function(){ main.innerHTML='<p class="rd-wait">'+T('No se pudo cargar el mapa.','Could not load the map.')+'</p>'; });
}
function dias(){ var main=document.getElementById('rd-main'); main.innerHTML='<p class="rd-wait">'+T('Cargando los últimos días…','Loading recent days…')+'</p>';
  Promise.all([leaflet(),window.MAT_GET('radar_hist.json.gz'),loadDB()]).then(function(z){ if(!alive()) return; var L=S.L=z[0], H=S.hist=z[1];
    var d0=H.days[0], d1=H.days[H.days.length-1];
    main.innerHTML='<div class="rd-live"><span>'+T('Datos del ','Data from ')+'<b style="font-size:15px">'+dlong(d0)+'</b>'+T(' al ',' to ')+'<b style="font-size:15px">'+dlong(d1)+'</b> <span class="u">(UTC)</span></span></div>'
     +'<div class="rd-kpis"><div><b>'+nf(H.tot.ac)+'</b><small>'+T('aviones militares distintos','different military aircraft')+'</small></div><div><b>'+nf(H.tot.hours)+'</b><small>'+T('horas de vuelo','flight hours')+'</small></div><div><b>'+nf(H.tot.sess)+'</b><small>'+T('vuelos','flights')+'</small></div></div>'
     +'<div class="rd-chips" id="rd-hc"><button type="button" class="rd-chip" data-m="all"><i style="background:linear-gradient(90deg,#7b3fd1,#ff8a3d)"></i>'+T('Todo el tráfico militar','All military traffic')+'</button><button type="button" class="rd-chip off" data-m="isr"><i style="background:#c39bff"></i>'+T('Vigilancia, AWACS, cisternas y drones','Surveillance, AWACS, tankers & drones')+'</button></div>'
     +'<div class="rd-two"><div class="rd-wrap"><div class="rd-map dark" id="rd-map"></div><div class="rd-mapbtns"><button type="button" class="rd-mb" id="rd-sat">'+T('Satélite','Satellite')+'</button><button type="button" class="rd-mb on" id="rd-hon">'+T('Calor','Heat')+'</button></div>'+legend()+'</div>'
     +'<div class="rd-side" id="rd-side"><div class="rd-ph0">'+T('El mapa de calor muestra por dónde han volado estos días los aviones militares que emitían su posición: cuanto más claro, más horas de vuelo. Toca una misión de la lista para ver su recorrido completo.','The heat map shows where military aircraft broadcasting their position flew over these days: the brighter, the more flight hours. Tap a mission in the list to see its full route.')+'</div></div></div>'
     +'<div class="rd-body"><div class="rd-h3"><h3>'+T('Récords de estos días','Records of these days')+'</h3><span>'+T('la misión más larga de cada tipo','the longest mission of each kind')+'</span></div><div class="rd-rec" id="rd-rec"></div><div class="rd-h3"><h3>'+T('Misiones más largas','Longest missions')+'</h3><span>'+T('horas seguidas en el aire','hours in a row in the air')+'</span></div><div class="rd-chips" id="rd-mc" style="padding-left:0;padding-right:0"></div><ul class="rd-list" id="rd-mis"></ul><div id="rd-mmore"></div>'
     +'<div class="rd-cols"><div><div class="rd-h3"><h3>'+T('Tipos con más horas de vuelo','Types with most flight hours')+'</h3></div><div id="rd-types"></div></div>'
     +'<div><div class="rd-h3"><h3>'+T('Dónde se ha volado más','Where they flew most')+'</h3><span>'+T('horas sobre cada país','hours over each country')+'</span></div><div id="rd-zones"></div></div></div>'
     +'<div class="rd-cols"><div><div class="rd-h3"><h3>'+T('Por categoría','By category')+'</h3><span>'+T('horas de vuelo','flight hours')+'</span></div><div id="rd-cats"></div></div>'
     +'<div><div class="rd-h3"><h3>'+T('Aviones militares por día','Military aircraft per day')+'</h3></div><div class="rd-days" id="rd-days"></div></div></div>'
     +notice()+'<p class="rd-src">'+T('Fuente: volcados diarios de todo el cielo de adsb.lol (globe_history, licencia ODbL 1.0), procesados por M.A.T. Una misión es el tiempo seguido en el aire sin perder la señal más de 30 minutos. Generado el ','Source: adsb.lol daily whole-sky dumps (globe_history, ODbL 1.0 licence), processed by M.A.T. A mission is continuous time in the air without losing the signal for more than 30 minutes. Built on ')+esc((H.built||'').replace('T',' ').replace('Z',' UTC'))+'.</p>'+attribution()+'</div>';
    S.map=initMap('rd-map',[38,0],window.innerWidth>=980?3:2); setBase();
    document.getElementById('rd-sat').onclick=function(){ S.dark=!S.dark; setBase(); };
    var HL=makeHeat(L), cell=H.cell, mode='all', mxA=0, mxI=0; H.heat.forEach(function(c){ if(c[2]>mxA) mxA=c[2]; if(c[3]>mxI) mxI=c[3]; });
    function hpts(m){ var out=[]; H.heat.forEach(function(c){ var w=m==='all'?c[2]:c[3]; if(w>0) out.push([(c[0]+.5)*cell,(c[1]+.5)*cell,w]); }); return out; }
    S.hheat=new HL(hpts('all'),{r:6,blur:6,coarse:true,k:0.45,pw:1.8}).addTo(S.map); var hon=true;
    document.getElementById('rd-hon').onclick=function(){ hon=!hon; this.classList.toggle('on',hon); if(hon) S.hheat.addTo(S.map); else S.map.removeLayer(S.hheat); };
    document.getElementById('rd-hc').onclick=function(e){ var b=e.target.closest('.rd-chip'); if(!b) return; mode=b.getAttribute('data-m'); [].slice.call(this.children).forEach(function(x){ x.classList.toggle('off',x!==b); }); S.hheat.setData(hpts(mode)); if(!hon){ hon=true; S.hheat.addTo(S.map); document.getElementById('rd-hon').classList.add('on'); } };
    var mc={}; H.mis.forEach(function(m){ m._i=info({hex:m.h,type:m.t,reg:m.r,flight:m.f}); if(m._i.cat==='otro'&&m.c&&CAT[m.c]) m._i.cat=m.c; mc[m._i.cat]=(mc[m._i.cat]||0)+1; });
    var mf='', nshow=12;
    function mlist(){ var arr=H.mis.filter(function(m){ return !mf||m._i.cat===mf; }).sort(function(x,y){ return (y.t1-y.t0)-(x.t1-x.t0); });
      document.getElementById('rd-mc').innerHTML='<button type="button" class="rd-chip'+(mf?' off':'')+'" data-c="">'+T('Todas','All')+'</button>'+CORDER.filter(function(k){ return mc[k]; }).map(function(k){ return '<button type="button" class="rd-chip'+(mf===k?'':' off')+'" data-c="'+k+'"><i style="background:'+CAT[k].c+'"></i>'+(EN()?CAT[k].en:CAT[k].es)+' <span class="n">'+mc[k]+'</span></button>'; }).join('');
      document.getElementById('rd-mis').innerHTML=arr.slice(0,nshow).map(function(m){ var c=iso(m.h,m.r), zz=(m.z||[]).slice(0,3).map(cname).join(', ');
        return '<li><a href="#" data-mi="'+H.mis.indexOf(m)+'"><span class="i">'+svgIcon(m._i.cat,m.t,22,45)+'</span><span class="m"><b>'+esc(m.f||m.r||m.h.toUpperCase())+' <small style="color:var(--mu);font-weight:400;font-size:12.5px">· '+esc(m._i.name)+'</small></b><span>'+cflag(c)+' '+esc(cname(c))+(zz?' · '+T('sobre ','over ')+esc(zz):'')+'</span></span><span class="v"><b>'+hm(m.t1-m.t0)+'</b><small>'+dshort(m.t0)+' · '+nf(m.km)+' km</small></span></a></li>'; }).join('');
      document.getElementById('rd-mmore').innerHTML=arr.length>nshow?'<button type="button" class="rd-more" id="rd-mm">'+T('Ver más misiones','More missions')+' ('+(arr.length-nshow)+')</button>':''; }
    var RC=['awacs','isr','cisterna','dron','bombardero','caza','helicoptero','transporte'], recs=[];
    RC.forEach(function(k){ var best=null; H.mis.forEach(function(m){ if(m._i.cat===k&&(!best||(m.t1-m.t0)>(best.t1-best.t0))) best=m; }); if(best) recs.push(best); });
    document.getElementById('rd-rec').innerHTML=recs.slice(0,8).map(function(m){ var k=m._i.cat, c=CAT[k], zz=(m.z||[]).slice(0,2).map(cname).join(', ');
      return '<button type="button" class="rd-rc" style="--c:'+c.c+'" data-mi="'+H.mis.indexOf(m)+'"><span class="k">'+svgIcon(k,m.t,14,45)+(EN()?c.en:c.es)+'</span><span class="h">'+hm(m.t1-m.t0)+'</span><span class="w">'+esc(m.f||m.r||m.h.toUpperCase())+' · '+esc(m._i.name)+'</span><span class="z">'+(zz?T('sobre ','over ')+esc(zz):cflag(iso(m.h,m.r))+' '+esc(cname(iso(m.h,m.r))))+' · '+dshort(m.t0)+'</span></button>'; }).join('');
    document.getElementById('rd-rec').onclick=function(e){ var b=e.target.closest('[data-mi]'); if(b) showMission(H.mis[+b.getAttribute('data-mi')]); };
    mlist();
    document.getElementById('rd-mc').onclick=function(e){ var b=e.target.closest('.rd-chip'); if(!b) return; mf=b.getAttribute('data-c'); nshow=12; mlist(); };
    document.getElementById('rd-mmore').onclick=function(e){ if(e.target.id==='rd-mm'){ nshow+=12; mlist(); } };
    document.getElementById('rd-mis').onclick=function(e){ var a=e.target.closest('a[data-mi]'); if(!a) return; e.preventDefault(); showMission(H.mis[+a.getAttribute('data-mi')]); };
    var tmx=H.types[0]?H.types[0][1]:1;
    document.getElementById('rd-types').innerHTML=H.types.slice(0,12).map(function(r){ var i=info({hex:'',type:r[0],reg:'',flight:''}); var nm=prettyDesc(r[3])||i.name; var lab=svgIcon(i.cat,r[0],14,45,';vertical-align:-2px;margin-right:5px')+(i.fid?'<a href="#/a/'+i.fid+'" style="color:inherit">'+esc(nm)+'</a>':esc(nm));
      return '<div class="rd-hb"><span class="l" title="'+esc(nm)+'">'+lab+'</span><span class="b"><i style="width:'+Math.max(2,r[1]/tmx*100).toFixed(1)+'%;background:'+CAT[i.cat].c+'"></i></span><span class="n">'+nf(r[1])+' h</span></div>'; }).join('');
    var zmx=H.zones[0]?H.zones[0][1]:1;
    document.getElementById('rd-zones').innerHTML=H.zones.slice(0,12).map(function(r){ return '<div class="rd-hb"><span class="l">'+cflag(r[0])+' '+esc(cname(r[0]))+'</span><span class="b"><i style="width:'+Math.max(2,r[1]/zmx*100).toFixed(1)+'%;background:#d6b25e"></i></span><span class="n">'+nf(r[1])+' h</span></div>'; }).join('')+(H.sea?'<div class="rd-hb"><span class="l">🌊 '+T('Sobre el mar','Over the sea')+'</span><span class="b"><i style="width:'+Math.min(100,Math.max(2,H.sea/zmx*100)).toFixed(1)+'%;background:#35c9d8"></i></span><span class="n">'+nf(H.sea)+' h</span></div>':'');
    var cs=Object.keys(H.cats||{}).sort(function(a,b){ return H.cats[b]-H.cats[a]; }), cmx=cs.length?H.cats[cs[0]]:1;
    document.getElementById('rd-cats').innerHTML=cs.map(function(k){ var c=CAT[k]||CAT.otro; return '<div class="rd-hb"><span class="l">'+svgIcon(k,'',14,45,';vertical-align:-2px;margin-right:5px')+(EN()?c.en:c.es)+'</span><span class="b"><i style="width:'+Math.max(2,H.cats[k]/cmx*100).toFixed(1)+'%;background:'+c.c+'"></i></span><span class="n">'+nf(H.cats[k])+' h</span></div>'; }).join('');
    var pmx=Math.max.apply(null,H.perday.map(function(r){ return r[1]; }).concat([1]));
    document.getElementById('rd-days').innerHTML=H.perday.map(function(r){ var p=r[0].split('-'); var dd=new Date(Date.UTC(+p[0],+p[1]-1,+p[2],12)); return '<div><b>'+nf(r[1])+'</b><i style="height:'+(r[1]/pmx*80).toFixed(1)+'px"></i><span>'+dd.toLocaleDateString(EN()?'en-GB':'es-ES',{weekday:'short',day:'numeric',timeZone:'UTC'}).replace('.','')+'</span></div>'; }).join('');
    var want=(location.hash.match(/[?&]m=(\d+)/)||[])[1]; if(want&&H.mis[+want]) showMission(H.mis[+want]);
  }).catch(function(e){ main.innerHTML='<p class="rd-wait">'+T('No se pudieron cargar los datos de los últimos días.','Could not load recent days data.')+'</p>'; });
}
function showMission(m){ var L=S.L, H=S.hist; if(!m||!S.map) return; var cur=m.tr.map(function(p){ return [m.t0+p[3],p[0],p[1],p[2]<0?-1:p[2]*100]; });
  S.trk={h:m.h,cur:cur,ss:[cur],all:cur}; S.heatOn=false; drawTrack(cur); if(S.hheat&&S.map.hasLayer(S.hheat)){ S.map.removeLayer(S.hheat); var hb=document.getElementById('rd-hon'); if(hb) hb.classList.remove('on'); }
  var i=m._i||info({hex:m.h,type:m.t,reg:m.r,flight:m.f}), c=iso(m.h,m.r), mx=0; cur.forEach(function(p){ if(p[3]>mx) mx=p[3]; });
  var sd=document.getElementById('rd-side'); var st={hex:m.h,flight:m.f,reg:m.r,type:m.t,_c:c};
  sd.innerHTML='<div class="rd-pan" id="rd-pan">'+headHTML(st,i)
   +'<div class="rd-sec">'+T('Misión','Mission')+'</div><div class="rd-trk"><div class="big">'+hm(m.t1-m.t0)+' <small>'+T('en el aire sin apagar el transpondedor','in the air without switching the transponder off')+'</small></div>'
   +'<div class="ln">'+T('Desde el ','From ')+'<b>'+dshort(m.t0)+' '+hhmm(m.t0)+'</b>'+T(' hasta el ',' to ')+'<b>'+dshort(m.t1)+' '+hhmm(m.t1)+'</b> <span style="font-size:11.5px">('+T('tu hora local','your local time')+')</span></div>'
   +'<div class="ln">'+T('Distancia ≈ ','Distance ≈ ')+'<b>'+nf(m.km)+' km</b> · '+T('altitud máx. ','max altitude ')+'<b>'+nf(mx)+' ft</b></div>'
   +((m.z||[]).length?'<div class="ln">'+T('Sobrevoló: ','Flew over: ')+(m.z||[]).map(function(k){ return cflag(k)+' '+esc(cname(k)); }).join(', ')+'</div>':'')
   +profile(cur)+'<div class="rd-btns"><button type="button" class="rd-btn" id="rd-tfit">'+T('Encuadrar','Fit to route')+'</button><button type="button" class="rd-btn" id="rd-mheat">'+T('Mapa de calor del vuelo','Flight heat map')+'</button><a class="rd-btn" href="#/radar?h='+m.h+'">'+T('¿Vuela ahora?','Flying now?')+'</a></div></div>'
   +fichaCard(i)+'<div class="rd-sec">'+T('Datos del avión','Aircraft data')+'</div>'+dlHTML(st,i)+'</div>';
  var x=document.getElementById('rd-close'); if(x) x.onclick=function(){ drawTrack(null); S.trk=null; if(S.hheat&&!S.map.hasLayer(S.hheat)){ S.hheat.addTo(S.map); var hb=document.getElementById('rd-hon'); if(hb) hb.classList.add('on'); } sd.innerHTML='<div class="rd-ph0"></div>'; };
  document.getElementById('rd-tfit').onclick=fitTrack; document.getElementById('rd-mheat').onclick=function(){ S.heatOn=!S.heatOn; this.classList.toggle('on',S.heatOn); drawTrack(cur); };
  fitTrack(); if(window.innerWidth<980){ var mp=document.getElementById('rd-map'); if(mp) mp.scrollIntoView({behavior:'smooth',block:'start'}); }
}

// ── Avisos de avistamientos (solo con la página abierta) y Compartir (PNG del mapa) · 3 nov 2026 ──
var AVK='mat_radar_avisos_v1', AVSN='mat_radar_avisos_vistos_v1', AVLG='mat_radar_avisos_log_v1', DBOK=false;
// España: contorno aproximado de la península + cajas para Baleares, Canarias, Ceuta y Melilla ([lon,lat]).
var ES_POLY=[[-9.35,43.25],[-8.4,43.45],[-7.0,43.62],[-5.8,43.68],[-3.8,43.52],[-1.79,43.39],[-1.4,43.05],[-0.7,42.86],[0.7,42.86],[1.45,42.6],[1.72,42.5],[3.2,42.45],[3.35,42.32],[3.2,41.9],[2.2,41.3],[0.9,41.0],[0.5,40.5],[-0.3,39.45],[0.25,38.75],[-0.5,38.3],[-0.75,37.6],[-1.6,37.2],[-2.1,36.7],[-3.4,36.7],[-4.4,36.68],[-5.3,36.1],[-5.62,36.0],[-6.05,36.2],[-6.42,36.8],[-7.0,37.15],[-7.42,37.18],[-7.5,37.5],[-7.25,38.2],[-7.05,38.9],[-7.5,39.65],[-6.9,40.25],[-6.8,41.0],[-6.2,41.6],[-6.6,41.95],[-7.5,41.85],[-8.2,41.9],[-8.9,41.88],[-9.3,42.4]];
var ES_BOX=[[38.55,40.2,1.1,4.45],[27.5,29.5,-18.3,-13.3],[35.82,35.96,-5.45,-5.22],[35.24,35.34,-3.02,-2.88]];
function inPoly(x,y,P){ var c=false; for(var i=0,j=P.length-1;i<P.length;j=i++){ var xi=P[i][0],yi=P[i][1],xj=P[j][0],yj=P[j][1]; if(((yi>y)!==(yj>y))&&(x<(xj-xi)*(y-yi)/(yj-yi)+xi)) c=!c; } return c; }
function overES(a){ if(a.lat==null||a.lon==null) return false; if(inPoly(a.lon,a.lat,ES_POLY)) return true; for(var i=0;i<ES_BOX.length;i++){ var b=ES_BOX[i]; if(a.lat>=b[0]&&a.lat<=b[1]&&a.lon>=b[2]&&a.lon<=b[3]) return true; } return false; }
function lsGet(k,d){ try{ var v=JSON.parse(localStorage.getItem(k)||'null'); return v==null?d:v; }catch(e){ return d; } }
function lsSet(k,v){ try{ localStorage.setItem(k,JSON.stringify(v)); }catch(e){} }
var AV={cfg:null,seen:null,log:null,open:false,tm:null};
function avCfg(){ if(!AV.cfg){ var c=lsGet(AVK,null)||{}; AV.cfg={on:c.on!==false,cats:Array.isArray(c.cats)?c.cats.filter(function(k){ return CAT[k]; }):[],all:!!c.all,terms:Array.isArray(c.terms)?c.terms.slice(0,20):[],zona:c.zona==='es'?'es':'',notif:!!c.notif}; } return AV.cfg; }
function avSave(){ lsSet(AVK,AV.cfg); avBtn(); }
function avRules(){ var c=avCfg(); return (c.all?1:0)+c.cats.length+c.terms.length; }
function avActive(){ return avCfg().on&&avRules()>0; }
function acLbl(a){ return a.flight||a.reg||String(a.hex).toUpperCase(); }
function avMatch(a){ var c=avCfg(), i=a._i||(a._i=info(a)), why=null;
  if(c.zona==='es'&&!overES(a)) return null;
  var hay=[a.flight,a.reg,a.hex,a.type,i.name,i.desc].join(' ').toLowerCase();
  for(var t=0;t<c.terms.length;t++){ var q=String(c.terms[t]).toLowerCase(); if(q&&hay.indexOf(q)>=0){ why='«'+c.terms[t]+'»'; break; } }
  if(!why&&c.cats.indexOf(i.cat)>=0) why=EN()?CAT[i.cat].en:CAT[i.cat].es;
  if(!why&&c.all) why=T('Cualquier avión militar','Any military aircraft');
  if(why&&c.zona==='es') why+=T(' · sobre España',' · over Spain');
  return why; }
function avCheck(){ if(!S.data||!DBOK||!avActive()) return; var now=Date.now()/1000, fresh=[]; if(!AV.seen) AV.seen=lsGet(AVSN,{});
  S.data.forEach(function(a){ var w=avMatch(a); if(!w) return; var last=AV.seen[a.hex]; if(!last||now-last>7200) fresh.push([a,w]); AV.seen[a.hex]=Math.round(now); });
  Object.keys(AV.seen).forEach(function(h){ if(now-AV.seen[h]>43200) delete AV.seen[h]; }); lsSet(AVSN,AV.seen);
  if(fresh.length) avFire(fresh); }
function avFire(L){ var now=Math.floor(Date.now()/1000); AV.log=AV.log||lsGet(AVLG,[]);
  L.forEach(function(p){ var a=p[0], i=a._i||info(a); AV.log.unshift({h:a.hex,f:acLbl(a),n:i.name,c:i.cat,k:a._c||'',w:p[1],t:now}); }); AV.log=AV.log.slice(0,20); lsSet(AVLG,AV.log);
  avBanner(L); avToast(L,false); avNotify(L); if(AV.open) avPanel(); }
function avLine(a,w,link){ var i=a._i||info(a); return (link?'<a href="#" data-h="'+esc(a.hex)+'">'+esc(acLbl(a))+'</a>':'<b>'+esc(acLbl(a))+'</b>')+' · '+esc(i.name)+(a._c?' · '+cflag(a._c)+' '+esc(cname(a._c)):'')+' <span class="u">('+esc(w)+')</span>'; }
function avBanner(L){ var el=document.getElementById('rd-avl'); if(!el) return; var max=5;
  el.innerHTML='<button type="button" class="rd-avlx" aria-label="'+T('Cerrar','Close')+'">×</button><b class="rd-avlt">🔔 '+(L.length>1?T(L.length+' avistamientos',L.length+' sightings'):T('Avistamiento','Sighting'))+' · '+hhmm(Date.now()/1000)+'</b>'
   +L.slice(0,max).map(function(p){ return '<div class="rd-avli">'+avLine(p[0],p[1],true)+'</div>'; }).join('')+(L.length>max?'<div class="rd-avli u">'+T('y '+(L.length-max)+' más (lista en «Avisos»)','and '+(L.length-max)+' more (list under «Alerts»)')+'</div>':'');
  el.style.display='block'; }
function toastEl(){ var t=document.getElementById('rd-toast'); if(!t){ t=document.createElement('div'); t.id='rd-toast'; t.className='rd-toast'; t.setAttribute('role','status'); t.setAttribute('aria-live','polite'); t.setAttribute('data-noi18n',''); document.body.appendChild(t);
    t.onclick=function(e){ var h=t.getAttribute('data-h'); if(e.target.closest('.rd-tx')||!h||!alive()){ t.classList.remove('on'); return; } t.classList.remove('on'); var x=find(h); select(h,false); if(x&&S.map) S.map.setView([x.lat,x.lon],Math.max(S.map.getZoom(),6)); var m=document.getElementById('rd-map'); if(m) m.scrollIntoView({behavior:'smooth',block:'start'}); }; } return t; }
function avToast(L,test){ var t=toastEl();
  var a=L[0][0];
  t.innerHTML='<button type="button" class="rd-tx" aria-label="'+T('Cerrar','Close')+'">×</button><b>🔔 '+(test?T('Aviso de prueba','Test alert'):(L.length>1?T(L.length+' avistamientos nuevos',L.length+' new sightings'):T('Avistamiento','Sighting')))+'</b><span>'+avLine(a,L[0][1],false)+(L.length>1?' <span class="u">'+T('y '+(L.length-1)+' más','and '+(L.length-1)+' more')+'</span>':'')+'</span>'+(test?'':'<small>'+T('Toca para verlo en el mapa','Tap to see it on the map')+'</small>');
  if(test) t.removeAttribute('data-h'); else t.setAttribute('data-h',a.hex);
  t.classList.add('on'); clearTimeout(AV.tm); AV.tm=setTimeout(function(){ t.classList.remove('on'); },test?6000:10000); }
var TTL0=null;
function avNotify(L){ var c=avCfg(); if(!c.notif||!('Notification' in window)||Notification.permission!=='granted'||!document.hidden) return;
  if(TTL0==null) TTL0=document.title; document.title='🔔 '+TTL0;
  var a=L[0][0], i=a._i||info(a), title=T('M.A.T · Avistamiento','M.A.T · Sighting')+(L.length>1?' ('+L.length+')':''), body=acLbl(a)+' · '+i.name+(a._c?' · '+cname(a._c):'')+(L.length>1?T(' y '+(L.length-1)+' más',' and '+(L.length-1)+' more'):''), opt={body:body,icon:'favicon-192.png',tag:'mat-radar-'+a.hex,data:{h:a.hex}};
  var reg=null; try{ if(navigator.serviceWorker&&navigator.serviceWorker.getRegistration) navigator.serviceWorker.getRegistration('./').then(function(r){ if(r&&r.showNotification) return r.showNotification(title,opt); throw new Error('noreg'); }).catch(function(){ try{ var n=new Notification(title,opt); n.onclick=function(){ window.focus(); n.close(); }; }catch(e){} }); else { var n=new Notification(title,opt); n.onclick=function(){ window.focus(); n.close(); }; } }catch(e){} }
document.addEventListener('visibilitychange',function(){ if(!document.hidden&&TTL0!=null){ if(document.title.indexOf('🔔 ')===0) document.title=document.title.slice(3); TTL0=null; } });
function avBtn(){ var b=document.getElementById('rd-avb'); if(!b) return; var n=avRules(), on=avActive(); b.classList.toggle('on',on); b.setAttribute('aria-expanded',AV.open?'true':'false');
  b.innerHTML='🔔 '+T('Avisos de avistamientos','Sighting alerts')+(on?' <span class="rd-avbn">'+n+'</span>':(n?' <span class="u">('+T('en pausa','paused')+')</span>':'')); }
function notifState(){ if(!('Notification' in window)) return ['no',T('Este navegador no permite avisos del navegador. Verás el aviso solo en la página.','This browser does not support browser notifications. You will only see the alert on the page.')];
  var p=Notification.permission, c=avCfg(); if(p==='denied') return ['deny',T('Bloqueados en este navegador. Puedes permitirlos en los ajustes del sitio; mientras tanto, el aviso sale en la página.','Blocked in this browser. You can allow them in the site settings; meanwhile the alert shows on the page.')];
  if(p==='granted'&&c.notif) return ['on',T('Activado: te avisará aunque estés en otra pestaña (con esta página abierta).','On: it will alert you even in another tab (with this page open).')];
  return ['off',T('Opcional. Solo se pide permiso si pulsas el botón.','Optional. Permission is only asked if you tap the button.')]; }
function avPanel(){ var el=document.getElementById('rd-av'); if(!el) return; var c=avCfg(), sel=S.sel?find(S.sel):null, ns=notifState(); AV.log=AV.log||lsGet(AVLG,[]);
  var h='<div class="rd-avh"><b>🔔 '+T('Avisos de avistamientos','Sighting alerts')+'</b><button type="button" class="rd-avx" data-a="close" aria-label="'+T('Cerrar','Close')+'">×</button></div>'
  +'<p class="rd-avn">'+T('Elige qué quieres vigilar y, cuando aparezca, verás un aviso en esta página. <b>Solo funciona mientras tengas abierta la página del Radar</b> (puede estar en otra pestaña) y <b>solo aparecen los aviones que emiten su posición</b>: muchos vuelos militares no lo hacen. Se guarda en este navegador.','Choose what to watch and, when it shows up, you will see an alert on this page. <b>It only works while the Radar page is open</b> (it can be in another tab) and <b>only aircraft broadcasting their position show up</b>: many military flights do not. Saved in this browser.')+'</p>'
  +'<div class="rd-avs">'+T('Tipos de avión','Aircraft types')+'</div><div class="rd-avc">'
  +'<button type="button" class="rd-chip'+(c.all?' on':'')+'" data-a="all" aria-pressed="'+c.all+'"><i style="background:#d6b25e"></i>'+T('Cualquier avión militar','Any military aircraft')+'</button>'
  +CORDER.map(function(k){ var on=c.cats.indexOf(k)>=0; return '<button type="button" class="rd-chip'+(on?' on':'')+'" data-a="cat" data-c="'+k+'" aria-pressed="'+on+'"><i style="background:'+CAT[k].c+'"></i>'+(EN()?CAT[k].en:CAT[k].es)+'</button>'; }).join('')+'</div>'
  +'<div class="rd-avs">'+T('Un avión concreto','A specific aircraft')+'</div>'
  +'<form class="rd-avf" id="rd-avf"><input id="rd-avi" type="text" maxlength="24" autocomplete="off" enterkeyhint="done" placeholder="'+T('Indicativo, matrícula, hex o tipo','Callsign, registration, hex or type')+'" aria-label="'+T('Indicativo, matrícula, código hex o tipo','Callsign, registration, hex code or type')+'"><button type="submit" class="rd-btn">'+T('Añadir','Add')+'</button></form>'
  +(sel?'<button type="button" class="rd-btn rd-avsel" data-a="sel">+ '+T('Vigilar el avión seleccionado','Watch the selected aircraft')+' ('+esc(acLbl(sel))+')</button>':'')
  +'<div class="rd-avt">'+(c.terms.length?c.terms.map(function(t,ix){ return '<span class="rd-avtg">'+esc(t)+'<button type="button" data-a="rm" data-i="'+ix+'" aria-label="'+T('Quitar','Remove')+' '+esc(t)+'">×</button></span>'; }).join(''):'<span class="u">'+T('Ejemplos: RCH (indicativo de transportes de EE. UU.), K35R (tipo KC-135), un código hex como ae1234.','Examples: RCH (US airlift callsign), K35R (KC-135 type), a hex code like ae1234.')+'</span>')+'</div>'
  +'<div class="rd-avs">'+T('Zona','Area')+'</div><div class="rd-avz">'
  +'<label><input type="radio" name="rd-avz" value=""'+(c.zona?'':' checked')+'> '+T('Todo el mundo','Anywhere')+'</label>'
  +'<label><input type="radio" name="rd-avz" value="es"'+(c.zona==='es'?' checked':'')+'> '+T('Solo sobre España','Only over Spain')+'</label></div>'
  +'<p class="rd-avsm">'+T('España con un contorno aproximado: península, Baleares, Canarias, Ceuta y Melilla.','Spain with an approximate outline: mainland, Balearic and Canary Islands, Ceuta and Melilla.')+'</p>'
  +'<div class="rd-avs">'+T('Aviso del navegador (opcional)','Browser notification (optional)')+'</div>'
  +(ns[0]==='off'?'<button type="button" class="rd-btn" data-a="notif">'+T('Activar aviso del navegador','Turn on browser notification')+'</button>':(ns[0]==='on'?'<button type="button" class="rd-btn on" data-a="notifoff">'+T('Desactivar aviso del navegador','Turn off browser notification')+'</button>':''))
  +'<p class="rd-avsm">'+ns[1]+'</p>'
  +'<div class="rd-avrow"><label class="rd-avsw"><input type="checkbox" id="rd-avon"'+(c.on?' checked':'')+'> '+T('Avisos activados','Alerts on')+'</label><button type="button" class="rd-btn" data-a="test">'+T('Ver un aviso de prueba','Show a test alert')+'</button></div>'
  +(avRules()&&c.on?'<p class="rd-avsm">'+T('Vigilando','Watching')+': <b>'+avRules()+'</b> '+T(avRules()===1?'regla':'reglas',avRules()===1?'rule':'rules')+'. '+T('Cada avión avisa una vez; vuelve a avisar si desaparece más de 2 horas.','Each aircraft alerts once; it alerts again if it disappears for more than 2 hours.')+'</p>':'')
  +'<div class="rd-avs">'+T('Últimos avistamientos','Latest sightings')+'</div>'
  +(AV.log.length?'<ul class="rd-avlog">'+AV.log.slice(0,10).map(function(r){ return '<li><span class="u">'+dshort(r.t)+' '+hhmm(r.t)+'</span> <a href="#" data-h="'+esc(r.h)+'">'+esc(r.f)+'</a> · '+esc(r.n)+(r.k?' · '+esc(cname(r.k)):'')+'</li>'; }).join('')+'</ul><button type="button" class="rd-btn rd-avclr" data-a="clr">'+T('Borrar la lista','Clear the list')+'</button>':'<p class="rd-avsm">'+T('Todavía ninguno.','None yet.')+'</p>');
  el.innerHTML=h; el.hidden=!AV.open; avBtn(); }
function avChanged(){ avSave(); AV.seen=AV.seen||lsGet(AVSN,{}); avPanel(); clearTimeout(AV.ct); AV.ctDone=false; AV.ct=setTimeout(function(){ AV.ctDone=true; if(alive()) avCheck(); },2500); }
function avInit(){ avCfg(); avBtn(); var b=document.getElementById('rd-avb'), el=document.getElementById('rd-av'), bl=document.getElementById('rd-avl'); if(!b||!el) return;
  b.onclick=function(){ AV.open=!AV.open; avPanel(); if(AV.open) el.scrollIntoView({behavior:'smooth',block:'nearest'}); };
  if(bl) bl.onclick=function(e){ if(e.target.closest('.rd-avlx')){ bl.style.display='none'; return; } pickFromList(e); };
  el.onclick=function(e){ var t=e.target.closest('[data-a],a[data-h]'); if(!t) return; var c=avCfg(), a=t.getAttribute('data-a');
    if(!a){ pickFromList(e); return; }
    if(a==='close'){ AV.open=false; avPanel(); b.focus(); return; }
    if(a==='all'){ c.all=!c.all; if(c.all) c.on=true; avChanged(); return; }
    if(a==='cat'){ var k=t.getAttribute('data-c'), ix=c.cats.indexOf(k); if(ix>=0) c.cats.splice(ix,1); else { c.cats.push(k); c.on=true; } avChanged(); return; }
    if(a==='rm'){ c.terms.splice(+t.getAttribute('data-i'),1); avChanged(); return; }
    if(a==='sel'){ var s=S.sel?find(S.sel):null; if(s){ var v=s.flight||s.reg||s.hex; if(c.terms.indexOf(v)<0) c.terms.push(v); c.on=true; avChanged(); } return; }
    if(a==='test'){ var x=(S.data||[]).filter(function(q){ return q.alt==null||q.alt>=0; })[0]; if(x) avToast([[x,T('prueba','test')]],true); return; }
    if(a==='clr'){ AV.log=[]; lsSet(AVLG,[]); avPanel(); return; }
    if(a==='notifoff'){ c.notif=false; avSave(); avPanel(); return; }
    if(a==='notif'){ if(!('Notification' in window)) return; var done=function(p){ c.notif=(p==='granted'); if(c.notif){ c.on=true; try{ if(navigator.serviceWorker&&navigator.serviceWorker.register) navigator.serviceWorker.register('radar-sw.js').catch(function(){}); }catch(er){} } avSave(); avPanel(); };
      try{ var pr=Notification.requestPermission(done); if(pr&&pr.then) pr.then(done); }catch(er){ done(Notification.permission); } return; } };
  el.onchange=function(e){ var c=avCfg(); if(e.target.name==='rd-avz'){ c.zona=e.target.value==='es'?'es':''; avChanged(); } else if(e.target.id==='rd-avon'){ c.on=e.target.checked; avChanged(); } };
  el.onsubmit=function(e){ e.preventDefault(); var i=document.getElementById('rd-avi'), v=(i&&i.value||'').trim().replace(/[<>"]/g,''); if(!v) return; var c=avCfg(); if(c.terms.map(function(x){ return x.toLowerCase(); }).indexOf(v.toLowerCase())<0&&c.terms.length<20) c.terms.push(v); c.on=true; avChanged(); var i2=document.getElementById('rd-avi'); if(i2) i2.focus(); };
  if(AV.open) avPanel(); }

// ── Compartir: PNG del mapa actual + resumen ──
function tileFilter(g,W,H){ // .rd-map.dark img.leaflet-tile{filter:invert(1) hue-rotate(185deg) brightness(.82) contrast(.92) saturate(.35)}
  var d=g.getImageData(0,0,W,H), p=d.data, a=185*Math.PI/180, co=Math.cos(a), si=Math.sin(a), s=0.35;
  var h=[0.213+co*0.787-si*0.213,0.715-co*0.715-si*0.715,0.072-co*0.072+si*0.928,0.213-co*0.213+si*0.143,0.715+co*0.285+si*0.140,0.072-co*0.072-si*0.283,0.213-co*0.213-si*0.787,0.715-co*0.715+si*0.715,0.072+co*0.928+si*0.072];
  var m=[0.213+0.787*s,0.715-0.715*s,0.072-0.072*s,0.213-0.213*s,0.715+0.285*s,0.072-0.072*s,0.213-0.213*s,0.715-0.715*s,0.072+0.928*s];
  function cl(v){ return v<0?0:v>1?1:v; }
  for(var i=0;i<p.length;i+=4){ var r=1-p[i]/255, gg=1-p[i+1]/255, b=1-p[i+2]/255;
    var r1=cl(h[0]*r+h[1]*gg+h[2]*b), g1=cl(h[3]*r+h[4]*gg+h[5]*b), b1=cl(h[6]*r+h[7]*gg+h[8]*b);
    r1=cl(cl(r1*0.82)*0.92+0.04); g1=cl(cl(g1*0.82)*0.92+0.04); b1=cl(cl(b1*0.82)*0.92+0.04);
    p[i]=cl(m[0]*r1+m[1]*g1+m[2]*b1)*255; p[i+1]=cl(m[3]*r1+m[4]*g1+m[5]*b1)*255; p[i+2]=cl(m[6]*r1+m[7]*g1+m[8]*b1)*255; }
  g.putImageData(d,0,0); }
var PD={};
function pathOf(s){ if(!PD[s]){ var ds=[]; String(SH[s]||SH.prop).replace(/<path d="([^"]+)"/g,function(_,d){ ds.push(d); }); PD[s]=ds; } return PD[s]; }
function drawAc(g,x,y,sz,cat,typ,rot,sel){ var k=CAT[cat]||CAT.otro, s=shapeOf(cat,typ), ds=pathOf(s), sc=sz/32;
  g.save(); g.translate(x,y); g.rotate((rot||0)*Math.PI/180); g.scale(sc,sc); g.translate(-16,-16);
  g.shadowColor=sel?'rgba(214,178,94,.95)':'rgba(0,0,0,.85)'; g.shadowBlur=(sel?7:2.5)*sc*2; g.fillStyle=k.c; g.strokeStyle=k.c;
  if(typeof Path2D==='undefined'){ g.beginPath(); g.arc(16,16,7,0,Math.PI*2); g.fill(); g.restore(); return; }
  if(s==='heli'){ g.lineWidth=1.1; g.setLineDash([3,2.2]); g.beginPath(); g.arc(16,13,11,0,Math.PI*2); g.stroke(); g.setLineDash([]); g.beginPath(); g.ellipse(16,13.2,3.6,5.8,0,0,Math.PI*2); g.fill(); g.fillRect(15.2,17.5,1.6,10.5); g.fillRect(12.4,26.4,7.2,1.7); g.restore(); return; }
  g.fill(new Path2D(ds[0]));
  if(s==='prop'&&ds[1]){ g.shadowBlur=0; g.lineWidth=1.6; g.stroke(new Path2D(ds[1])); }
  if(s==='awacs'){ g.shadowBlur=0; g.beginPath(); g.arc(16,17.6,4.6,0,Math.PI*2); g.fillStyle='#0b0c0d'; g.fill(); g.lineWidth=1.8; g.stroke(); g.lineWidth=1.2; g.beginPath(); g.moveTo(11.6,17.6); g.lineTo(20.4,17.6); g.stroke(); }
  g.restore(); }
function svgImg(svg,w,h){ return new Promise(function(res){ try{ var c=svg.cloneNode(true); c.setAttribute('xmlns','http://www.w3.org/2000/svg'); c.setAttribute('width',w); c.setAttribute('height',h); var u='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(new XMLSerializer().serializeToString(c)); var im=new Image(); im.onload=function(){ res(im); }; im.onerror=function(){ res(null); }; im.src=u; }catch(e){ res(null); } }); }
function wrapTxt(g,t,maxW){ var ws=String(t).split(' '), out=[], cur=''; ws.forEach(function(w){ var n=cur?cur+' '+w:w; if(g.measureText(n).width>maxW&&cur){ out.push(cur); cur=w; } else cur=n; }); if(cur) out.push(cur); return out; }
function fitTxt(g,t,maxW){ t=String(t); if(g.measureText(t).width<=maxW) return t; while(t.length>2&&g.measureText(t+'…').width>maxW) t=t.slice(0,-1); return t+'…'; }
function shStats(){ var d=S.data||[], air=0, gr=0, cnt={}, vis=0; d.forEach(function(a){ var i=a._i||(a._i=info(a)); if(a.alt!=null&&a.alt<0) gr++; else air++; cnt[i.cat]=(cnt[i.cat]||0)+1; if(visible(a)) vis++; }); return {n:d.length,air:air,gr:gr,cnt:cnt,vis:vis,filt:vis!==d.length}; }
function shWhen(){ var ts=S.at||Date.now()/1000; try{ return new Date(ts*1000).toLocaleString(EN()?'en-GB':'es-ES',{day:'numeric',month:'short',year:'numeric',hour:'2-digit',minute:'2-digit',timeZoneName:'short'}); }catch(e){ return dshort(ts)+' '+hhmm(ts); } }
function shPNG(){ var map=S.map, el=document.getElementById('rd-map'); if(!map||!el||!S.data) return Promise.reject(new Error('nomap'));
  var cr=el.getBoundingClientRect(), w=Math.round(cr.width), hh=Math.round(cr.height), k=Math.min(3,Math.max(2,window.devicePixelRatio||1)); if(w*k>2000) k=2000/w;
  var W=Math.round(w*k), HM=Math.round(hh*k), tc=document.createElement('canvas'); tc.width=W; tc.height=HM; var g=tc.getContext('2d'), tiles=0, taint=false;
  [].forEach.call(el.querySelectorAll('.leaflet-tile-pane img.leaflet-tile'),function(im){ if(!im.complete||!im.naturalWidth) return; var r=im.getBoundingClientRect(); if(r.right<cr.left||r.left>cr.right||r.bottom<cr.top||r.top>cr.bottom) return; try{ g.drawImage(im,(r.left-cr.left)*k,(r.top-cr.top)*k,r.width*k+0.6,r.height*k+0.6); tiles++; }catch(e){} });
  try{ g.getImageData(0,0,1,1); }catch(e){ taint=true; tc=document.createElement('canvas'); tc.width=W; tc.height=HM; g=tc.getContext('2d'); tiles=0; }
  var out=document.createElement('canvas'), o=out.getContext('2d');
  // capa del mapa (con el mismo filtro oscuro que en pantalla)
  var mc=document.createElement('canvas'); mc.width=W; mc.height=HM; var m=mc.getContext('2d'); m.fillStyle=S.dark?'#283136':'#0b0e11'; m.fillRect(0,0,W,HM);
  if(tiles&&S.dark){ var fs='invert(1) hue-rotate(185deg) brightness(.82) contrast(.92) saturate(.35)', ok=false; try{ m.filter=fs; ok=(m.filter===fs); }catch(e){}
    if(ok){ m.drawImage(tc,0,0); m.filter='none'; } else { try{ tileFilter(g,W,HM); }catch(e){} m.drawImage(tc,0,0); } }
  else if(tiles) m.drawImage(tc,0,0);
  [].forEach.call(el.querySelectorAll('.leaflet-pane canvas'),function(cv){ var r=cv.getBoundingClientRect(); try{ m.drawImage(cv,(r.left-cr.left)*k,(r.top-cr.top)*k,r.width*k,r.height*k); }catch(e){} });
  var svgs=[].slice.call(el.querySelectorAll('.leaflet-overlay-pane svg'));
  return Promise.all(svgs.map(function(sv){ var r=sv.getBoundingClientRect(); return svgImg(sv,r.width,r.height).then(function(im){ if(im) try{ m.drawImage(im,(r.left-cr.left)*k,(r.top-cr.top)*k,r.width*k,r.height*k); }catch(e){} }); })).then(function(){
    var z=map.getZoom(), selA=null;
    S.data.forEach(function(a){ if(!a._m) return; var ll=a._m.getLatLng(), p=map.latLngToContainerPoint(ll); if(p.x<-20||p.y<-20||p.x>w+20||p.y>hh+20) return; var i=a._i||info(a), sel=S.sel===a.hex; if(sel){ selA=[a,p]; return; }
      var sz=(i.cat==='helicoptero'||i.cat==='entrenamiento'||i.cat==='vip'||i.cat==='otro')?20:(i.cat==='caza'||i.cat==='ataque')?21:24; if(z>=7) sz+=4; drawAc(m,p.x*k,p.y*k,sz*k,i.cat,a.type,a.trk==null?0:a.trk,false);
      if(z>=6){ m.font='700 '+(10.5*k)+'px -apple-system,Segoe UI,Roboto,Helvetica,Arial,sans-serif'; m.textBaseline='top'; m.lineWidth=3*k; m.strokeStyle='rgba(0,0,0,.85)'; m.fillStyle='#e9e9e6'; var tx=acLbl(a); m.strokeText(tx,(p.x+sz/2+3)*k,(p.y-sz/2)*k); m.fillText(tx,(p.x+sz/2+3)*k,(p.y-sz/2)*k); } });
    if(selA){ var a=selA[0], p=selA[1], i=a._i||info(a), sz=((i.cat==='helicoptero'||i.cat==='entrenamiento'||i.cat==='vip'||i.cat==='otro')?20:(i.cat==='caza'||i.cat==='ataque')?21:24)+(z>=7?4:0)+6; drawAc(m,p.x*k,p.y*k,sz*k,i.cat,a.type,a.trk==null?0:a.trk,true);
      m.font='700 '+(12*k)+'px -apple-system,Segoe UI,Roboto,Helvetica,Arial,sans-serif'; m.textBaseline='top'; m.lineWidth=3.5*k; m.strokeStyle='rgba(0,0,0,.9)'; m.fillStyle='#fff'; m.strokeText(acLbl(a),(p.x+sz/2+3)*k,(p.y-sz/2)*k); m.fillText(acLbl(a),(p.x+sz/2+3)*k,(p.y-sz/2)*k); }
    // panel de resumen
    var u=W/640, pad=22*u, F='-apple-system,Segoe UI,Roboto,Helvetica,Arial,sans-serif', st=shStats(), cw=W-2*pad;
    var cats=CORDER.filter(function(c){ return st.cnt[c]; }), cols=3, rows=Math.ceil(cats.length/cols), lh=21*u;
    o.font='400 '+(12.5*u)+'px '+F; var nl=wrapTxt(o,T('Solo aparecen los aviones que emiten su posición (ADS-B o multilateración) y que capta la red pública de adsb.lol. Muchos vuelos militares no la emiten, así que esto no es todo lo que vuela.','Only aircraft broadcasting their position (ADS-B or multilateration) and picked up by the public adsb.lol network appear. Many military flights do not broadcast, so this is not everything in the air.'),cw);
    var sa=S.sel?find(S.sel):null, PH=pad+28*u+10*u+50*u+22*u+(st.filt?20*u:0)+(sa?24*u:0)+14*u+rows*lh+12*u+nl.length*17*u+10*u+20*u+pad;
    out.width=W; out.height=HM+Math.round(PH); o=out.getContext('2d'); o.drawImage(mc,0,0);
    o.fillStyle='#0e1114'; o.fillRect(0,HM,W,PH); o.fillStyle='#c9a862'; o.fillRect(0,HM,W,Math.max(2,3*u));
    var y=HM+pad; o.textBaseline='top';
    o.fillStyle='#d6b25e'; o.font='800 '+(24*u)+'px '+F; o.fillText('M.A.T',pad,y); var mw=o.measureText('M.A.T').width;
    o.font='700 '+(13*u)+'px '+F; o.fillStyle='#e9e4d4'; o.fillText('  ·  '+T('RADAR AÉREO','AIR RADAR'),pad+mw,y+8*u);
    o.font='400 '+(13*u)+'px '+F; o.fillStyle='#aab0b5'; o.textAlign='right'; o.fillText(shWhen(),W-pad,y+8*u); o.textAlign='left';
    y+=28*u+10*u; o.font='800 '+(44*u)+'px '+F; o.fillStyle='#ffffff'; var big=nf(st.air); o.fillText(big,pad,y); var bw=o.measureText(big).width;
    o.font='700 '+(19*u)+'px '+F; o.fillStyle='#f1ead6'; o.fillText(fitTxt(o,T('aviones militares en el aire','military aircraft in the air'),cw-bw-12*u),pad+bw+12*u,y+20*u);
    y+=50*u; o.font='400 '+(13.5*u)+'px '+F; o.fillStyle='#aab0b5'; o.fillText(fitTxt(o,T(nf(st.n)+' emitiendo su posición ahora · '+nf(st.gr)+' en tierra',nf(st.n)+' broadcasting their position now · '+nf(st.gr)+' on the ground'),cw),pad,y); y+=22*u;
    if(st.filt){ o.fillStyle='#d6b25e'; o.fillText(fitTxt(o,T('Vista con filtros: '+nf(st.vis)+' aviones en el mapa','Filtered view: '+nf(st.vis)+' aircraft on the map'),cw),pad,y); y+=20*u; }
    if(sa){ var si2=sa._i||info(sa); o.font='700 '+(14.5*u)+'px '+F; o.fillStyle='#d6b25e'; o.fillText(fitTxt(o,'▶ '+acLbl(sa)+' · '+si2.name+(sa._c?' · '+cname(sa._c):''),cw),pad,y); y+=24*u; }
    y+=14*u; var colW=cw/cols; o.font='600 '+(12.5*u)+'px '+F;
    cats.forEach(function(c,ix){ var cx=pad+(ix%cols)*colW, cy=y+Math.floor(ix/cols)*lh; o.fillStyle=CAT[c].c; o.beginPath(); o.arc(cx+5*u,cy+7.5*u,4.5*u,0,Math.PI*2); o.fill(); o.fillStyle='#e9e4d4'; var lab=(EN()?CAT[c].en:CAT[c].es), num=' '+nf(st.cnt[c]); var nw=o.measureText(num).width; var lt=fitTxt(o,lab,colW-16*u-nw-6*u); o.fillText(lt,cx+14*u,cy); o.fillStyle='#aab0b5'; o.fillText(num,cx+14*u+o.measureText(lt).width,cy); });
    y+=rows*lh+12*u; o.font='400 '+(12.5*u)+'px '+F; o.fillStyle='#9aa0a6'; nl.forEach(function(l){ o.fillText(l,pad,y); y+=17*u; });
    y+=10*u; o.font='700 '+(12.5*u)+'px '+F; o.fillStyle='#d6b25e'; var cred=T('Datos: adsb.lol (ODbL)','Data: adsb.lol (ODbL)')+' · '+(S.dark?T('Mapa: © OpenStreetMap','Map: © OpenStreetMap'):T('Imagen: Esri, Maxar, Earthstar Geographics','Imagery: Esri, Maxar, Earthstar Geographics'));
    o.font='800 '+(13*u)+'px '+F; var url='matmilitar.es/#/radar', uw=o.measureText(url).width; o.fillStyle='#f1ead6'; o.textAlign='right'; o.fillText(url,W-pad,y); o.textAlign='left';
    o.font='700 '+(12.5*u)+'px '+F; o.fillStyle='#d6b25e'; o.fillText(fitTxt(o,cred,cw-uw-14*u),pad,y);
    if(taint||!tiles){ o.font='400 '+(10*u)+'px '+F; o.fillStyle='#aab0b5'; o.fillText(T('(sin fondo de mapa: no se pudo copiar)','(no map background: it could not be copied)'),pad,8*u); }
    return new Promise(function(res,rej){ try{ out.toBlob(function(b){ b?res({blob:b,w:out.width,h:out.height}):rej(new Error('blob')); },'image/png'); }catch(e){ rej(e); } }); }); }
function shText(){ var st=shStats(), sa=S.sel?find(S.sel):null;
  var t=T('Radar M.A.T, '+shWhen()+': '+nf(st.air)+' aviones militares en el aire ahora mismo (solo los que emiten su posición). Datos: adsb.lol (ODbL).','M.A.T radar, '+shWhen()+': '+nf(st.air)+' military aircraft in the air right now (only those broadcasting their position). Data: adsb.lol (ODbL).');
  if(sa){ var i=sa._i||info(sa); t+=T(' Siguiendo a ',' Following ')+acLbl(sa)+' ('+i.name+').'; }
  return {text:t,url:'https://matmilitar.es/#/radar'+(sa?'?h='+sa.hex:'')}; }
function shClose(){ var d=document.getElementById('rd-shm'); if(d){ var im=d.querySelector('img'); if(im&&im.src.indexOf('blob:')===0) try{ URL.revokeObjectURL(im.src); }catch(e){} d.parentNode.removeChild(d); } document.removeEventListener('keydown',shKey); var b=document.getElementById('rd-shb'); if(b) b.focus(); }
function shKey(e){ if(e.key==='Escape') shClose(); }
function shOpen(){ var b=document.getElementById('rd-shb'); if(!S.data||!S.map){ avToastMsg(T('Espera a que cargue el radar.','Wait for the radar to load.')); return; } if(b){ b.disabled=true; b.textContent='⏳ '+T('Preparando imagen…','Preparing image…'); }
  shPNG().then(function(r){ if(b){ b.disabled=false; b.innerHTML='📤 '+T('Compartir','Share'); }
    var tx=shText(), ts=new Date((S.at||Date.now()/1000)*1000), pz=function(n){ return (n<10?'0':'')+n; }, name='mat_radar_'+ts.getFullYear()+pz(ts.getMonth()+1)+pz(ts.getDate())+'_'+pz(ts.getHours())+pz(ts.getMinutes())+'.png';
    var file=null; try{ file=new File([r.blob],name,{type:'image/png'}); }catch(e){}
    var canFiles=!!(file&&navigator.canShare&&navigator.share&&(function(){ try{ return navigator.canShare({files:[file]}); }catch(e){ return false; } })());
    var url=URL.createObjectURL(r.blob), wa='https://wa.me/?text='+encodeURIComponent(tx.text+' '+tx.url);
    shClose(); var d=document.createElement('div'); d.id='rd-shm'; d.className='rd-shm'; d.setAttribute('role','dialog'); d.setAttribute('aria-modal','true'); d.setAttribute('aria-label',T('Compartir el radar','Share the radar')); d.setAttribute('data-noi18n','');
    d.innerHTML='<div class="rd-shbx"><div class="rd-avh"><b>📤 '+T('Compartir el radar','Share the radar')+'</b><button type="button" class="rd-avx" data-a="x" aria-label="'+T('Cerrar','Close')+'">×</button></div>'
     +'<img src="'+url+'" alt="'+T('Imagen del mapa del radar con el resumen','Radar map image with the summary')+'" width="'+r.w+'" height="'+r.h+'">'
     +'<div class="rd-shbt">'+(navigator.share?'<button type="button" class="rd-btn on" data-a="sh">'+(canFiles?T('Compartir imagen','Share image'):T('Compartir enlace','Share link'))+'</button>':'')
     +'<button type="button" class="rd-btn" data-a="dl">'+T('Descargar PNG','Download PNG')+'</button>'
     +'<a class="rd-btn rd-wa" href="'+wa+'" target="_blank" rel="noopener">WhatsApp</a></div>'
     +'<p class="rd-avsm">'+T('La imagen lleva el mapa tal y como lo ves, la fecha y hora, los recuentos y el crédito de los datos. «WhatsApp» manda el texto con el enlace; para mandar la imagen usa «Compartir» o descárgala.','The image has the map as you see it, the date and time, the counts and the data credit. «WhatsApp» sends the text with the link; to send the image use «Share» or download it.')+'</p></div>';
    document.body.appendChild(d); document.addEventListener('keydown',shKey); var x=d.querySelector('[data-a="x"]'); if(x) x.focus();
    d.onclick=function(e){ if(e.target===d){ shClose(); return; } var t=e.target.closest('[data-a]'); if(!t) return; var a=t.getAttribute('data-a');
      if(a==='x') shClose();
      else if(a==='dl'){ var l=document.createElement('a'); l.href=url; l.download=name; document.body.appendChild(l); l.click(); setTimeout(function(){ l.remove(); },500); }
      else if(a==='sh'){ var p=canFiles?navigator.share({files:[file],title:'M.A.T · '+T('Radar aéreo','Air radar'),text:tx.text+' '+tx.url}):navigator.share({title:'M.A.T · '+T('Radar aéreo','Air radar'),text:tx.text,url:tx.url}); if(p&&p.catch) p.catch(function(){}); } };
  }).catch(function(){ if(b){ b.disabled=false; b.innerHTML='📤 '+T('Compartir','Share'); } avToastMsg(T('No se pudo crear la imagen. Prueba otra vez.','Could not create the image. Try again.')); }); }
function avToastMsg(m){ var t=toastEl(); t.removeAttribute('data-h'); t.innerHTML='<button type="button" class="rd-tx" aria-label="'+T('Cerrar','Close')+'">×</button><span>'+esc(m)+'</span>'; t.classList.add('on'); clearTimeout(AV.tm); AV.tm=setTimeout(function(){ t.classList.remove('on'); },5000); }
var XCSS='.rd-acts{display:flex;gap:8px;flex-wrap:wrap;padding:0 16px 8px}.rd-act{display:inline-flex;align-items:center;gap:6px;min-height:38px}.rd-avbn{background:var(--rg,#d6b25e);color:#111;border-radius:999px;padding:2px 7px;font-size:11.5px;font-weight:800}'
 +'.rd-av{margin:0 16px 10px;padding:12px 13px;border:1px solid #3a3f44;border-left:3px solid var(--rg,#d6b25e);border-radius:10px;background:#111417;font-size:13.5px;line-height:1.45;min-width:0}.rd-av[hidden]{display:none}'
 +'.rd-avh{display:flex;justify-content:space-between;align-items:center;gap:10px;margin:0 0 6px}.rd-avh b{font-size:15px}.rd-avx{background:none;border:0;color:var(--tx);font-size:24px;line-height:1;cursor:pointer;padding:2px 8px;min-width:40px;min-height:36px}'
 +'.rd-avn{margin:0 0 8px;color:#cfd2d4}.rd-avn b{color:var(--tx)}.rd-avs{margin:12px 0 6px;font-size:11.5px;font-weight:800;letter-spacing:.07em;text-transform:uppercase;color:var(--rg,#d6b25e)}'
 +'.rd-avc{display:flex;flex-wrap:wrap;gap:6px}.rd-avc .rd-chip{white-space:normal;text-align:left}.rd-avc .rd-chip.on{border-color:var(--rg,#d6b25e);background:rgba(214,178,94,.16);color:#fff}.rd-avc .rd-chip.on:after{content:"✓";margin-left:2px;color:var(--rg,#d6b25e);font-weight:800}'
 +'.rd-chip i{display:inline-block;width:9px;height:9px;border-radius:50%;flex:0 0 9px}'
 +'.rd-avf{display:flex;gap:8px;min-width:0}.rd-avf input{flex:1 1 auto;min-width:0;background:var(--s1);border:1px solid var(--line);color:var(--tx);border-radius:8px;height:40px;padding:0 10px;font:inherit;font-size:16px}'
 +'.rd-avsel{margin-top:8px;max-width:100%;white-space:normal;text-align:left;line-height:1.3}.rd-avt{display:flex;flex-wrap:wrap;gap:6px;margin-top:8px;font-size:12.5px}.rd-avt .u{color:var(--mu)}'
 +'.rd-avtg{display:inline-flex;align-items:center;gap:2px;border:1px solid var(--rg,#d6b25e);border-radius:999px;padding:2px 2px 2px 10px;font-weight:700;font-size:13px;overflow-wrap:anywhere}.rd-avtg button{background:none;border:0;color:var(--tx);font-size:18px;line-height:1;cursor:pointer;padding:2px 8px;min-height:30px}'
 +'.rd-avz{display:flex;flex-wrap:wrap;gap:6px 16px}.rd-avz label,.rd-avsw{display:inline-flex;align-items:center;gap:6px;cursor:pointer;min-height:32px}.rd-avz input,.rd-avsw input{width:18px;height:18px;accent-color:#d6b25e}'
 +'.rd-avsm{margin:6px 0 0;font-size:12px;color:var(--mu)}.rd-avrow{display:flex;flex-wrap:wrap;gap:8px 14px;align-items:center;margin-top:12px}'
 +'.rd-avlog{list-style:none;margin:0;padding:0;font-size:13px}.rd-avlog li{padding:5px 0;border-bottom:1px solid #22262a;overflow-wrap:anywhere}.rd-avlog a,.rd-avl a{color:var(--rg,#d6b25e);font-weight:700}.rd-avclr{margin-top:8px}'
 +'.rd-avl{position:relative;display:none;margin:0 16px 8px;padding:9px 40px 9px 11px;border-radius:8px;background:#2a2410;border:1px solid #d6b25e;color:#f6ecd0;font-size:13px;line-height:1.45;overflow-wrap:anywhere}.rd-avlt{display:block;margin-bottom:2px}.rd-avl .u,.rd-toast .u{color:#cbbf9c}.rd-avlx{position:absolute;right:2px;top:2px;background:none;border:0;color:#f6ecd0;font-size:22px;line-height:1;cursor:pointer;padding:4px 10px;min-height:36px}'
 +'.rd-toast{position:fixed;left:50%;bottom:16px;z-index:3000;transform:translate(-50%,140%);width:min(440px,calc(100vw - 24px));box-sizing:border-box;background:#1b1810;border:1px solid #d6b25e;border-radius:12px;padding:11px 40px 11px 13px;color:#f6ecd0;font-size:13.5px;line-height:1.4;box-shadow:0 8px 30px rgba(0,0,0,.6);cursor:pointer;transition:transform .25s ease;display:flex;flex-direction:column;gap:2px;overflow-wrap:anywhere}.rd-toast.on{transform:translate(-50%,0)}.rd-toast b{color:#d6b25e}.rd-toast small{color:#cbbf9c;font-size:11.5px}.rd-toast .rd-fl{height:11px;vertical-align:-1px}.rd-tx{position:absolute;right:2px;top:2px;background:none;border:0;color:#f6ecd0;font-size:22px;line-height:1;cursor:pointer;padding:4px 10px}'
 +'@media (prefers-reduced-motion:reduce){.rd-toast{transition:none}}'
 +'.rd-shm{position:fixed;inset:0;z-index:3100;background:rgba(0,0,0,.78);display:flex;align-items:center;justify-content:center;padding:12px;box-sizing:border-box}.rd-shbx{background:#111417;border:1px solid #3a3f44;border-radius:12px;padding:12px;width:min(720px,100%);max-height:100%;overflow:auto;box-sizing:border-box;font-size:13.5px}'
 +'.rd-shbx img{display:block;width:100%;height:auto;max-height:60vh;object-fit:contain;border-radius:6px;background:#0b0e11}.rd-shbt{display:flex;flex-wrap:wrap;gap:8px;margin-top:10px}.rd-shbt .rd-btn{min-height:40px;display:inline-flex;align-items:center}.rd-wa{border-color:#25d366!important;color:#25d366!important}';
window.addEventListener('hashchange',function(){ if(!/^#\/radar/.test(location.hash)){ shClose(); var t=document.getElementById('rd-toast'); if(t) t.classList.remove('on'); } });
function xCss(){ if(document.getElementById('rd-xcss')) return; var s=document.createElement('style'); s.id='rd-xcss'; s.textContent=XCSS; document.head.appendChild(s); }

window.MAT_RADAR=function(app,ctx){ addCss(); stop(); AV.open=false; AV.lsel=null; S.ctx=ctx; var p=(ctx&&ctx.p)||[]; var tab=p[1]==='dias'?'dias':'live';
  var hash=location.hash, query=hash.indexOf('?');
  if(query>=0 && /[?&](?:b=|m=(?:aire|barcos|ambos)(?:&|$))/.test(hash)){
    var params=hash.slice(query+1).split('&').filter(function(p){ return !(/^(?:b=|m=(?:aire|barcos|ambos)$)/.test(p)); });
    try{ history.replaceState(history.state,'',hash.slice(0,query)+(params.length?'?'+params.join('&'):'')); }catch(e){}
  }
  if(S.map){ try{ S.map.remove(); }catch(e){} } S.map=null; S.mk={}; S.base=null; S.fitted=false; S.sel=null; S.trk=null; S.heat=null; S.hheat=null; TRL=null; S.data=S.data||null;
  if(ctx&&ctx.set) ctx.set(shell(tab),T('Radar aéreo','Air radar')); else app.innerHTML=shell(tab); S.root=app.querySelector('.rd');
  if(tab==='dias') dias(); else live();
};
window.MAT_RADAR_DBG={S:S,info:info,iso:iso,select:function(h){ select(h,false); }};
document.addEventListener('visibilitychange',function(){ if(!document.hidden&&alive()&&S.timer) poll(); });
})();
