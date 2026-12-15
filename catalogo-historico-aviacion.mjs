// Each association below is a dated historical fact, not an operator or inventory record.
const historyES='https://ejercitodelaireydelespacio.defensa.gob.es/EA/ejercitodelaire/en/History/';
export const historySpain=[
  ['martinsyde-buzzard',1921,'Adquisición para la Aeronáutica española','Acquired for Spanish military aviation','https://www.defensa.com/laminas-historicas/martinsyde-f4-buzzard','Revista Defensa'],
  ['north-american-f-86-sabre',1955,'Llegada de los primeros F-86F','Arrival of the first F-86Fs',historyES,'Historia del Ejército del Aire y del Espacio / Spanish Air and Space Force history'],
  ['northrop-f-5',1969,'Entrega del primer F-5 fabricado por CASA','Delivery of the first CASA-built F-5',historyES,'Historia del Ejército del Aire y del Espacio / Spanish Air and Space Force history'],
  ['dassault-mirage-iii',1970,'Llegada de los primeros Mirage IIIE','Arrival of the first Mirage IIIEs',historyES,'Historia del Ejército del Aire y del Espacio / Spanish Air and Space Force history'],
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
  }
};
export const attackPhotos = {"sbd": {"title": "NX670AM Douglas SBD-5 Dauntless Bu No 28536 Planes of Fame Air Museum (centered).jpg", "author": "Tomás Del Coro", "license": "CC BY-SA 2.5", "licenseUrl": "https://creativecommons.org/licenses/by-sa/2.5", "source": "https://commons.wikimedia.org/wiki/File:NX670AM_Douglas_SBD-5_Dauntless_Bu_No_28536_Planes_of_Fame_Air_Museum_(centered).jpg", "model": "Douglas SBD-5 Dauntless", "asset": "sbd"}, "skyhawk": {"title": "Arkansas Air & Military Museum May 2017 57 (Douglas A-4 Skyhawk).jpg", "author": "Michael Barera", "license": "CC BY-SA 4.0", "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0", "source": "https://commons.wikimedia.org/wiki/File:Arkansas_Air_%26_Military_Museum_May_2017_57_(Douglas_A-4_Skyhawk).jpg", "model": "Douglas A-4 Skyhawk", "asset": "skyhawk"}};
