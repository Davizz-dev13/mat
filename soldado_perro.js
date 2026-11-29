/* M.A.T — «Crea tu compañero»: perro de trabajo militar junto a tu soldado (solo en «Crea tu soldado» y en las cartas; no entra en ningún juego).
   Modelos 3D: uno por raza y color, generados para M.A.T con TRELLIS-2 (Microsoft, licencia MIT: https://github.com/microsoft/TRELLIS.2)
   a partir de fotos de estudio sintéticas de cada raza; arnés táctico y gafas de combate genéricos (sin insignias ni marcas), de momento
   solo en el malinois leonado. Datos de cada raza con su fuente (FCI, AKC y fuentes militares). */
import * as THREE from './three.module.min.js';
const EN=()=>window.MAT_LANG==='en';
const L=(es,en)=>EN()?en:es;
const LL=a=>Array.isArray(a)?(EN()?a[1]:a[0]):a;
const VER=(document.querySelector('script[data-v]')||{getAttribute(){return '1';}}).getAttribute('data-v');
const lb=x=>Math.round(x*0.45359237);
/* ---------- razas (solo con uso militar o policial documentado) ---------- */
const S={
 fci15:['FCI, estándar n.º 15 (Pastor belga)','https://www.fci.be/Nomenclature/Standards/015g01-en.pdf'],
 akcmal:['AKC, Belgian Malinois','https://www.akc.org/dog-breeds/belgian-malinois/'],
 fci166:['FCI, estándar n.º 166 (Pastor alemán)','https://www.fci.be/Nomenclature/Standards/166g01-en.pdf'],
 fci122:['FCI, estándar n.º 122 (Labrador retriever)','https://www.fci.be/Nomenclature/Standards/122g08-en.pdf'],
 akclab:['AKC, Labrador Retriever','https://www.akc.org/dog-breeds/labrador-retriever/'],
 fci223:['FCI, estándar n.º 223 (Pastor holandés)','https://www.fci.be/Nomenclature/Standards/223g01-en.pdf'],
 akcdut:['AKC, Dutch Shepherd','https://www.akc.org/dog-breeds/dutch-shepherd/'],
 dod:['Departamento de Defensa de EE. UU., «Four-Legged Fighters»','https://www.war.gov/multimedia/experience/four-legged-fighters/'],
 conan:['Wikipedia, «Conan (military dog)»','https://en.wikipedia.org/wiki/Conan_(military_dog)'],
 army:['U.S. Army, «Dogs on duty» (2025)','https://www.army.mil/article/286810/dogs_on_duty'],
 apg:['DVIDS, perros militares de Aberdeen Proving Ground','https://www.dvidshub.net/news/568044/unwavering-guardians-inside-aberdeen-proving-ground-military-working-dog-program'],
 wgsd:['Wikipedia, «German Shepherd»','https://en.wikipedia.org/wiki/German_Shepherd'],
 afm:['Air & Space Forces Magazine, «Mighty Dogs of the Military»','https://www.airandspaceforces.com/article/0208dogs/'],
 wlab:['Wikipedia, «Labrador Retriever»','https://en.wikipedia.org/wiki/Labrador_Retriever'],
 dvdut:['DVIDS, Ddunn (pastor holandés, Policía Militar del Ejército de EE. UU.)','https://www.dvidshub.net/image/7642321/military-working-dog-and-his-handler-pose-photo'],
 wdut:['Wikipedia, «Dutch Shepherd»','https://en.wikipedia.org/wiki/Dutch_Shepherd'],
 gc:['Colegio de Veterinarios de Madrid: razas del Servicio Cinológico de la Guardia Civil','https://www.colvema.org/noticia/4357'],
};
export const RAZAS=[
 {id:'mal', n:['Pastor belga malinois','Belgian Malinois'], wh:[62,58],
  h:[[60,66],[56,62]], hs:'fci15', kg:[[25,30],[20,25]], ks:'fci15',
  coats:[['leo',['Leonado carbonado','Fawn with black overlay'],'fawn',{c:0x9e7a50,ov:0.5},'#9e7a50'],['cao',['Caoba carbonado','Mahogany with black overlay'],'fawn',{c:0x87532f,ov:0.55},'#87532f']], cs:['fci15','akcmal'],
  cnote:['El estándar solo admite leonado con «carbonado» (puntas negras) y máscara negra; un malinois negro no entra en el estándar.','The standard only allows fawn with black overlay and a black mask; a black Malinois is outside the standard.'],
  roles:[[['Patrulla y detección de explosivos','Patrol and explosives detection'],'dod'],[['Patrulla y detección de drogas','Patrol and drug detection'],'dod'],[['Operaciones especiales (p. ej. Conan, incursión de Barisha, 2019)','Special operations (e.g. Conan, Barisha raid, 2019)'],'conan'],[['Guardia Civil (Servicio Cinológico)','Spanish Guardia Civil (dog service)'],'gc']],
  note:['El Departamento de Defensa de EE. UU. solo cría malinois en su programa de cachorros.','The US Department of Defense only breeds Malinois in its puppy programme.'], ns:'dod'},
 {id:'ale', n:['Pastor alemán','German Shepherd'], wh:[62.5,57.5],
  h:[[60,65],[55,60]], hs:'fci166', kg:[[30,40],[22,32]], ks:'fci166',
  coats:[['nyf',['Negro y fuego','Black and tan'],'bt',{c:0x86582f,k:0x1b1a18},'#86582f'],['sab',['Gris (sable)','Grey sable'],'sable',{c:0x9a8b70,d:0x3a342c},'#9a8b70'],['neg',['Negro','Black'],'solid',{c:0x1d1c1b},'#1d1c1b']], cs:['fci166'],
  roles:[[['Patrulla y detección de explosivos','Patrol and explosives detection'],'apg'],[['Rastreo de personas y detención','Tracking and apprehension'],'wgsd'],[['Búsqueda y rescate','Search and rescue'],'wgsd'],[['Detección de drogas y minas','Drug and mine detection'],'wgsd'],[['Guardia Civil (Servicio Cinológico)','Spanish Guardia Civil (dog service)'],'gc']]},
 {id:'lab', n:['Labrador retriever','Labrador Retriever'], wh:[56.5,55], lab:1,
  h:[[56,57],[54,56]], hs:'fci122', kg:[[lb(65),lb(80)],[lb(55),lb(70)]], ks:'akclab', kgn:[['65–80 lb','65–80 lb'],['55–70 lb','55–70 lb']],
  coats:[['neg',['Negro','Black'],'solid',{c:0x1a1918},'#1a1918'],['ama',['Amarillo','Yellow'],'solid',{c:0xd9b77c,d:0.05},'#d9b77c'],['roj',['Rojo zorro','Fox red'],'solid',{c:0x9a6236,d:0.05},'#9a6236'],['cho',['Chocolate','Chocolate'],'solid',{c:0x55341f,nose:0x3e2416},'#55341f']], cs:['fci122'],
  cnote:['Modelado con la complexión de línea de trabajo («field»), más ligera. «Americano» e «inglés» son nombres informales de las líneas de trabajo y de exposición, no razas distintas: la FCI reconoce una sola raza.','Modelled with the lighter working («field») build. «American» and «English» are informal names for the field and show lines, not separate breeds: the FCI recognises a single breed.'], cns:'wlab',
  roles:[[['Búsqueda de explosivos sin correa (Specialized Search Dog)','Off-leash explosives search (Specialized Search Dog)'],'afm'],[['Detección de bombas y búsqueda y rescate','Bomb detection and search and rescue'],'wlab'],[['Guardia Civil (Servicio Cinológico)','Spanish Guardia Civil (dog service)'],'gc']],
  note:['En Irak, el labrador Grek volaba en helicóptero con gafas y orejeras protectoras.','In Iraq, the Labrador Grek flew in helicopters wearing protective goggles and ear muffs.'], ns:'afm'},
 {id:'hol', n:['Pastor holandés','Dutch Shepherd'], wh:[59.5,57.5],
  h:[[57,62],[55,60]], hs:'fci223', kg:[[lb(42),lb(75)],[lb(42),lb(75)]], ks:'akcdut', kgn:[['42–75 lb, sin distinguir sexo','42–75 lb, not split by sex'],['42–75 lb, sin distinguir sexo','42–75 lb, not split by sex']], kgall:1,
  coats:[['oro',['Atigrado dorado','Gold brindle'],'brindle',{c:0xb98a4f},'#b98a4f'],['pla',['Atigrado plateado','Silver brindle'],'brindle',{c:0x9c9a90},'#9c9a90']], cs:['fci223'],
  roles:[[['Patrulla y detección de explosivos','Patrol and explosives detection'],'dvdut'],[['Perro policía, rastreo y búsqueda','Police dog, tracking and search'],'wdut'],[['Guardia Civil (Servicio Cinológico)','Spanish Guardia Civil (dog service)'],'gc']]},
];
export const VESTS=[['coy',['Coyote','Coyote'],0x7a6748],['ver',['Verde','Ranger green'],0x4b5239],['neg',['Negro','Black'],0x27292b]];
export const SRC=S; export const LBL={L,LL,EN};
export function raza(id){ return RAZAS.find(r=>r.id===id)||RAZAS[0]; }
export function nameClean(n){ return typeof n==='string'?n.normalize('NFC').replace(/[^\p{L}\p{N} '\-.]/gu,'').replace(/\s+/g,' ').trim().slice(0,16):''; }
export function norm(p){ if(!p||typeof p!=='object') return null; const r=raza(p.r); const c=r.coats.find(c=>c[0]===p.c)?p.c:r.coats[0][0]; return {r:r.id,c,v:p.v===0?0:1,g:p.g===0?0:1,vc:VESTS.find(v=>v[0]===p.vc)?p.vc:'coy',s:p.s==='f'?'f':'m',b:p.b==='s'?'s':'f',po:p.po==='s'?'s':'d',n:nameClean(p.n)}; }

/* ---------- 3D ----------
   Un modelo 3D por raza y color (m3d/perro/<raza>_<color>.glb; el labrador también por línea: lab_f_* trabajo, lab_s_* exposición).
   Cada uno se generó para M.A.T a partir de una foto de estudio sintética de la raza con TRELLIS-2 (Microsoft, licencia MIT:
   https://github.com/microsoft/TRELLIS.2), y se comprimió (meshopt + texturas WebP). Solo se descarga el del perro elegido.
   Chaleco táctico y gafas de combate: de momento solo en el malinois leonado, con el equipo ya modelado en su propia versión
   (mal_leo_v chaleco, mal_leo_g gafas, mal_leo_vg ambos; genéricos, sin insignias ni marcas). En las demás razas no se ofrece aún. */
const MD={"ale_neg":[0.5743,[1.0,0.0,0.0,0.0,0.0,1.0,0.0,0.0,0.0,0.0,1.0,0.0,-0.00018,0.40525,-0.00049,1.0]],"ale_nyf":[0.5374,[0.0,0.0,-1.0,0.0,0.0,1.0,0.0,0.0,1.0,0.0,0.0,0.0,-0.00083,0.39843,-0.00084,1.0]],"ale_sab":[0.5747,[0.0,0.0,1.0,0.0,0.0,1.0,0.0,0.0,-1.0,0.0,0.0,0.0,-8e-05,0.42141,-0.0,1.0]],"hol_oro":[0.5739,[1.0,0.0,0.0,0.0,0.0,1.0,0.0,0.0,0.0,0.0,1.0,0.0,0.00014,0.40591,-0.00095,1.0]],"hol_pla":[0.6176,[1.0,0.0,0.0,0.0,0.0,1.0,0.0,0.0,0.0,0.0,1.0,0.0,-0.00277,0.45008,-0.00329,1.0]],"lab_f_ama":[0.5819,[1.0,0.0,0.0,0.0,0.0,1.0,0.0,0.0,0.0,0.0,1.0,0.0,-0.00286,0.37491,-0.00219,1.0]],"lab_f_cho":[0.5386,[1.0,0.0,0.0,0.0,0.0,1.0,0.0,0.0,0.0,0.0,1.0,0.0,-0.00316,0.35046,0.00012,1.0]],"lab_f_neg":[0.5572,[1.0,0.0,0.0,0.0,0.0,1.0,0.0,0.0,0.0,0.0,1.0,0.0,-0.00047,0.37192,-0.0001,1.0]],"lab_f_roj":[0.6321,[1.0,0.0,0.0,0.0,0.0,1.0,0.0,0.0,0.0,0.0,1.0,0.0,0.00486,0.42668,0.00074,1.0]],"lab_s_ama":[0.5182,[1.0,0.0,0.0,0.0,0.0,1.0,0.0,0.0,0.0,0.0,1.0,0.0,0.00061,0.34287,-0.00139,1.0]],"lab_s_cho":[0.5503,[1.0,0.0,0.0,0.0,0.0,1.0,0.0,0.0,0.0,0.0,1.0,0.0,-0.00138,0.36869,-0.0001,1.0]],"lab_s_neg":[0.5425,[1.0,0.0,0.0,0.0,0.0,1.0,0.0,0.0,0.0,0.0,1.0,0.0,-2e-05,0.36024,-9e-05,1.0]],"lab_s_roj":[0.528,[1.0,0.0,0.0,0.0,0.0,1.0,0.0,0.0,0.0,0.0,1.0,0.0,6e-05,0.34513,0.00035,1.0]],"mal_cao":[0.6141,[1.0,0.0,0.0,0.0,0.0,1.0,0.0,0.0,0.0,0.0,1.0,0.0,0.0047,0.43021,-0.00235,1.0]],"mal_leo":[0.6247,[1.0,0.0,0.0,0.0,0.0,1.0,0.0,0.0,0.0,0.0,1.0,0.0,0.00041,0.44924,-0.00156,1.0]],"mal_leo_v":[0.6433,[0.0,0.0,1.0,0.0,0.0,1.0,0.0,0.0,-1.0,0.0,0.0,0.0,0.00117,0.43745,-0.00063,1.0]],"mal_leo_g":[0.6033,[1.0,0.0,0.0,0.0,0.0,1.0,0.0,0.0,0.0,0.0,1.0,0.0,-0.0,0.42981,-0.00063,1.0]],"mal_leo_vg":[0.5939,[1.0,0.0,0.0,0.0,0.0,1.0,0.0,0.0,0.0,0.0,1.0,0.0,0.00243,0.43551,-0.00114,1.0]],"lab_f_cho_v":[0.508,[1.0,0.0,0.0,0.0,0.0,1.0,0.0,0.0,0.0,0.0,1.0,0.0,-0.0001,0.33755,-0.00024,1.0]],"lab_f_cho_g":[0.4971,[1.0,0.0,0.0,0.0,0.0,1.0,0.0,0.0,0.0,0.0,1.0,0.0,-3e-05,0.34174,-0.00017,1.0]],"lab_f_cho_vg":[0.6203,[1.0,0.0,0.0,0.0,0.0,1.0,0.0,0.0,0.0,0.0,1.0,0.0,-0.00912,0.37245,-0.00048,1.0]],"ale_nyf_v":[0.5606,[0.0,0.0,-1.0,0.0,0.0,1.0,0.0,0.0,1.0,0.0,0.0,0.0,-0.00048,0.39163,0.00031,1.0]],"ale_nyf_g":[0.5397,[0.0,0.0,-1.0,0.0,0.0,1.0,0.0,0.0,1.0,0.0,0.0,0.0,-0.0009,0.39872,-0.0009,1.0]],"ale_nyf_vg":[0.5617,[0.0,0.0,1.0,0.0,0.0,1.0,0.0,0.0,-1.0,0.0,0.0,0.0,-0.00022,0.39707,0.0003,1.0]],"mal_cao_v":[0.5951,[1.0,0.0,0.0,0.0,0.0,1.0,0.0,0.0,0.0,0.0,1.0,0.0,-0.00611,0.41502,-0.00091,1.0]],"mal_cao_g":[0.6106,[1.0,0.0,0.0,0.0,0.0,1.0,0.0,0.0,0.0,0.0,1.0,0.0,-0.01142,0.42133,-0.00047,1.0]],"mal_cao_vg":[0.5464,[1.0,0.0,0.0,0.0,0.0,1.0,0.0,0.0,0.0,0.0,1.0,0.0,0.0009,0.37717,-0.00073,1.0]],"ale_neg_v":[0.6069,[1.0,0.0,0.0,0.0,0.0,1.0,0.0,0.0,0.0,0.0,1.0,0.0,-0.00109,0.40272,-0.00058,1.0]],"ale_neg_g":[0.5856,[1.0,0.0,0.0,0.0,0.0,1.0,0.0,0.0,0.0,0.0,1.0,0.0,-0.00483,0.405,-0.00072,1.0]],"ale_neg_vg":[0.6058,[1.0,0.0,0.0,0.0,0.0,1.0,0.0,0.0,0.0,0.0,1.0,0.0,0.00619,0.39826,-0.0021,1.0]],"ale_sab_v":[0.6171,[1.0,0.0,0.0,0.0,0.0,1.0,0.0,0.0,0.0,0.0,1.0,0.0,0.0004,0.41553,-0.00151,1.0]],"ale_sab_g":[0.5804,[1.0,0.0,0.0,0.0,0.0,1.0,0.0,0.0,0.0,0.0,1.0,0.0,0.00147,0.42656,0.00058,1.0]],"ale_sab_vg":[0.5851,[0.0,0.0,1.0,0.0,0.0,1.0,0.0,0.0,-1.0,0.0,0.0,0.0,0.00026,0.41579,-0.00049,1.0]],"hol_oro_v":[0.6186,[0.0,0.0,1.0,0.0,0.0,1.0,0.0,0.0,-1.0,0.0,0.0,0.0,-0.00014,0.40636,0.00018,1.0]],"hol_oro_g":[0.5635,[0.0,0.0,1.0,0.0,0.0,1.0,0.0,0.0,-1.0,0.0,0.0,0.0,-0.00024,0.39843,-8e-05,1.0]],"hol_oro_vg":[0.6328,[0.0,0.0,-1.0,0.0,0.0,1.0,0.0,0.0,1.0,0.0,0.0,0.0,-0.00059,0.41594,-0.00034,1.0]],"hol_pla_v":[0.5907,[0.0,0.0,1.0,0.0,0.0,1.0,0.0,0.0,-1.0,0.0,0.0,0.0,-0.00336,0.42761,-0.00037,1.0]],"hol_pla_g":[0.5751,[1.0,0.0,0.0,0.0,0.0,1.0,0.0,0.0,0.0,0.0,1.0,0.0,-0.00481,0.42618,4e-05,1.0]],"hol_pla_vg":[0.605,[-1.0,0.0,-0.0,0.0,0.0,1.0,0.0,0.0,0.0,0.0,-1.0,0.0,-0.14059,0.44028,0.096,1.0]],"lab_f_neg_v":[0.5337,[1.0,0.0,0.0,0.0,0.0,1.0,0.0,0.0,0.0,0.0,1.0,0.0,-0.00033,0.35166,1e-05,1.0]],"lab_f_neg_g":[0.5489,[1.0,0.0,0.0,0.0,0.0,1.0,0.0,0.0,0.0,0.0,1.0,0.0,0.0018,0.34908,-0.00033,1.0]],"lab_f_neg_vg":[0.5185,[1.0,0.0,0.0,0.0,0.0,1.0,0.0,0.0,0.0,0.0,1.0,0.0,-0.00128,0.34478,-0.00025,1.0]],"lab_f_ama_v":[0.5739,[1.0,0.0,0.0,0.0,0.0,1.0,0.0,0.0,0.0,0.0,1.0,0.0,0.00681,0.37727,-7e-05,1.0]],"lab_f_ama_g":[0.5457,[1.0,0.0,0.0,0.0,0.0,1.0,0.0,0.0,0.0,0.0,1.0,0.0,-0.00026,0.36315,-0.00086,1.0]],"lab_f_ama_vg":[0.454,[1.0,0.0,0.0,0.0,0.0,1.0,0.0,0.0,0.0,0.0,1.0,0.0,-0.00791,0.31295,-0.00022,1.0]],"lab_f_roj_v":[0.6676,[1.0,0.0,0.0,0.0,0.0,1.0,0.0,0.0,0.0,0.0,1.0,0.0,-0.00229,0.40433,0.00026,1.0]],"lab_f_roj_g":[0.5968,[1.0,0.0,0.0,0.0,0.0,1.0,0.0,0.0,0.0,0.0,1.0,0.0,-0.00136,0.39756,-0.00216,1.0]],"lab_f_roj_vg":[0.639,[1.0,0.0,0.0,0.0,0.0,1.0,0.0,0.0,0.0,0.0,1.0,0.0,0.00367,0.39755,-0.00243,1.0]],"lab_s_cho_v":[0.5626,[1.0,0.0,0.0,0.0,0.0,1.0,0.0,0.0,0.0,0.0,1.0,0.0,-0.00035,0.36889,0.00429,1.0]],"lab_s_cho_g":[0.5338,[1.0,0.0,0.0,0.0,0.0,1.0,0.0,0.0,0.0,0.0,1.0,0.0,0.00016,0.36282,-0.00018,1.0]],"lab_s_cho_vg":[0.6609,[1.0,0.0,0.0,0.0,0.0,1.0,0.0,0.0,0.0,0.0,1.0,0.0,0.00645,0.40914,-4e-05,1.0]],"lab_s_neg_v":[0.6064,[1.0,0.0,0.0,0.0,0.0,1.0,0.0,0.0,0.0,0.0,1.0,0.0,-0.00793,0.37486,0.00035,1.0]],"lab_s_neg_g":[0.655,[1.0,0.0,0.0,0.0,0.0,1.0,0.0,0.0,0.0,0.0,1.0,0.0,0.00223,0.42951,-0.00014,1.0]],"lab_s_neg_vg":[0.6246,[1.0,0.0,0.0,0.0,0.0,1.0,0.0,0.0,0.0,0.0,1.0,0.0,0.00069,0.38522,0.00474,1.0]],"lab_s_ama_v":[0.5391,[1.0,0.0,0.0,0.0,0.0,1.0,0.0,0.0,0.0,0.0,1.0,0.0,0.00014,0.34496,-0.00061,1.0]],"lab_s_ama_g":[0.5161,[1.0,0.0,0.0,0.0,0.0,1.0,0.0,0.0,0.0,0.0,1.0,0.0,0.00494,0.344,-0.00181,1.0]],"lab_s_ama_vg":[0.555,[1.0,0.0,0.0,0.0,0.0,1.0,0.0,0.0,0.0,0.0,1.0,0.0,0.00643,0.34214,-0.00205,1.0]],"lab_s_roj_v":[0.5263,[1.0,0.0,0.0,0.0,0.0,1.0,0.0,0.0,0.0,0.0,1.0,0.0,-0.00203,0.34386,-0.00172,1.0]],"lab_s_roj_g":[0.5363,[1.0,0.0,0.0,0.0,0.0,1.0,0.0,0.0,0.0,0.0,1.0,0.0,-0.01431,0.34852,-2e-05,1.0]],"lab_s_roj_vg":[0.5277,[1.0,0.0,0.0,0.0,0.0,1.0,0.0,0.0,0.0,0.0,1.0,0.0,-0.00906,0.34684,-0.00081,1.0]]};
const GL={}; let GLR=null;
function loader(){ if(!GLR) GLR=import('./gltf.min.js').then(G=>{ const l=new G.GLTFLoader(); if(G.MeshoptDecoder) l.setMeshoptDecoder(G.MeshoptDecoder); return l; }).catch(e=>{ GLR=null; throw e; }); return GLR; }
function load(id){ if(!GL[id]) GL[id]=loader().then(l=>new Promise((res,rej)=>l.load('m3d/perro/'+id+'.glb?v='+VER,res,undefined,rej))).then(g=>{ g.scene.traverse(o=>{ if(o.isMesh&&o.material&&o.material.isMeshStandardMaterial){ o.material.metalness=0; o.material.metalnessMap=null; o.material.needsUpdate=true; } }); return g; }).catch(e=>{ delete GL[id]; throw e; }); return GL[id]; }
function keyOf(p){ const R=raza(p.r); const c=(R.coats.find(x=>x[0]===p.c)||R.coats[0])[0]; return R.lab?'lab_'+(p.b==='s'?'s':'f')+'_'+c:R.id+'_'+c; }
export function gearOK(p){ const k=keyOf(norm(p)||{}); return !!(MD[k+'_v']&&MD[k+'_g']&&MD[k+'_vg']); }
function bakeOf(p,k){ if(!(p.v||p.g)) return null; const id=k+'_'+(p.v?'v':'')+(p.g?'g':''); return MD[id]?id:null; }
/* Pose «Sentado»: modelo propio por perro y equipo (<id>_sit.glb); solo se ofrece si existe ese modelo. */
function mid(p){ const k=keyOf(p), b=bakeOf(p,k), id=b||k; return p.po==='s'&&MD[id+'_sit']?id+'_sit':id; }
export function sitOK(p){ p=norm(p); if(!p) return false; const k=keyOf(p), b=bakeOf(p,k); return !!MD[(b||k)+'_sit']; }
export function prefetch(p){ try{ p=norm(p||{r:'mal',c:'leo',v:1,g:0}); load(mid(p)).catch(()=>{}); }catch(e){} }
export async function build(p){ p=norm(p); const R=raza(p.r); const k=keyOf(p), b=bakeOf(p,k), id=mid(p); const md=MD[id]||MD[k];
  const gl=await load(id); const sc=gl.scene.clone(true); sc.applyMatrix4(new THREE.Matrix4().fromArray(md[1]));
  sc.traverse(o=>{ if(o.isMesh){ o.castShadow=true; o.receiveShadow=true; } });
  const inner=new THREE.Group(); inner.add(sc);
  const wh=(R.wh[p.s==='f'?1:0])/100; inner.scale.setScalar(wh/md[0]);
  const dog=new THREE.Group(); dog.add(inner); dog.userData={p,R,wh,vest:b&&p.v?[sc]:[],gog:b&&p.g?[sc]:[],id}; dog.updateMatrixWorld(true); return dog; }

/* ---------- en el visor 3D de «Crea tu soldado»: el perro, de pie a la izquierda del soldado (fuera de la foto del soldado) ---------- */
const _q1=new THREE.Quaternion(), _q2=new THREE.Quaternion();
/* encuadre: con perro, soldado y perro caben enteros en cualquier giro de la cámara (como la postura tumbado) */
function refit(v){ try{ let pose=''; try{ pose=localStorage.getItem('mat_soldado_pose')||''; }catch(e){} if(v.V.fitAll) v.V.fitAll(v._perro||pose==='tumbado'?0.92:0,0.3); else if(v.V.recenter) v.V.recenter(); }catch(e){} }
function place(v){ const P_=v&&v._perro; if(!P_||!v.body||!v.V) return false; const dog=P_.dog, H=v.V.holder; H.updateMatrixWorld(true);
  const o=v.body.localToWorld(new THREE.Vector3()); H.worldToLocal(o); let pose=''; try{ pose=localStorage.getItem('mat_soldado_pose')||''; }catch(e){}
  v.body.getWorldQuaternion(_q1); H.getWorldQuaternion(_q2); const rel=_q2.invert().multiply(_q1); const fw=new THREE.Vector3(0,0,1).applyQuaternion(rel); fw.y=0; if(fw.lengthSq()<1e-6) fw.set(0,0,1); fw.normalize(); const yaw=Math.atan2(fw.x,fw.z);
  const sk=[o.x,o.y,o.z,yaw,pose,v.holder?v.holder.scale.x:1].map(n=>typeof n==='number'?n.toFixed(3):n).join(','); if(sk===P_.sk) return false; P_.sk=sk;
  /* hueco junto al costado izquierdo del soldado (su caja real en esta postura, con arma y ghillie) */ let bx=null; try{ const bb=new THREE.Box3(), tb=new THREE.Box3(), inv=new THREE.Matrix4().copy(H.matrixWorld).invert();
    v.body.traverse(m=>{ if(!m.visible||!(m.isMesh||m.isSkinnedMesh)) return; if(m.isSkinnedMesh){ m.boundingBox=null; m.computeBoundingBox(); tb.copy(m.boundingBox); } else { if(!m.geometry) return; if(!m.geometry.boundingBox) m.geometry.computeBoundingBox(); tb.copy(m.geometry.boundingBox); } tb.applyMatrix4(m.matrixWorld).applyMatrix4(inv); if(isFinite(tb.min.x)&&isFinite(tb.max.x)) bb.union(tb); });
    if(!bb.isEmpty()) bx=bb; }catch(e){}
  const db=P_.db||(P_.db=(()=>{ const b=new THREE.Box3().setFromObject(dog.clone()); const g=new THREE.Box3(); const d0=dog.position.clone(); return {hw:Math.max(0.1,(b.max.x-b.min.x)/2)}; })());
  const side=new THREE.Vector3(Math.cos(yaw),0,-Math.sin(yaw)); let gap=0.66, tz=o.z-fw.z*0.12, tx;
  if(bx&&Math.abs(yaw)<0.3){ tx=Math.max(o.x+0.62,bx.max.x+0.30); tz=Math.max(bx.min.z+0.35,Math.min(bx.max.z-0.35,(bx.min.z+bx.max.z)/2)); if(bx.max.z-bx.min.z<0.7) tz=(bx.min.z+bx.max.z)/2-0.1; } else { tx=o.x+side.x*gap-fw.x*0.12; tz=o.z+side.z*gap-fw.z*0.12; }
  const gy=bx?Math.min(o.y,bx.min.y):o.y;
  dog.position.set(tx,gy,tz); dog.rotation.set(0,yaw,0); dog.updateMatrixWorld(true); return true; }
export async function attach(v,p){ p=norm(p); detach(v); if(!p||!v||!v.V) return null; const tok={}; v._perroTok=tok; const dog=await build(p); if(v._perroTok!==tok||!v.V.holder) return null;
  dog.traverse(m=>{ if(m.material&&m.material.isMeshStandardMaterial){ m.material.envMapIntensity=m.material.vertexColors?0.5:0.7; if(m.material.vertexColors) m.material.color.setRGB(0.8,0.78,0.76); } });
  v._perro={dog,p}; v.V.holder.add(dog); window.__PV=v; place(v); refit(v); v.V.redraw&&v.V.redraw();
  v._perro.iv=setInterval(()=>{ if(!dog.parent||!v.V.holder.parent&&!v.V.scene){ clearInterval(v._perro&&v._perro.iv); return; } if(place(v)){ refit(v); v.V.redraw&&v.V.redraw(); } },450); return dog; }
export function detach(v){ if(!v) return; v._perroTok=null; const P_=v._perro; if(!P_) return; clearInterval(P_.iv); if(P_.dog.parent) P_.dog.parent.remove(P_.dog); dispose(P_.dog); v._perro=null; refit(v); v.V&&v.V.redraw&&v.V.redraw(); }
function dispose(o){ /* mallas y texturas compartidas con la caché de modelos: no se liberan aquí */ }
/* foto del soldado con su perro (para la carta conjunta): el perro entra un momento en el cuerpo del soldado para que la foto lo encuadre */
export function shot(v,w,h){ const P_=v&&v._perro; if(!P_||!v.body) return v&&v.snapshot?v.snapshot(w,h):null; const dog=P_.dog, H=v.V.holder; place(v); v.body.attach(dog);
  try{ return v.snapshot(w,h,{yaw:0.5}); } finally{ H.attach(dog); place(v); } }

/* ---------- fotos sueltas del perro (vista previa y carta del perro) ---------- */
let RR=null;
function rend(){ if(RR) return RR; const cv=document.createElement('canvas'); let R=null; try{ R=new THREE.WebGLRenderer({canvas:cv,antialias:true,alpha:true,preserveDrawingBuffer:true}); }catch(e){ return null; } R.setClearColor(0x000000,0); R.outputColorSpace=THREE.SRGBColorSpace; R.toneMapping=THREE.ACESFilmicToneMapping;
  const sc=new THREE.Scene(); import('./gltf.min.js').then(G=>{ if(G.RoomEnvironment){ const pm=new THREE.PMREMGenerator(R); sc.environment=pm.fromScene(new G.RoomEnvironment(),0.04).texture; sc.environmentIntensity=0.6; } }).catch(()=>{}); sc.add(new THREE.HemisphereLight(0xf4f1ea,0x4a4638,1.25)); const d=new THREE.DirectionalLight(0xffffff,2.3); d.position.set(2.2,4,3); sc.add(d); const d2=new THREE.DirectionalLight(0xdfe6ff,0.6); d2.position.set(-3,2,-2); sc.add(d2); RR={R,sc,cv}; return RR; }
export async function photo(p,w,h,o){ o=o||{}; const X=rend(); if(!X) return null; const dog=await build(p); await import('./gltf.min.js').catch(()=>null); await new Promise(r=>setTimeout(r,0)); dog.traverse(m=>{ if(m.material&&m.material.vertexColors&&m.material.isMeshStandardMaterial) m.material.color.setRGB(0.85,0.83,0.8); }); X.sc.add(dog); dog.updateMatrixWorld(true);
  const bb=new THREE.Box3().setFromObject(dog), c=bb.getCenter(new THREE.Vector3()), s=bb.getSize(new THREE.Vector3()); const yaw=o.yaw!=null?o.yaw:0.85, pit=o.pitch!=null?o.pitch:0.12, fov=22;
  const cam=new THREE.PerspectiveCamera(fov,w/h,0.02,50); const L_=Math.max(s.x,s.y,s.z), d=L_*0.5/Math.tan(fov*Math.PI/360)*1.25*Math.max(1,(h/w)*1.1);
  cam.position.set(c.x+Math.sin(yaw)*Math.cos(pit)*d,c.y+Math.sin(pit)*d,c.z+Math.cos(yaw)*Math.cos(pit)*d); cam.lookAt(c);
  X.R.setPixelRatio(1); X.R.setSize(w,h,false); X.R.render(X.sc,cam); X.sc.remove(dog); dispose(dog);
  const out=document.createElement('canvas'); out.width=w; out.height=h; out.getContext('2d').drawImage(X.cv,0,0); if(o.full) return out;
  try{ const dt=out.getContext('2d').getImageData(0,0,w,h).data; let x0=w,x1=-1,y0=h,y1=-1; for(let yy=0;yy<h;yy+=2){ const ro=yy*w*4; for(let xx=0;xx<w;xx+=2){ if(dt[ro+xx*4+3]>12){ if(xx<x0)x0=xx; if(xx>x1)x1=xx; if(yy<y0)y0=yy; if(yy>y1)y1=yy; } } }
    if(x1>x0&&y1>y0){ x0=Math.max(0,x0-3); y0=Math.max(0,y0-3); x1=Math.min(w-1,x1+3); y1=Math.min(h-1,y1+3); const o2=document.createElement('canvas'); o2.width=x1-x0+1; o2.height=y1-y0+1; o2.getContext('2d').drawImage(out,x0,y0,o2.width,o2.height,0,0,o2.width,o2.height); return o2; } }catch(e){}
  return out; }

/* ---------- textos ---------- */
const F='system-ui,-apple-system,"Segoe UI",Roboto,Helvetica,Arial,sans-serif';
const nf=x=>Number(x).toLocaleString(EN()?'en-GB':'es-ES');
export function info(p){ p=norm(p); if(!p) return null; const R=raza(p.r), co=R.coats.find(c=>c[0]===p.c)||R.coats[0], f=p.s==='f'?1:0;
  const hh=R.h[f], kk=R.kg[f]; return { name:p.n, breed:LL(R.n), coat:LL(co[1]), sex:f?L('Hembra','Female'):L('Macho','Male'), build:R.lab?(p.b==='s'?L('línea de exposición (más robusta)','show line (stockier)'):L('línea de trabajo','working (field) line')):'',
    h:hh[0]+'–'+hh[1]+' cm', hs:S[R.hs], kg:R.kgall?nf(kk[0])+'–'+nf(kk[1])+' kg':nf(kk[0])+'–'+nf(kk[1])+' kg', kgn:R.kgn?LL(R.kgn[f]):'', ks:S[R.ks], roles:R.roles.map(r=>[LL(r[0]),S[r[1]]]), uses:R.roles.map(r=>LL(r[0]).replace(/\s*\(.*\)\s*$/,'')).filter(u=>!/Guardia Civil/.test(u)).slice(0,3), note:R.note?[LL(R.note),S[R.ns]]:null, cnote:R.cnote?[LL(R.cnote),S[R.cns||R.cs[0]]]:null, cs:R.cs.map(k=>S[k]),
    vest:p.v&&gearOK(p)?L('Arnés táctico (coyote)','Tactical harness (coyote)'):'', gog:p.g&&gearOK(p)?L('Gafas tácticas','Tactical goggles'):'' }; }
const SRC_SHORT=k=>k[0].replace(/^Wikipedia, /,'Wikipedia ').replace(/, estándar n\.º (\d+).*/,' n.º $1').replace(/^Departamento de Defensa de EE\. UU\., /,'DoD ');
function srcShort(s){ if(!s) return ''; const t=s[0]; if(/^FCI/.test(t)) return EN()?t.replace(/estándar n\.º (\d+).*/,'standard no. $1').replace(/,/,''):t.replace(/, estándar/,'').replace(/ \(.*/,''); if(/^AKC/.test(t)) return 'AKC'; if(/Defensa/.test(t)) return EN()?'US DoD':'DoD EE. UU.'; if(/^U\.S\. Army/.test(t)) return 'U.S. Army'; if(/^DVIDS/.test(t)) return 'DVIDS'; if(/Air & Space/.test(t)) return 'Air & Space Forces Mag.'; if(/Colegio/.test(t)) return EN()?'Madrid Vet. College':'Col. Veterinarios Madrid'; if(/^Wikipedia/.test(t)) return 'Wikipedia'; return t; }
export function stamp(cv,p){ const I=info(p); if(!I) return cv; const x=cv.getContext('2d'); const px=40, py=160, pw=470;
  /* carta conjunta: ficha del perro en una columna estrecha arriba a la derecha de la foto (cielo, a la derecha del soldado y
     por encima del perro), sin tapar al soldado: nombre y raza, sexo, alto y peso de su sexo, para qué se utiliza y fuentes */
  const bw=170, tw=bw-22, bx=px+pw-10-bw, by=py+12; x.save();
  const rows=[]; const add=(t,f,c,lh,wrap)=>{ x.font=f; (wrap?wrapT(x,t,tw):[t]).forEach(l=>rows.push([l,f,c,lh])); };
  const lab=(t)=>add(t,'700 12px '+F,'#9fae8c',16), val=(t,c)=>add(t,'700 17px '+F,c||'#ffffff',23,1);
  if(I.name) add(I.name,'800 21px '+F,'#ffffff',24,1); add(I.breed,(I.name?'600 15px ':'800 18px ')+F,I.name?'#d5dccb':'#ffffff',20,1); rows.push(['',null,null,6]);
  lab(L('SEXO','SEX')); val(I.sex,'#f1d77a'); lab(L('ALTO A LA CRUZ','HEIGHT AT WITHERS')); val(I.h); lab(L('PESO','WEIGHT')); val(I.kg);
  lab(L('SE UTILIZA PARA','USED FOR')); I.uses.forEach(u=>add('· '+u,'500 14px '+F,'#eef1ea',18,1));
  const sk=[]; [I.hs,I.ks].concat(I.roles.slice(0,4).map(r=>r[1])).forEach(q=>{ const t=srcShort(q); if(t&&sk.indexOf(t)<0) sk.push(t); }); rows.push(['',null,null,6]); add(L('Fuentes: ','Sources: ')+sk.join(', '),'500 11px '+F,'#aab69a',14,1);
  const bh=rows.reduce((a,r)=>a+r[3],0)+16; x.fillStyle='rgba(16,20,14,.74)'; rr(x,bx,by,bw,bh,12); x.fill(); let y=by+24;
  rows.forEach(r=>{ if(r[1]){ x.font=r[1]; x.fillStyle=r[2]; if(x.measureText(r[0]).width>tw) fitT(x,r[0],tw,parseInt(r[1].split(' ')[1]),r[1].split(' ')[0]); x.fillText(r[0],bx+11,y); } y+=r[3]; });
  x.restore(); return cv; }
function rr(x,X,Y,W,H,r){ x.beginPath(); x.moveTo(X+r,Y); x.arcTo(X+W,Y,X+W,Y+H,r); x.arcTo(X+W,Y+H,X,Y+H,r); x.arcTo(X,Y+H,X,Y,r); x.arcTo(X,Y,X+W,Y,r); x.closePath(); }
function fitT(x,t,w,s,wt){ x.font=wt+' '+s+'px '+F; while(s>12&&x.measureText(t).width>w){ s--; x.font=wt+' '+s+'px '+F; } return s; }
function wrapT(x,t,w){ const out=[]; let ln=''; String(t).split(/\s+/).forEach(wd=>{ const tt=ln?ln+' '+wd:wd; if(x.measureText(tt).width>w&&ln){ out.push(ln); ln=wd; } else ln=tt; }); if(ln) out.push(ln); return out; }
function img(src){ return new Promise(r=>{ if(!src) return r(null); const i=new Image(); i.onload=()=>r(i); i.onerror=()=>r(null); i.src=src; }); }

/* ---------- carta del perro (PNG 1080×1350 hecho en el navegador) ---------- */
export async function dogCard(p,o){ o=o||{}; p=norm(p); const I=info(p); const W=1080, H=1350; const cv=document.createElement('canvas'); cv.width=W; cv.height=H; const x=cv.getContext('2d');
  const [CM,logo,ph]=await Promise.all([import('./soldado_card.js?v='+VER).catch(()=>null),img('favicon-192.png'),photo(p,1400,900).catch(()=>null)]);
  let bg=x.createLinearGradient(0,0,W,H); bg.addColorStop(0,'#14181b'); bg.addColorStop(1,'#1d2418'); x.fillStyle=bg; x.fillRect(0,0,W,H);
  x.save(); x.globalAlpha=0.06; x.strokeStyle='#cfd8c0'; x.lineWidth=2; for(let k=-H;k<W;k+=46){ x.beginPath(); x.moveTo(k,0); x.lineTo(k+H,H); x.stroke(); } x.restore();
  x.fillStyle='#4f6a36'; x.fillRect(0,0,W,10); if(logo){ x.save(); rr(x,52,34,84,84,18); x.clip(); x.drawImage(logo,52,34,84,84); x.restore(); }
  x.fillStyle='#f1f3ee'; x.font='800 58px '+F; x.textBaseline='alphabetic'; x.fillText('M.A.T',logo?156:56,94); x.fillStyle='#b9c4a8'; x.font='600 27px '+F; x.fillText(L('CREA TU COMPAÑERO','BUILD YOUR K9 PARTNER'),logo?158:58,124);
  x.textAlign='right'; x.fillStyle='#e6eadf'; x.font='700 34px '+F; x.fillText('matmilitar.es',W-52,94); x.textAlign='left';
  /* foto */ const fx=40, fy=150, fw=W-80, fh=540; x.save(); rr(x,fx,fy,fw,fh,28); x.clip(); let foot=fy+fh*0.86; if(CM&&CM.scenery) foot=CM.scenery(x,fx,fy,fw,fh,o.terr||'bosque'); else { x.fillStyle='#3a4a33'; x.fillRect(fx,fy,fw,fh); }
  if(ph){ const ah=(foot-fy)*0.8, aw=fw-80, k=Math.min(aw/ph.width,ah/ph.height), dw=ph.width*k, dh=ph.height*k, dx=fx+(fw-dw)/2, dy=foot-dh+dh*0.03;
    const sg=x.createRadialGradient(fx+fw/2,foot-4,4,fx+fw/2,foot-4,dw*0.45); sg.addColorStop(0,'rgba(0,0,0,.45)'); sg.addColorStop(1,'rgba(0,0,0,0)'); x.save(); x.translate(0,(foot-4)*(1-0.2)); x.scale(1,0.2); x.fillStyle=sg; x.fillRect(fx,foot-4-dw*0.45,fw,dw*0.9); x.restore(); x.drawImage(ph,dx,dy,dw,dh); }
  x.restore(); x.strokeStyle='rgba(255,255,255,.14)'; x.lineWidth=2; rr(x,fx,fy,fw,fh,28); x.stroke();
  /* nombre y raza */ let y=fy+fh+70; const nm=I.name||I.breed; x.fillStyle='#ffffff'; fitT(x,nm,W-112,68,'800'); x.fillText(nm,56,y);
  y+=46; x.fillStyle='#f1d77a'; const sub=(I.name?I.breed+' · ':'')+I.coat+(I.build?' · '+I.build:''); fitT(x,sub,W-112,30,'700'); x.fillText(sub,56,y);
  /* cifras (sexo, alto y peso de su sexo, con fuente) */ y+=44; const cws=[250,(W-112-250)/2,(W-112-250)/2]; let bx=56; [[L('SEXO','SEX'),I.sex,null,L('Cifras de su sexo','Figures for its sex')],[L('ALTO A LA CRUZ','HEIGHT AT WITHERS'),I.h,I.hs],[L('PESO','WEIGHT'),I.kg,I.ks,I.kgn]].forEach((b,i)=>{ const cw=cws[i]; x.fillStyle='rgba(255,255,255,.06)'; rr(x,bx,y,cw-16,124,18); x.fill(); x.fillStyle='#9fae8c'; fitT(x,b[0],cw-56,21,'700'); x.fillText(b[0],bx+20,y+34); x.fillStyle=i?'#fff':'#f1d77a'; fitT(x,b[1],cw-56,46,'800'); x.fillText(b[1],bx+20,y+84); x.fillStyle='#c9d1bd'; const s=b[2]?L('Fuente: ','Source: ')+srcShort(b[2])+(b[3]?' ('+b[3]+')':''):(b[3]||''); fitT(x,s,cw-56,19,'500'); x.fillText(s,bx+20,y+112); bx+=cw; });
  /* misiones */ y+=170; x.fillStyle='#9fae8c'; x.font='700 24px '+F; x.fillText(L('PARA QUÉ SE UTILIZA (CON FUENTE)','WHAT IT IS USED FOR (WITH SOURCE)'),56,y); y+=10;
  I.roles.slice(0,5).forEach(r=>{ y+=40; x.fillStyle='#c8f03c'; x.fillRect(58,y-17,10,10); x.fillStyle='#eef1ea'; fitT(x,r[0],W-112-260,26,'600'); x.fillText(r[0],80,y); x.textAlign='right'; x.fillStyle='#c9d1bd'; x.font='500 20px '+F; x.fillText(srcShort(r[1]),W-56,y); x.textAlign='left'; });
  const eq=[I.vest,I.gog].filter(Boolean).join(' · '); if(eq){ y+=48; x.fillStyle='#9fae8c'; x.font='700 22px '+F; const lw=x.measureText(L('EQUIPO','KIT')).width; x.fillText(L('EQUIPO','KIT'),56,y); x.fillStyle='#eef1ea'; fitT(x,eq,W-112-lw-20,25,'600'); x.fillText(eq,56+lw+18,y); }
  x.fillStyle='rgba(255,255,255,.08)'; x.fillRect(0,H-62,W,62); x.fillStyle='#c9d1bd'; const ft=L('Datos: FCI, AKC y fuentes militares citadas · modelo 3D: TRELLIS-2 (MIT)','Data: FCI, AKC and cited military sources · 3D model: TRELLIS-2 (MIT)'); fitT(x,ft,W-330,21,'500'); x.fillText(ft,40,H-23);
  x.textAlign='right'; x.fillStyle='#fff'; x.font='700 26px '+F; x.fillText('matmilitar.es',W-40,H-22); x.textAlign='left'; return cv; }

/* ---------- tarjeta «Compañero canino» en «Crea tu soldado» (ctx: get, set(p|null), bad(nombre), open3d(), terr()) ---------- */
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const aS=s=>s?'<a href="'+esc(s[1])+'" target="_blank" rel="noopener">'+esc(srcShort(s))+'</a>':'';
let PVT=0, CARDU=null;
export function ui(box,ctx){ const p=norm(ctx.get()); const ed=box.dataset.ed==='1';
  if(!p){ box.innerHTML='<h2>'+L('Compañero canino (opcional)','K9 partner (optional)')+'</h2><p class="sd-warn">'+L('Añade un perro de trabajo militar junto a tu soldado: razas con uso militar o policial documentado, pelajes reales de su estándar y datos con fuente. Solo sale aquí, en el visor 3D y en las cartas; no entra en ningún juego.','Add a military working dog next to your soldier: breeds with documented military or police use, real coat colours from their standard and sourced data. It only appears here, in the 3D viewer and on the cards; it is not part of any game.')+'</p><button type="button" class="sd-btn" data-pa="add">'+L('Añadir perro','Add a dog')+'</button>'; bind(box,ctx); return; }
  const R=raza(p.r), I=info(p);
  const chips=(k,opts,cur)=>'<div class="sd-chips sdp-row">'+opts.map(o=>'<button type="button" class="sd-chip'+(o[0]===cur?' on':'')+'" aria-pressed="'+(o[0]===cur)+'" data-pk="'+k+'" data-pv="'+esc(o[0])+'">'+(o[2]?'<i class="sdp-sw" style="background:'+o[2]+'"></i>':'')+esc(o[1])+'</button>').join('')+'</div>';
  let h='<h2>'+L('Compañero canino','K9 partner')+(p.n?': '+esc(p.n):'')+'</h2>';
  h+='<div class="sdp-top"><canvas class="sdp-pv" width="560" height="360" aria-label="'+esc(L('Vista previa del perro','Dog preview'))+'"></canvas><div class="sdp-sum"><b>'+esc(I.breed)+'</b><br>'+esc(I.sex+' · '+I.coat)+'<br>'+esc(L('Alto a la cruz','Withers')+' '+I.h)+' · '+esc(L('Peso','Weight')+' '+I.kg)+'<br><small>'+esc(L('Se utiliza para: ','Used for: ')+I.uses.join(' · '))+'</small></div></div>';
  h+='<h3>'+L('Sexo','Sex')+'</h3>'+chips('s',[['m',L('Macho','Male')],['f',L('Hembra','Female')]],p.s);
  if(sitOK(p)) h+='<h3>'+L('Pose','Pose')+'</h3>'+chips('po',[['d',L('De pie','Standing')],['s',L('Sentado','Sitting')]],p.po);
  h+='<div class="sdp-btns"><button type="button" class="sd-btn" data-pa="3d">'+L('Ver junto al soldado (3D)','View next to the soldier (3D)')+'</button><button type="button" class="sd-btn sec" data-pa="card">'+L('Carta del perro','Dog card')+'</button><button type="button" class="sd-btn sec" data-pa="ed">'+(ed?L('Cerrar opciones','Close options'):L('Editar perro','Edit dog'))+'</button><button type="button" class="sd-btn sec" data-pa="rm">'+L('Quitar perro','Remove dog')+'</button></div><div class="sdp-card"></div>';
  if(ed){ h+='<h3>'+L('Raza','Breed')+'</h3>'+chips('r',RAZAS.map(r=>[r.id,LL(r.n)]),p.r);
    if(R.lab) h+='<h3>'+L('Línea','Line')+'</h3>'+chips('b',[['f',L('Trabajo («americano»)','Field («American»)')],['s',L('Exposición («inglés»)','Show («English»)')]],p.b);
    h+='<h3>'+L('Pelaje (según el estándar)','Coat (per the breed standard)')+'</h3>'+chips('c',R.coats.map(c=>[c[0],LL(c[1]),c[4]]),p.c);
    if(R.cnote) h+='<p class="sd-warn">'+esc(LL(R.cnote))+' '+aS(S[R.cns||R.cs[0]])+'</p>';
    h+='<label class="sd-nick">'+L('Nombre del perro (opcional)','Dog\'s name (optional)')+' <input type="text" data-pn maxlength="16" autocomplete="off" spellcheck="false" value="'+esc(p.n)+'" placeholder="'+esc(L('Sale en las cartas','Shown on the cards'))+'"></label><p class="sd-warn sdp-nbad" hidden>'+L('Ese nombre no se puede usar.','That name cannot be used.')+'</p>';
    if(gearOK(p)){ h+='<h3>'+L('Arnés táctico','Tactical harness')+'</h3>'+chips('v',[['1',L('Con arnés','With harness')],['0',L('Sin arnés','No harness')]],String(p.v));
      h+='<h3>'+L('Gafas tácticas (visor de lente dura)','Tactical goggles (hard-lens visor)')+'</h3>'+chips('g',[['1',L('Con gafas','With goggles')],['0',L('Sin gafas','No goggles')]],String(p.g)); }
    else h+='<p class="sd-src">'+L('Arnés táctico y gafas: disponibles en los pelajes equipados (el resto, próximamente).','Tactical harness and goggles: available on equipped coats (more coming soon).')+'</p>'; }
  h+='<details class="sdp-inf"'+(ed?' open':'')+'><summary>'+L('Datos de la raza y fuentes','Breed facts and sources')+'</summary><ul>'+
    '<li>'+L('Alto a la cruz','Height at withers')+' ('+esc(I.sex.toLowerCase())+'): <b>'+esc(I.h)+'</b> — '+aS(I.hs)+'</li>'+
    '<li>'+L('Peso','Weight')+' ('+esc(I.sex.toLowerCase())+'): <b>'+esc(I.kg)+'</b>'+(I.kgn?' ('+esc(I.kgn)+')':'')+' — '+aS(I.ks)+'</li>'+
    '<li>'+L('Pelajes admitidos','Accepted coats')+': '+esc(R.coats.map(c=>LL(c[1])).join(', '))+' — '+R.cs.map(k=>aS(S[k])).join(', ')+'</li>'+
    I.roles.map(r=>'<li>'+esc(r[0])+' — '+aS(r[1])+'</li>').join('')+(I.note?'<li>'+esc(I.note[0])+' — '+aS(I.note[1])+'</li>':'')+
    '<li>'+L('Modelo 3D: generado para M.A.T a partir de una foto de estudio sintética de la raza, con TRELLIS-2 (Microsoft, licencia MIT).','3D model: generated for M.A.T from a synthetic studio photo of the breed, with TRELLIS-2 (Microsoft, MIT licence).')+' <a href="https://github.com/microsoft/TRELLIS.2" target="_blank" rel="noopener">TRELLIS.2</a></li></ul></details>';
  box.innerHTML=h; bind(box,ctx); preview(box,p); }
function preview(box,p){ const cv=box.querySelector('.sdp-pv'); if(!cv) return; const my=++PVT; photo(p,560,360,{full:1,yaw:0.9}).then(im=>{ if(my!==PVT||!im||!cv.isConnected) return; const x=cv.getContext('2d'); x.clearRect(0,0,cv.width,cv.height); x.drawImage(im,0,0); }).catch(e=>console.warn('perro',e)); }
function bind(box,ctx){ if(box._pb) return; box._pb=1;
  box.addEventListener('click',e=>{ const b=e.target.closest('button'); if(!b||!box.contains(b)) return; const p=norm(ctx.get());
    if(b.dataset.pa==='add'){ box.dataset.ed='1'; ctx.set({r:'mal',c:'leo',v:1,g:0,vc:'coy',s:'m',b:'f',n:''}); ui(box,ctx); return; }
    if(b.dataset.pa==='rm'){ box.dataset.ed=''; ctx.set(null); ui(box,ctx); return; }
    if(b.dataset.pa==='ed'){ box.dataset.ed=box.dataset.ed==='1'?'':'1'; ui(box,ctx); return; }
    if(b.dataset.pa==='3d'){ ctx.open3d&&ctx.open3d(); return; }
    if(b.dataset.pa==='card'){ cardUI(box,p,ctx); return; }
    if(b.dataset.pk&&p){ const k=b.dataset.pk, v=b.dataset.pv; const q=Object.assign({},p); q[k]=(k==='v'||k==='g')?+v:v; if(k==='r'){ const R=raza(v); q.c=R.coats[0][0]; } ctx.set(norm(q)); ui(box,ctx); } });
  box.addEventListener('change',e=>{ const t=e.target; if(!t.matches||!t.matches('[data-pn]')) return; const p=norm(ctx.get()); if(!p) return; let n=nameClean(t.value); const bad=n&&ctx.bad&&ctx.bad(n); const w=box.querySelector('.sdp-nbad'); if(w) w.hidden=!bad; if(bad) n=''; t.value=n; ctx.set(Object.assign({},p,{n})); const h2=box.querySelector('h2'); if(h2) h2.textContent=L('Compañero canino','K9 partner')+(n?': '+n:''); }); }
function cardUI(box,p,ctx){ const out=box.querySelector('.sdp-card'); if(!out) return; out.innerHTML='<p class="sd-warn">'+L('Creando la carta del perro…','Making the dog card…')+'</p>';
  dogCard(p,{terr:ctx.terr&&ctx.terr()}).then(cv=>new Promise(r=>cv.toBlob(r,'image/png'))).then(bl=>{ if(!bl) throw new Error('png'); if(CARDU) URL.revokeObjectURL(CARDU); CARDU=URL.createObjectURL(bl); const f=new File([bl],'mat-perro.png',{type:'image/png'}); const can=!!(navigator.canShare&&navigator.canShare({files:[f]}));
    out.innerHTML='<div class="sd-shp"><img src="'+CARDU+'" alt="'+esc(L('Carta de tu perro','Your dog card'))+'" width="1080" height="1350"><div>'+(can?'<button type="button" class="sd-btn" data-pshare>'+L('Enviar imagen (WhatsApp…)','Send image (WhatsApp…)')+'</button>':'')+'<a class="sd-btn'+(can?' sec':'')+'" href="'+CARDU+'" download="mat-perro.png">'+L('Descargar imagen','Download image')+'</a></div><p class="sd-warn">'+L('La carta se hace en tu navegador y no se sube a ningún sitio.','The card is made in your browser and is not uploaded anywhere.')+'</p></div>';
    const sb=out.querySelector('[data-pshare]'); if(sb) sb.onclick=()=>{ navigator.share({files:[f],text:'matmilitar.es'}).catch(()=>{}); }; })
   .catch(e=>{ console.warn('carta perro',e); out.innerHTML='<p class="sd-warn">'+L('No se pudo crear la imagen en este navegador.','The image could not be created in this browser.')+'</p>'; }); }
export const CSS='.sdp-top{display:flex;gap:12px;align-items:center;flex-wrap:wrap}.sdp-pv{width:100%;max-width:280px;height:auto;aspect-ratio:14/9;background:linear-gradient(#dfe3d6,#b9bfae);border-radius:12px}.sdp-sum{flex:1;min-width:140px;line-height:1.45}.sdp-btns{display:flex;flex-wrap:wrap;gap:8px;margin:10px 0}.sdp-btns .sd-btn{margin:0}.sdp-sw{display:inline-block;width:14px;height:14px;border-radius:50%;margin-right:6px;vertical-align:-2px;border:1px solid rgba(0,0,0,.35)}.sdp-inf ul{padding-left:18px;margin:8px 0}.sdp-inf li{margin:4px 0;overflow-wrap:anywhere}.sdp-card img{width:100%;height:auto;max-width:420px;border-radius:12px;display:block;margin-bottom:8px}';
