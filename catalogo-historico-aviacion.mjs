// Each association below is a dated historical fact, not an operator or inventory record.
const historyES='https://ejercitodelaireydelespacio.defensa.gob.es/EA/ejercitodelaire/en/History/';
export const historySpain=[
  ['martinsyde-buzzard',1921,'Adquisición para la Aeronáutica española','Acquired for Spanish military aviation','https://www.defensa.com/laminas-historicas/martinsyde-f4-buzzard','Revista Defensa'],
  ['north-american-f-86-sabre',1955,'Llegada de los primeros F-86F','Arrival of the first F-86Fs',historyES,'Historia del Ejército del Aire y del Espacio / Spanish Air and Space Force history'],
  ['northrop-f-5',1969,'Entrega del primer F-5 fabricado por CASA','Delivery of the first CASA-built F-5',historyES,'Historia del Ejército del Aire y del Espacio / Spanish Air and Space Force history'],
  ['dassault-mirage-iii',1970,'Llegada de los primeros Mirage IIIE','Arrival of the first Mirage IIIEs',historyES,'Historia del Ejército del Aire y del Espacio / Spanish Air and Space Force history'],
  ["mcdonnell-douglas-f-4-phantom-ii", 1971, "Llegada a Torrejón de los primeros F-4C Phantom II", "First F-4C Phantom IIs arrived at Torrejón", "https://ejercitodelaireydelespacio.defensa.gob.es/EA/oceansky/participantes/ala12.html", "Historia del Ala 12 / Wing 12 history", "https://www.gacetaeronautica.com/gaceta/articulos/2010/021f4esp/index.htm", "Gaceta Aeronáutica"],
  ["dassault-mirage-f1", 1975, "Llegada de los primeros Mirage F1 a Albacete el 18 de junio", "First Mirage F1s arrived at Albacete on June 18", "https://ejercitodelaireydelespacio.defensa.gob.es/EA/ejercitodelaire/es/Actualidad/Noticias/Noticia/89eb371d-4c30-11f0-9e08-005056a2cb59/", "Ejército del Aire y del Espacio / Spanish Air and Space Force", "https://www.gacetaeronautica.com/gaceta/wp-101/el-mirage-f1-en-el-ejercito-del-aire-espaol/", "Gaceta Aeronáutica"],
  ['mcdonnell-douglas-f-a-18-hornet',1986,'Llegada a España de los primeros EF-18','Arrival of the first EF-18s in Spain','https://ejercitodelaireydelespacio.defensa.gob.es/EA/ejercitodelaire/es/Aeronaves/Aeronave/33db3cef-6ccf-11ee-99f6-005056bf91c5/','Ejército del Aire y del Espacio / Spanish Air and Space Force'],
  ['eurofighter-typhoon',2004,'Llegada de los primeros aviones tras la entrega ceremonial de 2003','First aircraft arrived after the 2003 handover ceremony','https://www.elmundo.es/elmundo/2004/05/27/espana/1085665200.html','EFE / El Mundo','https://elpais.com/diario/2003/10/10/espana/1065736835_850215.html','El País']
];
const smithSBD='https://www.si.edu/object/douglas-sbd-6-dauntless:nasm_A19610109000';
const navySBD='https://www.history.navy.mil/content/dam/nhhc/research/histories/naval-aviation/naval-aircraft/pdfs/sbd-5.pdf';
const smithA1='https://www.airandspace.si.edu/collection-objects/douglas-a-1h-ad-6-skyraider/nasm_A19830230000';
const navyA4='https://navalaviationmuseum.org/a-4e-f-skyhawk/';
const sanDiegoA4='https://sandiegoairandspace.org/newsletters/article/featured-artifact-douglas-a-4b-skyhawk';
export const attackProfiles={
  'douglas-sbd-dauntless':{
    photo:'sbd',maker:'Douglas Aircraft Company',date:['Primeras entregas','First deliveries','1940','1940'],
    narrative:[['El Dauntless nació a partir del Northrop XBT-1. El proyecto pasó a Douglas, que desarrolló el prototipo XBT-2 y recibió en 1939 el primer pedido de producción. Los primeros SBD-1 se entregaron en 1940.','The Dauntless developed from the Northrop XBT-1. Douglas took over the project, developed the XBT-2 prototype and received the first production order in 1939. The first SBD-1s were delivered in 1940.'],['El Smithsonian conserva un SBD-6, una de las variantes de la serie. La foto muestra un SBD-5 del museo Planes of Fame.','The Smithsonian preserves an SBD-6, one of the variants in the series. The photo shows an SBD-5 from the Planes of Fame museum.']],
    sources:[[navySBD,'Historia de la aviación naval (PDF)','Naval aviation history (PDF)'],[smithSBD,'Smithsonian: el SBD-6 de su colección','Smithsonian: the SBD-6 in its collection']]
  },
  'douglas-a-1-skyraider':{
    photo:'tipo-ataque',maker:'Douglas Aircraft Company',date:['Primer vuelo del prototipo','Prototype first flight','18 de marzo de 1945','March 18, 1945'],
    narrative:[['El equipo de Ed Heinemann desarrolló el Skyraider en Douglas durante los últimos años de la Segunda Guerra Mundial. El prototipo llevaba la designación XBT2D-1 y voló por primera vez en marzo de 1945.','Ed Heinemann’s team developed the Skyraider at Douglas during the final years of World War II. Its XBT2D-1 prototype first flew in March 1945.'],['El modelo se encargó para producción en mayo de ese año. Con el cambio de designaciones de la Marina pasó a llamarse AD-1 Skyraider. El Smithsonian conserva un A-1H, antes designado AD-6.','The aircraft was ordered into production in May that year. Following a change in U.S. Navy designations, it became the AD-1 Skyraider. The Smithsonian preserves an A-1H, formerly designated AD-6.']],
    sources:[[smithA1,'Smithsonian: historia y ejemplar A-1H','Smithsonian: history and A-1H collection entry']]
  },
  'douglas-a-4-skyhawk':{
    photo:'skyhawk',maker:'Douglas Aircraft Company',date:['Primer vuelo del prototipo','Prototype first flight','22 de junio de 1954','June 22, 1954'],
    narrative:[['El A-4 Skyhawk fue un diseño de Douglas dirigido por Ed Heinemann. El equipo buscó un avión ligero y sencillo en una época en la que ganaban peso y complejidad los primeros reactores. El prototipo, llamado A4D, voló por primera vez en junio de 1954.','The A-4 Skyhawk was a Douglas design led by Ed Heinemann. His team sought a simple, light aircraft as early jets grew heavier and more complex. The A4D prototype first flew in June 1954.'],['El A4D recibió después la designación A-4. Los museos de aviación naval y de San Diego conservan piezas que documentan distintas etapas de la familia.','The A4D was later redesignated A-4. The naval aviation museum and the San Diego Air & Space Museum preserve aircraft from different stages of the family’s development.']],
    sources:[[navyA4,'Museo Nacional de Aviación Naval: A-4E/F','National Naval Aviation Museum: A-4E/F'],[sanDiegoA4,'Museo del Aire y el Espacio de San Diego: A-4B','San Diego Air & Space Museum: A-4B']]
  },
  "douglas-a-20-havoc": {"photo": "havoc", "maker": "Douglas Aircraft Company", "date": ["Primer vuelo del precursor Model 7B", "First flight of the Model 7B forerunner", "26 de octubre de 1938", "October 26, 1938"], "narrative": [["Douglas empezó a trabajar en esta familia de aviones antes de la Segunda Guerra Mundial. El Model 7B, precursor del DB-7 y del A-20, voló en octubre de 1938. Francia hizo el primer pedido de la familia en 1939.", "Douglas began work on this aircraft family before World War II. The Model 7B, forerunner of the DB-7 and A-20, flew in October 1938. France placed the first order for the family in 1939."], ["En Gran Bretaña se usaron los nombres Boston y Havoc. Estados Unidos adoptó Havoc para el A-20. Pima Air & Space Museum conserva un A-20G, de la misma variante que el ejemplar de la foto.", "Britain used the names Boston and Havoc. The United States adopted Havoc for the A-20. Pima Air & Space Museum preserves an A-20G, the same variant as the aircraft pictured."]], "sources": [["https://pimaair.org/museum-aircraft/douglas-a-20g/", "Museo Pima: A-20G Havoc", "Pima Air & Space Museum: A-20G Havoc"], ["https://www.historyofwar.org/articles/weapons_douglas_db-7_a-20_havoc.html", "History of War: desarrollo de la familia DB-7", "History of War: development of the DB-7 family"]]},
  "douglas-a-26-invader": {"photo": "invader", "maker": "Douglas Aircraft Company", "date": ["Primer vuelo del prototipo", "Prototype first flight", "10 de julio de 1942", "July 10, 1942"], "narrative": [["Douglas propuso el Invader en 1941 y el prototipo voló en julio de 1942. Las primeras entregas de aviones de serie comenzaron en agosto de 1943.", "Douglas proposed the Invader in 1941 and the prototype flew in July 1942. Deliveries of production aircraft began in August 1943."], ["En 1948 el A-26 recibió la designación B-26. Ese nombre no lo convierte en el Martin B-26 Marauder, que era otro modelo de otro fabricante.", "In 1948 the A-26 was redesignated B-26. Despite the name, it was not the Martin B-26 Marauder, a different model from a different manufacturer."]], "sources": [["https://www.amcmuseum.org/at-the-museum/aircraft/a-26c-invader/", "Air Mobility Command Museum: A-26C", "Air Mobility Command Museum: A-26C"], ["https://pimaair.org/museum-aircraft/douglas-a-26c/", "Museo Pima: A-26C Invader", "Pima Air & Space Museum: A-26C Invader"]]},
  "grumman-a-6-intruder": {"photo": "intruder", "maker": "Grumman Aircraft Engineering Corporation", "date": ["Primer vuelo del prototipo", "Prototype first flight", "19 de abril de 1960", "April 19, 1960"], "narrative": [["El primer avión de desarrollo de Grumman voló en abril de 1960 con la designación A2F-1. Bob Smyth, su piloto de pruebas, dejó un relato de aquel vuelo que conserva el Cradle of Aviation Museum.", "Grumman’s first development aircraft flew in April 1960 as the A2F-1. Test pilot Bob Smyth left an account of that flight, preserved by the Cradle of Aviation Museum."], ["En 1962, el cambio de designaciones de la aviación militar estadounidense convirtió el A2F en A-6. El Smithsonian conserva un A-6E, de la misma variante que el ejemplar de la foto.", "In 1962, a change in U.S. military aircraft designations made the A2F the A-6. The Smithsonian preserves an A-6E, the same variant as the aircraft pictured."]], "sources": [["https://www.cradleofaviation.org/history/history/aircraft/grumman_a-6.html", "Cradle of Aviation Museum: relato del primer vuelo", "Cradle of Aviation Museum: first-flight account"], ["https://airandspace.si.edu/collection-objects/grumman-a-6e-intruder/nasm_A19940152000", "Smithsonian: historia y ejemplar A-6E", "Smithsonian: history and A-6E collection entry"]]},
  "ltv-a-7-corsair-ii": {"photo": "corsair-ii", "maker": "Ling-Temco-Vought", "date": ["Primer vuelo del prototipo", "Prototype first flight", "27 de septiembre de 1965", "September 27, 1965"], "narrative": [["La Marina estadounidense escogió el diseño de LTV en 1964 para reemplazar al A-4 Skyhawk. El A-7 tomó elementos del F-8 Crusader de Vought, como la posición de la toma de aire bajo el morro.", "The U.S. Navy selected LTV’s design in 1964 to replace the A-4 Skyhawk. The A-7 borrowed features from Vought’s F-8 Crusader, such as the position of the air intake under the nose."], ["El primer A-7A voló en septiembre de 1965. El nombre Corsair II recordaba al F4U Corsair, un modelo anterior de Vought. La foto muestra un A-7B de museo.", "The first A-7A flew in September 1965. The Corsair II name recalled the F4U Corsair, an earlier Vought aircraft. The photograph shows a museum A-7B."]], "sources": [["https://navalaviationmuseum.org/a-7e-corsair-ii/", "Museo de Aviación Naval: A-7E", "National Naval Aviation Museum: A-7E"], ["https://www.usni.org/magazines/naval-history-magazine/2010/december/historic-aircraft", "U.S. Naval Institute: Corsair II", "U.S. Naval Institute: Corsair II history"]]},
  "north-american-rockwell-ov-10-bronco": {"photo": "bronco", "maker": "North American Aviation", "date": ["Primer vuelo del prototipo", "Prototype first flight", "16 de julio de 1965", "July 16, 1965"], "narrative": [["El Bronco surgió de un programa conjunto de la Fuerza Aérea, la Marina y el Cuerpo de Marines de Estados Unidos. Ed Gillespie, piloto de pruebas de North American Aviation, voló el prototipo YOV-10A en julio de 1965 en Columbus, Ohio.", "The Bronco came from a joint U.S. Air Force, Navy and Marine Corps program. North American Aviation test pilot Ed Gillespie flew the YOV-10A prototype in July 1965 at Columbus, Ohio."], ["El Australian War Memorial documentó la restauración de un OV-10A para su colección. La foto muestra otro OV-10A, conservado en el Museum of Aviation de Georgia.", "The Australian War Memorial documented the restoration of an OV-10A for its collection. The photograph shows another OV-10A, preserved at the Museum of Aviation in Georgia."]], "sources": [["https://fortworthaviationmuseum.com/ov-10-bronco/", "Fort Worth Aviation Museum: origen y primer vuelo", "Fort Worth Aviation Museum: origins and first flight"], ["https://www.awm.gov.au/about/our-work/projects/asteedreborn", "Australian War Memorial: historia y restauración", "Australian War Memorial: history and restoration"]]}
};
export const attackPhotos = {
  "sbd": {
    "title": "NX670AM Douglas SBD-5 Dauntless Bu No 28536 Planes of Fame Air Museum (centered).jpg",
    "author": "Tomás Del Coro",
    "license": "CC BY-SA 2.5",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/2.5",
    "source": "https://commons.wikimedia.org/wiki/File:NX670AM_Douglas_SBD-5_Dauntless_Bu_No_28536_Planes_of_Fame_Air_Museum_(centered).jpg",
    "model": "Douglas SBD-5 Dauntless",
    "asset": "sbd"
  },
  "skyhawk": {
    "title": "Arkansas Air & Military Museum May 2017 57 (Douglas A-4 Skyhawk).jpg",
    "author": "Michael Barera",
    "license": "CC BY-SA 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0",
    "source": "https://commons.wikimedia.org/wiki/File:Arkansas_Air_%26_Military_Museum_May_2017_57_(Douglas_A-4_Skyhawk).jpg",
    "model": "Douglas A-4 Skyhawk",
    "asset": "skyhawk"
  },
  "intruder": {
    "title": "Grumman G-128S A-6E-GR Intruder (USN BuNo 156997, cn I-466) (6-26-2024).jpg",
    "author": "ZLEA",
    "license": "CC BY-SA 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0",
    "source": "https://commons.wikimedia.org/wiki/File:Grumman_G-128S_A-6E-GR_Intruder_(USN_BuNo_156997,_cn_I-466)_(6-26-2024).jpg",
    "model": "Grumman A-6E Intruder",
    "asset": "intruder"
  },
  "corsair-ii": {
    "title": "Arkansas Air & Military Museum May 2017 62 (LTV A-7B Corsair II).jpg",
    "author": "Michael Barera",
    "license": "CC BY-SA 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0",
    "source": "https://commons.wikimedia.org/wiki/File:Arkansas_Air_%26_Military_Museum_May_2017_62_(LTV_A-7B_Corsair_II).jpg",
    "model": "LTV A-7B Corsair II",
    "asset": "corsair-ii"
  },
  "havoc": {
    "title": "Douglas A-20G Havoc 14 yellow (10156548165).jpg",
    "author": "Alan Wilson",
    "license": "CC BY-SA 2.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/2.0",
    "source": "https://commons.wikimedia.org/wiki/File:Douglas_A-20G_Havoc_14_yellow_(10156548165).jpg",
    "model": "Douglas A-20G Havoc",
    "asset": "havoc"
  },
  "invader": {
    "title": "Mesa-Arizona Commemorative Air Force Museum-Douglas A-26 Invader.jpg",
    "author": "Marine 69-71",
    "license": "CC BY-SA 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0",
    "source": "https://commons.wikimedia.org/wiki/File:Mesa-Arizona_Commemorative_Air_Force_Museum-Douglas_A-26_Invader.jpg",
    "model": "Douglas A-26 Invader",
    "asset": "invader"
  },
  "bronco": {
    "title": "North American Rockwell OV-10A Bronco, Museum of Aviation.jpg",
    "author": "Michael Rivera",
    "license": "CC BY-SA 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0",
    "source": "https://commons.wikimedia.org/wiki/File:North_American_Rockwell_OV-10A_Bronco,_Museum_of_Aviation.jpg",
    "model": "North American Rockwell OV-10A Bronco",
    "asset": "bronco"
  }
};
