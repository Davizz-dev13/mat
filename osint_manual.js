/* M.A.T — Manual de OSINT (capítulos de #/osint/manual). Texto propio de M.A.T, escrito con palabras propias a partir de
   las fuentes que cada capítulo cita al final (guías públicas de verificación y casos publicados). Los dibujos son propios.
   Las fotos son de Wikimedia Commons con licencia CC BY / CC BY-SA (autor y licencia bajo cada una). Sin material gráfico. */
export const FIG={};
export function setImages(m){ Object.assign(FIG,m); }
const fig=(k,cap)=>'<figure class="osf"><img loading="lazy" referrerpolicy="no-referrer" alt="'+cap.replace(/"/g,'&quot;')+'" data-fig="'+k+'"><figcaption>'+cap+'</figcaption><div class="osc" data-cr="'+k+'"></div></figure>';
const src=(a)=>a; /* [[texto,url],...] */
const C=(c)=>c;

/* ---- dibujos propios (SVG) ---- */
const SVG_FIVE='<svg class="osv" viewBox="0 0 640 150" role="img" aria-label="Las cinco preguntas: procedencia, fuente, fecha, lugar y motivo"><g font-family="system-ui,sans-serif" font-size="14" fill="#e9e9e6" text-anchor="middle">'
 +['Procedencia|¿es el original?','Fuente|¿quién lo publica?','Fecha|¿cuándo se hizo?','Lugar|¿dónde se hizo?','Motivo|¿por qué lo comparte?'].map((t,i)=>{const [a,b]=t.split('|');const x=14+i*125;return '<rect x="'+x+'" y="30" width="112" height="86" rx="8" fill="#1a1d20" stroke="#8f9a6a"/><text x="'+(x+56)+'" y="66" font-weight="700" fill="#b3bd8c">'+a+'</text><text x="'+(x+56)+'" y="90" font-size="9.5" fill="#9aa0a6">'+b+'</text><text x="'+(x+14)+'" y="48" font-size="12" fill="#6b7177">'+(i+1)+'</text>';}).join('')
 +'</g></svg>';
const SVG_SUN='<svg class="osv" viewBox="0 0 640 230" role="img" aria-label="Altura del sol, objeto y longitud de la sombra"><rect width="640" height="230" fill="#0f1114"/><line x1="40" y1="180" x2="600" y2="180" stroke="#6b7177" stroke-width="2"/><rect x="190" y="90" width="10" height="90" fill="#b3bd8c"/><line x1="200" y1="180" x2="420" y2="180" stroke="#c8f03c" stroke-width="6"/><line x1="195" y1="90" x2="420" y2="180" stroke="#e9c46a" stroke-width="2" stroke-dasharray="6 5"/><path d="M372 180 A48 48 0 0 0 384 150" fill="none" stroke="#e9c46a" stroke-width="2"/><circle cx="130" cy="30" r="16" fill="#e9c46a"/><line x1="140" y1="42" x2="195" y2="90" stroke="#e9c46a" stroke-width="2" stroke-dasharray="6 5"/><g font-family="system-ui,sans-serif" font-size="14" fill="#e9e9e6"><text x="212" y="140">altura H</text><text x="290" y="202" fill="#c8f03c">sombra L</text><text x="338" y="160" fill="#e9c46a">α</text><text x="300" y="40">α = arctan(H / L)</text><text x="300" y="62" fill="#9aa0a6" font-size="12">altura del sol sobre el horizonte</text></g></svg>';
const SVG_FUNNEL='<svg class="osv" viewBox="0 0 640 210" role="img" aria-label="Embudo de geolocalización de lo general a lo concreto"><g font-family="system-ui,sans-serif" font-size="13" fill="#e9e9e6">'
 +['Continente y clima|vegetación, luz, relieve','País|idioma, matrículas, señales, lado de conducción','Región y ciudad|arquitectura, rótulos, transporte','Calle y barrio|cruces, curvas, comercios, postes','Punto exacto|edificios, sombras, ángulo de cámara'].map((t,i)=>{const [a,b]=t.split('|');const w=600-i*60,x=20+i*30,y=8+i*40;return '<rect x="'+x+'" y="'+y+'" width="'+w+'" height="34" rx="6" fill="'+['#1a2229','#1b242b','#1e2a31','#203038','#27404a'][i]+'" stroke="#8f9a6a"/><text x="'+(x+12)+'" y="'+(y+21)+'" font-weight="700" fill="#b3bd8c">'+a+'</text><text x="'+(x+w-12)+'" y="'+(y+21)+'" text-anchor="end" fill="#9aa0a6" font-size="12">'+(i>2?b:b)+'</text>';}).join('')
 +'</g></svg>';
const SVG_REV='<svg class="osv" viewBox="0 0 640 120" role="img" aria-label="Flujo de búsqueda inversa"><g font-family="system-ui,sans-serif" font-size="13" fill="#e9e9e6" text-anchor="middle">'
 +['Imagen o fotograma','Buscadores inversos','Versiones más antiguas','Origen y contexto'].map((t,i)=>{const x=6+i*158;return '<rect x="'+x+'" y="30" width="142" height="56" rx="8" fill="#1a1d20" stroke="#8f9a6a"/><text x="'+(x+71)+'" y="63" font-size="11" fill="#e9e9e6">'+t+'</text>'+(i<3?'<path d="M'+(x+146)+' 58h10" stroke="#c8f03c" stroke-width="2"/><path d="M'+(x+150)+' 53l6 5-6 5" fill="none" stroke="#c8f03c" stroke-width="2"/>':'');}).join('')
 +'</g></svg>';
const EXIF='<div class="osx"><div class="osxh">Ejemplo ilustrativo de metadatos (EXIF), valores inventados</div><table><tr><td>Cámara</td><td>Marca X, modelo Y</td></tr><tr><td>Fecha y hora</td><td>2024:06:14 18:42:07</td></tr><tr><td>GPS</td><td>40.4168 N, 3.7038 W</td></tr><tr><td>Programa</td><td>Editor de fotos 5.2</td></tr><tr><td>Orientación</td><td>horizontal</td></tr></table><div class="osxf">Cualquiera de estos campos se puede cambiar o borrar. Sirven como pista, no como prueba.</div></div>';
const LOG='<div class="osx"><div class="osxh">Ficha de evidencia (plantilla)</div><table><tr><td>Qué es</td><td>vídeo de 24 s, sin audio original</td></tr><tr><td>URL y cuenta</td><td>enlace + nombre de usuario + archivo guardado</td></tr><tr><td>Fecha de captura</td><td>cuándo lo guardaste (día y hora)</td></tr><tr><td>Afirmación</td><td>lo que dice la publicación</td></tr><tr><td>Qué comprobaste</td><td>búsqueda inversa, lugar, fecha, fuente</td></tr><tr><td>Resultado</td><td>confirmado / probable / posible / no verificado</td></tr></table></div>';

export const CH=[
{t:'Qué es OSINT (y qué no)',min:2,h:`
<p>OSINT significa <i>Open Source Intelligence</i>: inteligencia de fuentes abiertas. Es el trabajo de reunir información que cualquiera puede consultar, contrastarla y sacar conclusiones. Las fuentes abiertas son noticias, redes sociales, imágenes de satélite, mapas, registros oficiales, webs de empresas, bases de datos públicas o fotos y vídeos subidos por testigos.</p>
<p>Lo importante es el método. Un dato suelto no vale casi nada. Vale mucho cuando se cruza con otros hasta que las piezas encajan. Por eso hoy lo usan periodistas de investigación, equipos de verificación, organismos de derechos humanos, policías y fuerzas armadas, y también aficionados formados en comunidades abiertas.</p>
<p><b>Qué no es.</b> No es hackear, ni entrar en cuentas privadas, ni espiar a una persona. Si algo requiere saltarse una contraseña o engañar a alguien para que te lo dé, ya no es fuente abierta. Tampoco es «buscar en Google»: buscar es solo el primer paso, y lo difícil es comprobar que lo que encuentras es cierto.</p>
<p><b>Por qué importa en conflictos.</b> En una guerra circulan miles de vídeos al día. Muchos son reales, otros son antiguos, de otro país, montajes o imágenes de videojuegos. Verificar quiere decir averiguar qué es cada pieza antes de usarla o compartirla.</p>
<p class="osn">En este manual usamos solo fuentes públicas y casos que otros han publicado con su metodología. No enseñamos nada para vigilar a personas.</p>`,
 s:[['Wikipedia: Inteligencia de fuentes abiertas','https://es.wikipedia.org/wiki/Inteligencia_de_fuentes_abiertas'],['Wikipedia: Bellingcat','https://es.wikipedia.org/wiki/Bellingcat'],['Bellingcat: Online Investigation Toolkit','https://bellingcat.gitbook.io/toolkit']]},

{t:'Cómo trabaja un analista: el ciclo',min:2,h:`
<p>Un buen trabajo OSINT sigue casi siempre los mismos pasos, aunque cada equipo les ponga otro nombre:</p>
<ol><li><b>Pregunta.</b> Algo concreto y comprobable: «¿Dónde se grabó este vídeo?», «¿Es de este año?». Una pregunta vaga («¿qué pasa en esa ciudad?») da resultados vagos.</li>
<li><b>Recopilar.</b> Busca el material original y todo lo que lo rodea: quién lo publicó, cuándo, con qué texto, qué comentarios hay, qué dicen otras fuentes.</li>
<li><b>Guardar.</b> Antes de analizar, archiva. Los vídeos se borran, las cuentas se cierran y los textos se editan (capítulo 17).</li>
<li><b>Verificar.</b> Comprueba procedencia, fuente, fecha y lugar (capítulo 3). Aquí se gasta casi todo el tiempo.</li>
<li><b>Valorar.</b> ¿Qué sabes seguro? ¿Qué es probable? ¿Qué falta? Pon un nivel de confianza (capítulo 19).</li>
<li><b>Informar.</b> Explica el camino para que otra persona pueda repetirlo y llegar al mismo sitio.</li></ol>
<p>Un detalle que separa a los buenos de los malos: <b>intentar demostrar que te equivocas</b>. Si tu primera idea es que el vídeo es de cierta ciudad, busca activamente lo que contradice esa idea. Si no aparece nada que la contradiga después de buscar bien, tu conclusión es más sólida.</p>
<p>Otro: trabajar con <b>hipótesis</b>. Anota las que tienes («es de verano», «es en una zona costera») y ve descartándolas con evidencia. El método de Detective OSINT funciona igual: cada pista elimina regiones.</p>`,
 s:[['Verification Handbook (Centro Europeo de Periodismo)','https://verificationhandbook.com/'],['Bellingcat: Online Investigation Toolkit','https://bellingcat.gitbook.io/toolkit']]},

{t:'Las cinco preguntas: procedencia, fuente, fecha, lugar y motivo',min:3,h:`
${SVG_FIVE}
<p>Las guías de verificación para periodistas resumen casi todo en cinco comprobaciones. Si puedes responder a las cinco, tienes un contenido bien verificado. Si no puedes responder a alguna, tienes que decirlo.</p>
<ol><li><b>Procedencia.</b> ¿Es el original o una copia? Muchas imágenes que ves ya han pasado por diez cuentas. Busca la primera aparición (capítulo 9).</li>
<li><b>Fuente.</b> ¿Quién lo subió? ¿Estuvo allí o lo repite? ¿Tiene historial creíble? (capítulo 14).</li>
<li><b>Fecha.</b> ¿Cuándo se hizo? No cuándo se compartió. Un vídeo de 2019 puede volver a circular hoy como noticia (capítulos 5 y 13).</li>
<li><b>Lugar.</b> ¿Dónde se hizo realmente? Un pie de foto no es una prueba. Se comprueba con mapas, imágenes de satélite y detalles visibles (capítulos 11 y 12).</li>
<li><b>Motivo.</b> ¿Por qué lo comparte esa persona? Puede ser testimonio honesto, propaganda, ganar seguidores, estafa o broma. El motivo no demuestra que sea falso, pero cambia cuánto cuidado necesitas.</li></ol>
<p><b>Regla práctica.</b> Un contenido es tan fiable como su eslabón más débil. Si la imagen es real pero la fecha es falsa, la afirmación completa es falsa.</p>
<p>Fíjate en que cada pregunta se puede responder con información pública. No hace falta contactar con nadie ni acceder a nada privado.</p>`,
 s:[['Verification Handbook, capítulo «Verification Fundamentals»','https://verificationhandbook.com/'],['First Draft: guías de verificación','https://firstdraftnews.org/']]},

{t:'Mapa de los engaños: siete tipos de contenido problemático',min:3,h:`
<p>No todo lo falso es lo mismo, y no todo lo engañoso es una mentira completa. La organización First Draft propuso siete categorías, de menos a más intención de engañar:</p>
<ol><li><b>Sátira o parodia.</b> No quiere engañar, pero alguien la comparte como si fuera real.</li>
<li><b>Conexión falsa.</b> El titular o la imagen no dicen lo que cuenta el texto.</li>
<li><b>Contenido engañoso.</b> Usa un dato real de forma que lleve a una conclusión falsa (por ejemplo, una estadística recortada).</li>
<li><b>Contexto falso.</b> Contenido auténtico compartido con una fecha, lugar o explicación que no son los suyos. Es el engaño más común.</li>
<li><b>Contenido impostor.</b> Se hace pasar por una fuente real: un logotipo de un medio o una cuenta que imita a otra.</li>
<li><b>Contenido manipulado.</b> Información o imagen reales modificadas para engañar (retoque, montaje).</li>
<li><b>Contenido fabricado.</b> Todo inventado, desde cero: una noticia falsa o una imagen creada con IA.</li></ol>
<p><b>Lo que debes recordar.</b> Casi siempre que se te dice «esto es falso», lo correcto es preguntar: ¿falso cómo? Una foto real con una fecha equivocada se corrige distinto que un montaje. Y se puede equivocar gente sin mala intención: compartir una imagen vieja creyendo que es nueva es muy habitual.</p>
<p>Además, hay un efecto que usa la desinformación: llegar la primera. En las primeras horas de una crisis falta información real y se llena con lo que haya. Por eso verificar rápido pero con método es una habilidad valiosa.</p>`,
 s:[['First Draft: «Fake news. It’s complicated» (7 tipos)','https://firstdraftnews.org/articles/fake-news-complicated/'],['Maldita.es (verificación en español)','https://maldita.es/'],['Newtral (verificación en español)','https://newtral.es/']]},

{t:'Contenido viejo, reutilizado y fuera de contexto',min:3,h:`
<p>El engaño más frecuente no necesita Photoshop ni IA: basta <b>cambiar la etiqueta</b>. Una imagen real de otro lugar o de otra fecha se publica con una nueva descripción.</p>
<p><b>Ejemplo clásico: el tiburón en la autopista.</b> Una foto de un tiburón nadando por una carretera inundada se difundió en 2011 diciendo que era Puerto Rico tras el huracán Irene. Después volvió a circular con otros lugares: Houston en 2015 y 2017, Daytona Beach en 2016, y siempre como «de ahora». Según la verificación de Snopes, era un montaje: el tiburón procedía de otra foto de 2005 y se pegó sobre una calle inundada. La misma imagen sirvió para muchas catástrofes porque cada vez alguien cambiaba el pie de foto.</p>
<p><b>Patrones típicos de reutilización:</b></p>
<ul><li>Vídeo de un conflicto antiguo presentado como del actual.</li>
<li>Vídeo de un ejercicio militar o de un desfile presentado como combate real.</li>
<li>Foto de un país presentada como de otro con una situación parecida.</li>
<li>Imagen de una película, un videojuego o una simulación presentada como real (capítulo 8).</li>
<li>Fotos reales de un suceso, atribuidas a otro que ocurrió después.</li></ul>
<p><b>Cómo se detecta.</b> Busca versiones anteriores con búsqueda inversa (capítulo 9). Si aparece la misma imagen con fecha anterior al supuesto suceso, el pie de foto es falso. Si no aparece nada, no significa que sea nueva: puede ser que simplemente no esté indexada.</p>
<p>En Detective OSINT, el modo «¿Es cierto el pie de foto?» practica justo esto: la foto es real, pero el pie de foto puede ser falso.</p>`,
 s:[['Snopes: «Does This Picture Show a Shark Swimming Down a Highway After a Hurricane?»','https://www.snopes.com/fact-check/shark-street-hurricane/'],['First Draft: contexto falso','https://firstdraftnews.org/articles/fake-news-complicated/']]},

{t:'Imágenes retocadas y montajes',min:3,h:`
${fig('retouch','Dos versiones de la misma foto: a la izquierda la original y a la derecha la retocada, con fondo sustituido. Es un ejemplo inocente de retoque; en un engaño se haría con otro objetivo.')}
<p>Un montaje junta partes de imágenes distintas o borra y añade objetos. Hoy se puede hacer en el móvil, así que no hace falta ser experto para fabricar una imagen creíble. Por eso verificar no consiste en «ver si parece real».</p>
<p><b>Señales que se buscan:</b></p>
<ul><li><b>Sombras incoherentes.</b> Cada objeto que se añade trae su propia luz. Si una sombra apunta distinto del resto de la escena, hay un problema (capítulo 13).</li>
<li><b>Bordes.</b> Recortes con halo, bordes demasiado limpios o borrosos solo en una zona.</li>
<li><b>Ruido y nitidez.</b> Una parte de la imagen con un grano o una nitidez diferente.</li>
<li><b>Proporciones.</b> Objetos o personas con tamaños que no encajan con la perspectiva.</li>
<li><b>Repeticiones.</b> Trozos idénticos clonados (el mismo arbusto, la misma nube).</li>
<li><b>Reflejos.</b> Lo que sale en cristales, agua o superficies brillantes debe coincidir con la escena.</li></ul>
<p><b>Herramientas de ayuda.</b> Existen visores que muestran diferencias de compresión (análisis de nivel de error, ELA) y que amplían zonas. Úsalos solo como pista: una imagen real que se ha guardado varias veces puede salir «sospechosa», y un buen montaje puede pasar sin avisos. La prueba más fuerte sigue siendo encontrar la <b>imagen original</b> (capítulo 9) o la <b>fuente de cada trozo</b>, como se hizo con el tiburón de la autopista.</p>
<p><b>Pregunta útil.</b> ¿Hay otras fotos o vídeos del mismo momento desde otro ángulo? Un hecho real casi siempre deja más de una imagen.</p>`,
 s:[['Wikimedia Commons: foto original y retocada','https://commons.wikimedia.org/'],['Verification Handbook: imágenes','https://verificationhandbook.com/'],['Bellingcat Toolkit','https://bellingcat.gitbook.io/toolkit']]},

{t:'Imágenes y vídeos generados por IA',min:3,h:`
<p>Las herramientas de IA generan fotos que parecen reales a partir de una descripción. Hay dos casos muy conocidos y bien documentados por verificadores:</p>
<ul><li><b>El Papa con un abrigo blanco (marzo de 2023).</b> Imágenes creadas con la herramienta Midjourney se hicieron virales y mucha gente las creyó reales. Los verificadores señalaron que eran IA.</li>
<li><b>Una «explosión» junto al Pentágono (22 de mayo de 2023).</b> Una imagen generada se difundió en redes diciendo que había un ataque. Los servicios locales dijeron que no había ocurrido nada y los medios de verificación la desmintieron. Es un buen ejemplo de cómo una sola imagen falsa de un hecho grave puede circular antes de que alguien la compruebe.</li></ul>
<p><b>Señales que a veces delatan una imagen de IA:</b></p>
<ul><li>Manos, dedos, dientes o joyas con formas raras.</li>
<li>Texto ilegible o inventado en carteles, matrículas o camisetas.</li>
<li>Fondos que se deshacen, líneas que no continúan o simetrías extrañas.</li>
<li>Piel o superficies demasiado perfectas.</li>
<li>Detalles que no tienen sentido físico: sombras o reflejos incoherentes.</li></ul>
<p><b>Cuidado.</b> Las IA mejoran y estas señales desaparecen. Los «detectores de IA» tampoco son fiables: se equivocan en ambos sentidos. Por eso el método real no es «mirar si parece IA», sino lo de siempre: ¿quién lo publicó primero?, ¿hay otras fuentes?, ¿coincide con el lugar y la fecha?, ¿hay más imágenes del mismo hecho?</p>
<p><b>Procedencia técnica.</b> Existe un estándar llamado C2PA (credenciales de contenido) que permite que una cámara o un programa firme el origen de una imagen y sus ediciones. Es útil cuando está presente, pero la mayoría de imágenes no lo llevan y se pierde al captura de pantalla. Su ausencia no demuestra nada.</p>
<p>Y un matiz: que una imagen sea IA no significa que lo que muestra no haya ocurrido, y que sea real no significa que el pie sea cierto.</p>`,
 s:[['Snopes: «This Is Not a Real Photo of the Pope in a Puffy Coat»','https://www.snopes.com/fact-check/not-real-photo-pope-in-puffy-coat/'],['AFP Fact Check: imagen falsa de explosión en el Pentágono','https://factcheck.afp.com/doc.afp.com.33FV4BU'],['PolitiFact: foto falsa del Pentágono','https://politifact.com/factchecks/2023/may/25/facebook-posts/fake-photo-used-in-claim-that-the-pentagon-was-att/'],['C2PA (estándar de procedencia)','https://c2pa.org/'],['Wikipedia: Deepfake','https://es.wikipedia.org/wiki/Deepfake']]},

{t:'Escenas montadas, recortes, pies de foto y videojuegos',min:3,h:`
<p>Aparte de retocar o generar imágenes, hay más trucos baratos:</p>
<ul><li><b>Escenas escenificadas.</b> Una situación preparada para la cámara, por ejemplo un simulacro, el rodaje de una película o una grabación con actores, presentada como suceso real. Detalles útiles: demasiados fotógrafos en el lugar, equipos de rodaje al fondo o carteles de «ensayo».</li>
<li><b>Recortes.</b> Cortar una imagen puede quitar justo lo que explica la escena: una barrera, una cámara, un cartel o el resto de la calle. Busca la imagen completa.</li>
<li><b>Pies de foto falsos.</b> El engaño más simple: la imagen es real y el texto es inventado. También sirve el efecto contrario, que el texto es real y la imagen no es de ese hecho.</li>
<li><b>Capturas de pantalla.</b> Una captura de un tuit, una noticia o un chat se puede fabricar con facilidad. Hay que encontrar la publicación original o el archivo.</li>
<li><b>Vídeos de videojuegos.</b> Los simuladores militares modernos son tan realistas que clips de juego han circulado como combate real. Verificadores como Reuters han documentado casos, por ejemplo un clip de videojuego presentado como ataques en el mar Rojo (febrero de 2024).</li>
<li><b>Material de otro país o de un ejercicio.</b> Un desfile, un ejercicio o una exhibición presentados como acción real.</li></ul>
<p><b>Cómo se comprueba un clip dudoso:</b> busca los fotogramas con búsqueda inversa, mira si hay marcas de agua o interfaz, escucha el sonido (a veces es de otra grabación), busca la fuente original en la cuenta que lo subió primero y comprueba si ese autor tiene otros vídeos del mismo suceso.</p>
<p>Aprende a sospechar de lo que encaja <i>demasiado bien</i> con una historia que quieres creer.</p>`,
 s:[['Reuters Fact Check: clip de videojuego presentado como ataques en el mar Rojo','https://www.reuters.com/fact-check/video-game-clip-shared-real-footage-red-sea-attacks-2024-02-14/'],['AFP Fact Check: clips de videojuegos durante la guerra Israel-Hamás','https://factcheck.afp.com/doc.afp.com.33XX8DR'],['First Draft: contenido manipulado y fabricado','https://firstdraftnews.org/articles/fake-news-complicated/']]},

{t:'Búsqueda inversa de imágenes y vídeos',min:3,h:`
${SVG_REV}
<p>La búsqueda inversa responde a una pregunta clave: <b>¿esta imagen ya existía antes?</b> En vez de escribir palabras, subes la imagen y el buscador te devuelve imágenes parecidas.</p>
<p><b>Buscadores habituales:</b> Google Lens, TinEye, Bing Visual Search y Yandex Images. Cada uno indexa cosas distintas, así que se prueban varios. TinEye permite ordenar por antigüedad, lo que sirve para encontrar la versión más vieja.</p>
<p><b>Con vídeos.</b> Un buscador no entiende un vídeo, pero sí fotogramas. Se sacan capturas de momentos distintos (el inicio, un cambio de escena, un detalle) y se buscan una a una. Existe una extensión gratuita llamada InVID-WeVerify que extrae fotogramas, hace la búsqueda en varios buscadores a la vez, amplía imágenes y muestra metadatos.</p>
<p><b>Cómo interpretar los resultados:</b></p>
<ul><li>Si aparece una versión <b>anterior</b> al suceso, el contenido se ha reutilizado.</li>
<li>Si solo aparecen copias recientes, no puedes descartar que sea nueva pero tampoco confirmarlo.</li>
<li>Si aparece la misma escena en otro sitio, mira cuál es la fuente más temprana y el contexto que le dieron.</li>
<li>Prueba con recortes: una parte de la imagen (un edificio, un cartel) puede dar más resultados que toda la foto.</li></ul>
<p><b>Límites.</b> Los buscadores no indexan todo. Muchos vídeos de redes sociales no se encuentran con búsqueda inversa. Un resultado vacío no prueba nada.</p>
<p><b>Buena práctica.</b> Apunta qué buscadores usaste, qué fotogramas y qué encontraste (capítulo 17). Otra persona debería poder repetirlo.</p>`,
 s:[['InVID-WeVerify (extensión de verificación)','https://www.invid-project.eu/tools-and-services/invid-verification-plugin/'],['Google Lens','https://lens.google.com/'],['TinEye','https://tineye.com/'],['Bellingcat Toolkit: búsqueda inversa','https://bellingcat.gitbook.io/toolkit']]},

{t:'Metadatos: qué cuentan y qué no',min:2,h:`
${EXIF}
<p>Los metadatos son datos que viajan dentro del archivo. En una foto se llaman EXIF y pueden incluir el modelo de cámara, la fecha y la hora, la orientación y a veces las coordenadas GPS. En un vídeo hay datos parecidos.</p>
<p><b>Por qué son útiles.</b> Si un archivo original conserva fecha, hora y coordenadas coherentes con lo que cuenta la persona, es un indicio a favor. También pueden delatar un programa de edición.</p>
<p><b>Por qué hay que ser prudente:</b></p>
<ul><li>La mayoría de redes sociales y apps de mensajería <b>borran</b> los metadatos al subir el archivo. Lo que ves en una descarga suele estar vacío.</li>
<li>Se pueden <b>cambiar o inventar</b> con herramientas gratuitas.</li>
<li>La hora puede estar mal si el reloj del móvil o la cámara estaba desajustado.</li>
<li>Una captura de pantalla de una foto tiene los metadatos de la captura, no de la foto.</li></ul>
<p><b>Conclusión práctica.</b> Si tienes el archivo original y los metadatos existen, anótalos como una pista más. Si no hay metadatos, no concluyas nada. Un dato fiable de fecha o lugar se apoya en otras evidencias independientes: sombras, imágenes de satélite, tiempo meteorológico, otras fuentes.</p>
<p><b>Privacidad.</b> Si eres tú quien publica fotos, ten en cuenta que tus propios archivos pueden llevar tu ubicación. La mayoría de plataformas la quita, pero no todas.</p>`,
 s:[['ExifTool (lectura de metadatos)','https://www.exiftool.org/'],['Verification Handbook: metadatos','https://verificationhandbook.com/'],['InVID-WeVerify','https://www.invid-project.eu/tools-and-services/invid-verification-plugin/']]},

{t:'Geolocalización I: leer una imagen',min:4,h:`
${SVG_FUNNEL}
<p>Geolocalizar es averiguar <b>dónde</b> se hizo una foto o un vídeo. Se hace como un embudo: de lo más general a lo más concreto, descartando zonas con cada pista.</p>
<ol><li><b>Continente y clima.</b> Vegetación (palmeras, pinos, desierto), nieve, color del suelo, luz y relieve.</li>
<li><b>País.</b> Idioma y alfabeto de los carteles, <b>lado de la carretera por el que circulan los coches</b>, tipo de matrículas, señales de tráfico, marcas viales, postes eléctricos.</li>
<li><b>Región y ciudad.</b> Arquitectura, rótulos de comercios, tipo de autobuses, tranvías, taxis, mobiliario urbano.</li>
<li><b>Calle y barrio.</b> Forma de la calle, cruces, curvas, árboles, edificios singulares, torres o chimeneas visibles al fondo.</li>
<li><b>Punto exacto.</b> Se compara con un mapa o imagen de satélite hasta encontrar el mismo encuadre.</li></ol>
${fig('map1','Una imagen de calle: nieve, edificios de viviendas de varios pisos, cables aéreos y coches aparcados en fila. Cada detalle descarta lugares, aunque ninguno basta por sí solo.')}
<p><b>Herramientas abiertas:</b> OpenStreetMap, Google Earth y Google Maps (satélite y calle), Mapillary (fotos de calle colaborativas), imágenes de satélite abiertas y webcams públicas.</p>
<p><b>Consejos:</b></p>
<ul><li>Empieza por lo más característico y raro. Un edificio singular vale más que mil árboles.</li>
<li>Busca <b>dos o más</b> elementos que encajen a la vez. Uno solo puede ser coincidencia.</li>
<li>Comprueba el <b>punto de vista</b>: desde dónde se tomó y hacia dónde mira la cámara.</li>
<li>Ten en cuenta que el mapa puede ser más nuevo o más viejo que la foto: edificios que se derriban o se construyen.</li></ul>
<p>Detective OSINT te entrena justo esto: las pistas del juego (hemisferio, continente, país) son los primeros peldaños del embudo.</p>`,
 s:[['Bellingcat Toolkit: geolocalización','https://bellingcat.gitbook.io/toolkit'],['OpenStreetMap','https://www.openstreetmap.org/'],['Mapillary','https://www.mapillary.com/'],['Verification Handbook','https://verificationhandbook.com/']]},

{t:'Geolocalización II: un caso paso a paso',min:4,h:`
<p>Un caso real y público, explicado con nuestras palabras: en julio de 2014, poco después de que el vuelo MH17 de Malaysia Airlines fuera derribado en el este de Ucrania, se difundió un vídeo que decía mostrar un lanzador de misiles Buk circulando por la ciudad de Snizhne. Bellingcat publicó cómo comprobó si ese vídeo era realmente de esa ciudad.</p>
<ol><li><b>Guardar primero.</b> El vídeo original se borró de YouTube poco después. Lección: descarga y archiva lo que te interesa en cuanto lo veas.</li>
<li><b>Buscar un rasgo raro.</b> La calle era una carretera de doble sentido con árboles en el centro. Eso no es común, así que reduce mucho el número de calles posibles.</li>
<li><b>Contrastar con imágenes de satélite.</b> Varias personas señalaron una zona al sur del centro con ese mismo trazado y una curva suave que se veía en el vídeo.</li>
<li><b>Deducir dónde estaba la cámara.</b> Estaba más alta que los edificios del sur, así que debía ser un edificio alto o una colina. Con la vista de calle de Google Earth se vio que había bloques de pisos al norte.</li>
<li><b>Buscar elementos de apoyo.</b> Desde ese punto debían verse otras cosas: tres árboles junto a la curva, dos cruces en la carretera, un árbol entre ellos y el tejado rojo de una casa. Aparecían tanto en el vídeo como en el mapa.</li>
<li><b>Concluir con matices.</b> El texto dice que «parece probable» que sea ese lugar, no que sea seguro. Y lo contrasta con otra información sobre la zona del suceso.</li></ol>
<p><b>Lo que enseña este caso:</b> no hace falta un solo dato decisivo, sino varias coincidencias independientes; se explica el proceso para que cualquiera lo revise; y se dice con claridad el nivel de confianza. La investigación completa sobre el derribo la realizó después un equipo oficial internacional (JIT).</p>
<p class="osn">Aquí solo explicamos el método de verificación de un vídeo público. Los hechos y las responsabilidades las han establecido los investigadores y los tribunales competentes.</p>`,
 s:[['Bellingcat: «Geolocating the Missile Launcher Linked to the Downing of MH17» (2014)','https://www.bellingcat.com/resources/case-studies/2014/07/17/geolocating-the-missile-launcher-linked-to-the-downing-of-mh17/'],['Equipo de investigación conjunto (JIT)','https://www.jit.nl/']]},

{t:'Cronolocalización: sombras, sol y tiempo',min:4,h:`
${SVG_SUN}
<p>Cronolocalizar es averiguar <b>cuándo</b> se hizo una imagen. Se apoya en cosas que cambian con el tiempo.</p>
<p><b>Sol y sombras.</b> La longitud y la dirección de una sombra dependen de la altura del sol, que depende del lugar, la fecha y la hora. Si conoces la altura de un objeto (H) y la longitud de su sombra (L), la altura del sol es α = arctan(H / L). Con un sitio y una fecha, una calculadora solar dice a qué horas el sol está a esa altura y desde qué dirección.</p>
<ul><li>Fuera de los trópicos, al mediodía solar el sol está al <b>sur</b> en el hemisferio norte y al <b>norte</b> en el hemisferio sur.</li>
<li>Las sombras largas indican sol bajo (mañana, tarde, o invierno lejos del ecuador).</li>
<li>Dentro de una misma escena, las sombras deben ser coherentes entre sí.</li></ul>
<p><b>Otras pistas de fecha y hora:</b> el tiempo meteorológico (hay registros históricos públicos), la vegetación (hojas, flores, nieve), eventos visibles (obras, carteles, escaparates), la ropa de la gente, la hora de relojes visibles, versiones antiguas de imágenes de satélite y mapas, y capturas archivadas de páginas web.</p>
<p><b>Cuidado.</b> Las sombras dan un rango, no una hora exacta, y la perspectiva de la foto puede engañar. Une varias pistas antes de concluir.</p>
<p>Prueba la <a href="#/osint/herramientas">calculadora solar de M.A.T</a> para ver cómo cambia la sombra según el lugar y el día.</p>`,
 s:[['SunCalc.org (posición del sol y sombras)','https://www.suncalc.org/'],['Bellingcat Toolkit: cronolocalización','https://bellingcat.gitbook.io/toolkit'],['Wikipedia: Efemérides','https://es.wikipedia.org/wiki/Efem%C3%A9rides']]},

{t:'Verificar la fuente: cuentas, redes y bots',min:3,h:`
<p>Verificar una imagen sirve de poco si no sabes quién la subió. Lo primero es buscar al <b>primer autor</b> o al testigo que estuvo allí.</p>
<p><b>Qué mirar en una cuenta:</b></p>
<ul><li><b>Antigüedad e historial.</b> Una cuenta creada hace dos días que publica «exclusivas» es una señal de alerta, igual que una cuenta que cambió de tema de golpe.</li>
<li><b>Coherencia.</b> ¿Sus fotos anteriores encajan con el lugar donde dice estar? ¿Habla el idioma de la zona?</li>
<li><b>Fotos de perfil.</b> Se pueden comprobar con búsqueda inversa; a veces son de otra persona o generadas.</li>
<li><b>Red de seguidores y respuestas.</b> Muchas cuentas nuevas que repiten exactamente el mismo texto pueden ser una campaña coordinada.</li>
<li><b>Otras plataformas.</b> ¿Existe la misma persona en otros sitios con datos consistentes?</li></ul>
<p><b>Medios y webs.</b> Comprueba el dominio (¿es el medio real o un nombre parecido?), cuándo se creó y quién lo gestiona; las capturas archivadas muestran cómo era antes (Wayback Machine). Lo que un medio dice de sí mismo no basta: compáralo con terceros.</p>
<p><b>Atribución de lo que ves.</b> Cuando un medio cita «fuentes», pregúntate si hay un testigo identificable, un documento o solo un rumor. Y prefiere siempre el contenido de origen sobre su resumen.</p>
<p><b>Ojo con el sesgo.</b> No te fíes de una cuenta solo porque coincida con lo que piensas, ni la descartes porque te caiga mal. Se juzga por lo que se puede comprobar.</p>
<p class="osn">Verificar una cuenta no es investigar a una persona privada. Si la fuente es un ciudadano anónimo que no busca notoriedad, protege su identidad.</p>`,
 s:[['Wayback Machine (archivo de webs)','https://web.archive.org/'],['Verification Handbook: verificación de fuentes','https://verificationhandbook.com/'],['Maldita.es','https://maldita.es/']]},

{t:'Imágenes de satélite y datos abiertos',min:4,h:`
<p>Las imágenes de satélite permiten ver cómo era un lugar en una fecha concreta, sin estar allí. Hay fuentes gratuitas y públicas, como las de la Unión Europea (programa Copernicus) y la NASA.</p>
${fig('evergiven','Imagen del satélite Sentinel-2 del 24 de marzo de 2021 con el buque «Ever Given» atravesado en el canal de Suez. Un suceso conocido y visible desde el espacio.')}
<p><b>Para qué sirven.</b></p>
<ul><li>Comprobar el <b>antes y el después</b> de un suceso (una zona inundada, un incendio, un puerto lleno o vacío, una obra).</li>
<li>Confirmar que un <b>lugar existe</b> y tiene la forma que dice un vídeo.</li>
<li>Ver cambios en infraestructuras públicas a lo largo del tiempo.</li></ul>
<p><b>Límites que debes conocer.</b></p>
<ul><li><b>Resolución.</b> Las imágenes gratuitas de Sentinel-2 tienen unos 10 metros por píxel: se ven carreteras, puertos, campos y grandes edificios, pero no vehículos ni personas. Las imágenes de más detalle suelen ser comerciales.</li>
<li><b>Nubes.</b> Las imágenes ópticas no ven a través de ellas.</li>
<li><b>Frecuencia.</b> Cada lugar se vuelve a fotografiar cada pocos días, no cada hora.</li>
<li><b>Fecha.</b> Muchos mapas mezclan imágenes de años distintos. Comprueba siempre la fecha de la imagen.</li></ul>
${fig('kerch','Imagen Sentinel-2 del estrecho de Kerch, 5 de marzo de 2018 (10 m por píxel): se distinguen la costa, un puerto y zonas de cultivo, pero no vehículos.')}
<p><b>Datos de incendios.</b> La NASA publica en abierto los puntos de calor detectados por satélite (sistema FIRMS). Sirven para comprobar si un incendio grande ocurrió en una zona y fecha concretas, con la cautela de que no distinguen la causa.</p>
<p>Esta información se usa mucho en periodismo y organismos civiles para comprobar sucesos. Se presenta aquí como método, no como vigilancia de personas.</p>`,
 s:[['Copernicus Browser / EO Browser (Sentinel Hub)','https://apps.sentinel-hub.com/eo-browser/'],['NASA FIRMS (incendios)','https://firms.modaps.eosdis.nasa.gov/'],['Copernicus (programa de observación de la Tierra)','https://www.copernicus.eu/en']]},

{t:'Contar y documentar: el método de las pérdidas confirmadas',min:3,h:`
<p>Otra tarea clásica de OSINT es documentar cuánto material hay o se ha perdido sin depender de las cifras oficiales. El proyecto Oryx, por ejemplo, publica listas de equipos que se han perdido en la guerra de Ucrania contando <b>solo lo que se ve en fotos o vídeos</b> y enlazando cada prueba.</p>
<p><b>Cómo funciona el método:</b></p>
<ol><li>Cada elemento de la lista es un <b>caso individual</b>, con una fecha, un lugar y una prueba visual enlazada.</li>
<li>Se <b>verifica</b> cada imagen (fecha, lugar, que no sea un duplicado de otra) antes de contarla.</li>
<li>Se separa lo que se ha <b>destruido</b>, <b>dañado</b>, <b>abandonado</b> o <b>capturado</b>.</li>
<li>Se <b>evita contar dos veces</b> el mismo equipo visto desde dos ángulos.</li>
<li>Se explica qué <b>no</b> se cuenta: lo que nadie ha fotografiado.</li></ol>
<p><b>Por qué es importante entenderlo.</b> Una cifra así es un <b>mínimo documentado</b>, no el total real. Sirve para comprobar afirmaciones, pero no puede afirmar «solo se ha perdido esto». Los propios autores lo advierten.</p>
<p><b>Identificar modelos.</b> Para saber qué equipo es, se usan fichas técnicas públicas, fotos de referencia y detalles (forma del casco, número de ruedas, tipo de torreta, marcas). En M.A.T las fichas de armamento sirven para esto: puedes comparar sin necesidad de un experto.</p>
<p><b>Cuidado con el contenido sensible.</b> Este trabajo se hace sobre material (vehículos, equipo) y no necesita mostrar imágenes de personas heridas. Si una imagen es gráfica, no la compartas ni la uses como ilustración (capítulo 18).</p>`,
 s:[['Oryx: pérdidas documentadas (metodología en la propia web)','https://oryxspioenkop.com/'],['Bellingcat Toolkit','https://bellingcat.gitbook.io/toolkit']]},

{t:'Guardar la evidencia y registrar el trabajo',min:3,h:`
${LOG}
<p>En OSINT, lo que no guardas puede desaparecer. Las publicaciones se editan o borran, las cuentas se cierran y los enlaces mueren.</p>
<p><b>Qué hacer en cuanto encuentres algo relevante:</b></p>
<ol><li><b>Capturar la página entera</b> con fecha y hora visibles, incluyendo la URL y el nombre de la cuenta.</li>
<li><b>Archivar el enlace</b> en un servicio de archivo web como Wayback Machine, que guarda una copia con fecha.</li>
<li><b>Descargar el archivo original</b> (foto o vídeo) siempre que sea legal y la plataforma lo permita, y guardarlo sin renombrar ni editar. Trabaja siempre sobre una copia.</li>
<li><b>Anotar</b> en una ficha: qué es, dónde lo encontraste, cuándo lo guardaste, qué afirma, qué has comprobado y el resultado.</li></ol>
<p><b>Por qué se hace así.</b> Permite repetir el trabajo, demostrar cuándo existía algo y proteger la investigación si el original desaparece. También permite corregir errores: si más tarde encuentras algo nuevo, tienes el rastro de lo que sabías en cada momento.</p>
<p><b>Buenas prácticas:</b></p>
<ul><li>Pon nombres de archivo claros con fecha (por ejemplo AAAA-MM-DD_fuente_descripcion).</li>
<li>No mezcles originales con tus anotaciones o recortes.</li>
<li>Escribe lo que <b>no</b> sabes, no solo lo que sabes.</li>
<li>Si compartes tu trabajo, enlaza las fuentes para que otros puedan comprobar.</li></ul>
<p>Un buen registro se nota cuando otra persona lo lee y llega a las mismas conclusiones sin preguntarte nada.</p>`,
 s:[['Wayback Machine','https://web.archive.org/'],['Verification Handbook','https://verificationhandbook.com/'],['Bellingcat Toolkit','https://bellingcat.gitbook.io/toolkit']]},

{t:'Ética, seguridad y contenido sensible',min:4,h:`
<p>Investigar con fuentes abiertas da poder, y con él vienen responsabilidades. Estos son los límites que usamos en M.A.T y que recomiendan las guías profesionales.</p>
<ul><li><b>No dañar.</b> Antes de publicar, piensa si tu análisis puede poner en peligro a alguien: un testigo, un menor, un civil o una persona fotografiada sin querer. Si hay riesgo real, no lo publiques o difumina.</li>
<li><b>Analiza lugares y hechos, no personas privadas.</b> Identificar y localizar a un ciudadano corriente a partir de una foto es acoso, no investigación (doxxing).</li>
<li><b>Contenido gráfico.</b> No lo busques por morbo ni lo compartas. Para verificar casi siempre basta con fotogramas no explícitos, el sonido o el entorno. Si necesitas verlo para trabajar, hazlo con cuidado y con descansos. La exposición repetida afecta a la salud mental, incluso en profesionales.</li>
<li><b>Honestidad.</b> No exageres las conclusiones. «Probable» no es «confirmado» y «no he podido verificarlo» es una respuesta válida.</li>
<li><b>Respeta las reglas de cada plataforma y la ley.</b> No entres en cuentas ajenas ni uses datos filtrados.</li>
<li><b>Seguridad propia.</b> No uses tu cuenta personal para investigar lo que puede ser peligroso, no hagas clic en enlaces sospechosos y no descargues archivos de origen desconocido.</li></ul>
<p><b>Antes de compartir algo, pregúntate:</b></p>
<ol><li>¿Lo he comprobado o solo «me suena»?</li><li>¿Quién puede salir perjudicado si me equivoco?</li><li>¿Sería capaz de explicar cómo lo sé?</li></ol>
<p><b>Corregir también es un método.</b> Si compartiste algo y resulta ser falso, corrige en el mismo sitio y con la misma visibilidad. Es lo que distingue un trabajo serio.</p>
<p class="osn">En este sitio no mostramos imágenes violentas, ni de personas heridas, ni de explosiones. Los ejercicios de Detective OSINT usan lugares y paisajes con fotos de licencia libre.</p>`,
 s:[['Verification Handbook (ética y verificación)','https://verificationhandbook.com/'],['First Draft: guías para periodistas','https://firstdraftnews.org/'],['Bellingcat Toolkit','https://bellingcat.gitbook.io/toolkit']]},

{t:'Cómo comunicar: niveles de confianza',min:3,h:`
<p>La parte final de un análisis es decir lo que sabes con la <b>claridad justa</b>. Un error común es hablar con más seguridad de la que tienes. Otro, escudarse en la duda y no concluir nada.</p>
<p>Un esquema sencillo de cuatro niveles, parecido al de muchos equipos de verificación:</p>
<ul><li><b>Confirmado.</b> Varias pruebas independientes coinciden y nada las contradice. Puedes explicar cada paso.</li>
<li><b>Probable.</b> La evidencia apunta a una conclusión, pero falta una pieza o hay una pequeña duda.</li>
<li><b>Posible.</b> Es compatible con lo que se ve, pero hay otras explicaciones razonables.</li>
<li><b>No verificado.</b> No hay evidencia suficiente para decir nada. Es una respuesta válida.</li></ul>
<p><b>Cómo redactar:</b></p>
<ul><li>Empieza por la conclusión y su nivel de confianza.</li>
<li>Después, las pruebas en orden de fuerza.</li>
<li>Después, lo que <b>no</b> se ha podido comprobar y lo que podría cambiar tu opinión.</li>
<li>Usa verbos precisos: «coincide con», «es compatible con», «no se ha encontrado una versión anterior».</li>
<li>No uses adjetivos que no puedas demostrar.</li></ul>
<p><b>En Detective OSINT</b> pasa lo mismo: antes de confirmar tu respuesta eliges tu nivel de confianza. Si dices «Confirmado» y aciertas por poco margen, ganas un bonus. Si dices «Confirmado» y fallas, pierdes puntos. Así se entrena lo que de verdad importa en este trabajo: <b>saber cuánto sabes</b>.</p>
<p>Un buen analista no es quien siempre acierta, sino quien dice con exactitud cuánta seguridad tiene.</p>`,
 s:[['Verification Handbook','https://verificationhandbook.com/'],['Bellingcat Toolkit','https://bellingcat.gitbook.io/toolkit']]},

{t:'Rastrear barcos y aviones con datos públicos',min:3,h:`
<p>Muchos barcos y aviones emiten su posición con sistemas abiertos: <b>AIS</b> en los buques y <b>ADS-B</b> en los aviones. Receptores de aficionados y de empresas recogen esas señales y las muestran en mapas públicos, con histórico de rutas.</p>
<p><b>Para qué sirve en verificación.</b></p>
<ul><li>Comprobar si un barco estaba en un puerto o zona en una fecha dada.</li>
<li>Seguir la ruta de un vuelo o un buque civil y contrastarla con lo que cuenta una noticia.</li>
<li>Identificar un barco por su nombre, su número IMO o por la forma del casco y comparar con fotos de referencia.</li></ul>
<p><b>Límites importantes.</b></p>
<ul><li>Las señales se pueden <b>apagar o falsear</b>. Un barco sin señal no demuestra nada, y una posición falsa existe.</li>
<li>Los aviones militares y muchos buques de guerra no aparecen o aparecen de forma parcial.</li>
<li>La cobertura depende de dónde haya receptores. Los datos gratuitos suelen tener retraso y menos histórico que los de pago.</li>
<li>Los datos son una pista y se contrastan con imágenes, satélite y otras fuentes.</li></ul>
<p class="osn">Aquí hablamos de tráfico civil y de método. No se trata de seguir a personas concretas ni de localizar unidades militares en activo, sus rutas, horarios o puntos débiles. En M.A.T solo practicamos con casos históricos, de museo o civiles.</p>`,
 s:[['ADS-B Exchange (datos de vuelos)','https://globe.adsbexchange.com/'],['VesselFinder (datos AIS)','https://www.vesselfinder.com/'],['Flightradar24','https://www.flightradar24.com/'],['MarineTraffic','https://www.marinetraffic.com/'],['Bellingcat Toolkit','https://bellingcat.gitbook.io/toolkit']]},

{t:'Webs, dominios y empresas: investigar una página',min:3,h:`
<p>Cuando una noticia o una cuenta enlaza a una web, la propia web es evidencia.</p>
<ul><li><b>Dominio.</b> Los registros públicos de dominios (consulta RDAP/WHOIS) suelen indicar la fecha de creación y el registrador. Un «medio» creado hace una semana es una alerta. Muchos datos personales están ocultos por privacidad, y es normal.</li>
<li><b>Nombres parecidos.</b> Fíjate en letras cambiadas o terminaciones distintas (.co en vez de .com) que imitan a un medio real.</li>
<li><b>Archivo.</b> Wayback Machine permite ver versiones antiguas, comprobar si el texto se cambió o si la web existía en la fecha que dice.</li>
<li><b>Contenido copiado.</b> Busca frases del texto entre comillas para ver si se copió de otra web.</li>
<li><b>Empresas y organizaciones.</b> Los registros oficiales y los portales de datos abiertos permiten comprobar si una entidad existe, desde cuándo y quién la dirige.</li></ul>
<p><b>Cuidado.</b> Que un dato salga en una web no lo hace cierto. Comprueba siempre con una segunda fuente independiente.</p>`,
 s:[['ICANN Lookup (registro de dominios)','https://lookup.icann.org/'],['Wayback Machine','https://web.archive.org/'],['Wikidata','https://www.wikidata.org/'],['Bellingcat Toolkit','https://bellingcat.gitbook.io/toolkit']]},

{t:'Triangular: contrastar fuentes independientes',min:3,h:`
<p>Triangular es no fiarse de una sola pieza. Una conclusión sólida se apoya en <b>varias evidencias que no dependen entre sí</b>.</p>
<ul><li><b>Independientes de verdad.</b> Diez cuentas que repiten el mismo vídeo son una sola fuente. Una foto, un mapa de satélite y un registro oficial sí son tres.</li>
<li><b>Tipos distintos.</b> Combina imagen, mapa, datos de tiempo, registros públicos y testimonio.</li>
<li><b>Busca lo que contradice.</b> Si algo no encaja, eso es lo más importante.</li>
<li><b>Ten en cuenta el sesgo.</b> Las fuentes tienen intereses. Compara a las que opinan distinto.</li>
<li><b>Revisión por otra persona.</b> Un compañero que repite tu camino sin saber tu conclusión detecta errores que tú no ves.</li></ul>
<p><b>Ejemplo.</b> Una foto dice ser de un puerto un martes. Las sombras encajan con la mañana, un buque identificado por su nombre figura en el puerto ese día según datos AIS, y una imagen de satélite del mismo día muestra el muelle ocupado. Cada pista es débil sola. Juntas dan un «probable» o «confirmado» que se puede explicar.</p>
<p><b>Límites legales y de uso.</b> Respeta las leyes de privacidad y los términos de cada plataforma, y no uses datos obtenidos de forma ilegal (filtraciones). Si una publicación puede poner en riesgo a alguien, pesa más la seguridad de esa persona que tu hallazgo (capítulo 18).</p>`,
 s:[['Verification Handbook','https://verificationhandbook.com/'],['Bellingcat Toolkit','https://bellingcat.gitbook.io/toolkit'],['First Draft','https://firstdraftnews.org/']]},

{t:'Redes sociales: buscar con método',min:3,h:`
<p>Las redes son la fuente principal de imágenes de testigos, pero cada plataforma tiene sus trucos.</p>
<ul><li><b>Búsqueda avanzada.</b> Casi todas permiten filtrar por fechas, idioma o cuenta. Acota la búsqueda a la ventana de tiempo del suceso.</li>
<li><b>Primera publicación.</b> Ordena por antigüedad e intenta encontrar quién lo subió primero, no quién lo difundió más.</li>
<li><b>Etiquetas y lugares.</b> Las etiquetas de lugar las pone el usuario y pueden ser falsas. Úsalas como pista.</li>
<li><b>Vídeo.</b> Mira el vídeo completo, no solo el recorte, el sonido (acentos, idioma, sirenas) y el estado de la interfaz o las marcas de agua.</li>
<li><b>Más material.</b> Busca otros vídeos o fotos del mismo hecho desde otros ángulos en las cuentas cercanas al lugar.</li>
<li><b>Guarda antes de que lo borren</b> (capítulo 17).</li></ul>
<p>Las plataformas cambian sus herramientas y reglas con frecuencia: confirma siempre cómo funcionan ahora.</p>
<p class="osn">Se trabaja con publicaciones públicas sobre sucesos, no con perfiles privados de personas.</p>`,
 s:[['Bellingcat Toolkit: redes sociales','https://bellingcat.gitbook.io/toolkit'],['Verification Handbook','https://verificationhandbook.com/'],['InVID-WeVerify','https://www.invid-project.eu/tools-and-services/invid-verification-plugin/']]},

{t:'Lista de comprobación, glosario y práctica',min:3,h:`
<p><b>Lista rápida ante un contenido dudoso:</b></p>
<ol><li>Para. No compartas todavía.</li>
<li>Guarda la publicación y el archivo.</li>
<li>Busca la <b>primera</b> aparición (búsqueda inversa).</li>
<li>Mira la <b>fuente</b>: ¿testigo, medio, cuenta anónima?</li>
<li>Comprueba el <b>lugar</b> con mapas y satélite.</li>
<li>Comprueba la <b>fecha</b> con sombras, tiempo y archivos.</li>
<li>Busca <b>otras imágenes</b> del mismo hecho.</li>
<li>Anota lo comprobado y lo que no.</li>
<li>Pon un <b>nivel de confianza</b> y explica cómo llegaste.</li></ol>
<p><b>Glosario:</b></p>
<ul><li><b>OSINT:</b> inteligencia de fuentes abiertas.</li>
<li><b>Geolocalizar:</b> averiguar el lugar de una imagen.</li>
<li><b>Cronolocalizar:</b> averiguar la fecha y hora de una imagen.</li>
<li><b>Procedencia:</b> origen y recorrido de un contenido.</li>
<li><b>Búsqueda inversa:</b> buscar con una imagen en vez de con texto.</li>
<li><b>EXIF:</b> datos incrustados en una foto.</li>
<li><b>Contexto falso:</b> contenido real con explicación falsa.</li>
<li><b>Deepfake:</b> imagen, audio o vídeo generados o alterados con IA.</li>
<li><b>Doxxing:</b> publicar datos privados de alguien para exponerlo.</li>
<li><b>Sentinel-2:</b> satélites europeos de observación con imágenes públicas.</li></ul>
<p><b>Para practicar:</b></p>
<ul><li>Juega al <a href="#/osint/detective">reto diario de Detective OSINT</a>: localizas una foto y escribes tu nivel de confianza.</li>
<li>Prueba el modo <a href="#/osint/detective/pie">¿Es cierto el pie de foto?</a> para entrenar el contexto falso.</li>
<li>Usa la <a href="#/osint/herramientas">calculadora solar</a> para practicar cronolocalización.</li></ul>
<p>Si has llegado hasta aquí, ya conoces las ideas de base que usan equipos profesionales. Lo demás es práctica.</p>`,
 s:[['Bellingcat: Online Investigation Toolkit','https://bellingcat.gitbook.io/toolkit'],['Verification Handbook','https://verificationhandbook.com/'],['Maldita.es','https://maldita.es/'],['Newtral','https://newtral.es/']]}
];
