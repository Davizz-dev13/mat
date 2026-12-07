/* M.A.T: OSINT manual, English edition (chapters of #/osint/manual). Own text, written in our own words from the sources each chapter cites at the end.
   Diagrams are our own. Photos are from Wikimedia Commons under CC BY / CC BY-SA (author and licence under each one). No graphic material. */
export const FIG={};
export function setImages(m){ Object.assign(FIG,m); }
const fig=(k,cap)=>'<figure class="osf"><img loading="lazy" referrerpolicy="no-referrer" alt="'+cap.replace(/"/g,'&quot;')+'" data-fig="'+k+'"><figcaption>'+cap+'</figcaption><div class="osc" data-cr="'+k+'"></div></figure>';

const SVG_FIVE='<svg class="osv" viewBox="0 0 640 150" role="img" aria-label="The five questions: provenance, source, date, place and motive"><g font-family="system-ui,sans-serif" font-size="14" fill="#e9e9e6" text-anchor="middle">'
 +['Provenance|is it the original?','Source|who posted it?','Date|when was it made?','Place|where was it made?','Motive|why share it?'].map((t,i)=>{const [a,b]=t.split('|');const x=14+i*125;return '<rect x="'+x+'" y="30" width="112" height="86" rx="8" fill="#1a1d20" stroke="#8f9a6a"/><text x="'+(x+56)+'" y="66" font-weight="700" fill="#b3bd8c">'+a+'</text><text x="'+(x+56)+'" y="90" font-size="9.5" fill="#9aa0a6">'+b+'</text><text x="'+(x+14)+'" y="48" font-size="12" fill="#6b7177">'+(i+1)+'</text>';}).join('')
 +'</g></svg>';
const SVG_SUN='<svg class="osv" viewBox="0 0 640 230" role="img" aria-label="Sun height, object and shadow length"><rect width="640" height="230" fill="#0f1114"/><line x1="40" y1="180" x2="600" y2="180" stroke="#6b7177" stroke-width="2"/><rect x="190" y="90" width="10" height="90" fill="#b3bd8c"/><line x1="200" y1="180" x2="420" y2="180" stroke="#c8f03c" stroke-width="6"/><line x1="195" y1="90" x2="420" y2="180" stroke="#e9c46a" stroke-width="2" stroke-dasharray="6 5"/><path d="M372 180 A48 48 0 0 0 384 150" fill="none" stroke="#e9c46a" stroke-width="2"/><circle cx="130" cy="30" r="16" fill="#e9c46a"/><line x1="140" y1="42" x2="195" y2="90" stroke="#e9c46a" stroke-width="2" stroke-dasharray="6 5"/><g font-family="system-ui,sans-serif" font-size="14" fill="#e9e9e6"><text x="212" y="140">height H</text><text x="290" y="202" fill="#c8f03c">shadow L</text><text x="338" y="160" fill="#e9c46a">α</text><text x="300" y="40">α = arctan(H / L)</text><text x="300" y="62" fill="#9aa0a6" font-size="12">sun height above the horizon</text></g></svg>';
const SVG_FUNNEL='<svg class="osv" viewBox="0 0 640 210" role="img" aria-label="Geolocation funnel from general to specific"><g font-family="system-ui,sans-serif" font-size="13" fill="#e9e9e6">'
 +['Continent and climate|vegetation, light, terrain','Country|language, plates, signs, driving side','Region and city|architecture, shop signs, transport','Street and district|junctions, bends, shops, poles','Exact point|buildings, shadows, camera angle'].map((t,i)=>{const [a,b]=t.split('|');const w=600-i*60,x=20+i*30,y=8+i*40;return '<rect x="'+x+'" y="'+y+'" width="'+w+'" height="34" rx="6" fill="'+['#1a2229','#1b242b','#1e2a31','#203038','#27404a'][i]+'" stroke="#8f9a6a"/><text x="'+(x+12)+'" y="'+(y+21)+'" font-weight="700" fill="#b3bd8c">'+a+'</text><text x="'+(x+w-12)+'" y="'+(y+21)+'" text-anchor="end" fill="#9aa0a6" font-size="12">'+b+'</text>';}).join('')
 +'</g></svg>';
const SVG_REV='<svg class="osv" viewBox="0 0 640 120" role="img" aria-label="Reverse search flow"><g font-family="system-ui,sans-serif" font-size="13" fill="#e9e9e6" text-anchor="middle">'
 +['Image or frame','Reverse search engines','Older versions','Origin and context'].map((t,i)=>{const x=6+i*158;return '<rect x="'+x+'" y="30" width="142" height="56" rx="8" fill="#1a1d20" stroke="#8f9a6a"/><text x="'+(x+71)+'" y="63" font-size="11" fill="#e9e9e6">'+t+'</text>'+(i<3?'<path d="M'+(x+146)+' 58h10" stroke="#c8f03c" stroke-width="2"/><path d="M'+(x+150)+' 53l6 5-6 5" fill="none" stroke="#c8f03c" stroke-width="2"/>':'');}).join('')
 +'</g></svg>';
const EXIF='<div class="osx"><div class="osxh">Illustrative example of metadata (EXIF), made-up values</div><table><tr><td>Camera</td><td>Brand X, model Y</td></tr><tr><td>Date and time</td><td>2024:06:14 18:42:07</td></tr><tr><td>GPS</td><td>40.4168 N, 3.7038 W</td></tr><tr><td>Software</td><td>Photo editor 5.2</td></tr><tr><td>Orientation</td><td>landscape</td></tr></table><div class="osxf">Any of these fields can be changed or deleted. They are a clue, not proof.</div></div>';
const LOG='<div class="osx"><div class="osxh">Evidence sheet (template)</div><table><tr><td>What it is</td><td>24 s video, no original audio</td></tr><tr><td>URL and account</td><td>link + username + saved file</td></tr><tr><td>Capture date</td><td>when you saved it (day and time)</td></tr><tr><td>Claim</td><td>what the post says</td></tr><tr><td>What you checked</td><td>reverse search, place, date, source</td></tr><tr><td>Result</td><td>confirmed / probable / possible / unverified</td></tr></table></div>';

export const CH=[
{t:'What OSINT is (and what it is not)',min:2,h:`
<p>OSINT stands for <i>Open Source Intelligence</i>. It is the work of gathering information anyone can look at, cross-checking it and drawing conclusions. Open sources are news, social media, satellite images, maps, official records, company websites, public databases, and photos and videos posted by witnesses.</p>
<p>What matters is the method. A single fact is worth very little. It is worth a lot when it is crossed with others until the pieces fit. That is why investigative journalists, verification teams, human rights organisations, police and armed forces use it today, along with amateurs trained in open communities.</p>
<p><b>What it is not.</b> It is not hacking, getting into private accounts or spying on a person. If something needs getting past a password or tricking someone into handing it over, it is no longer an open source. It is not "searching on Google" either: searching is only the first step, and the hard part is checking that what you find is true.</p>
<p><b>Why it matters in conflicts.</b> In a war, thousands of videos circulate every day. Many are real, others are old, from another country, staged, or footage from video games. Verifying means finding out what each piece is before using or sharing it.</p>
<p class="osn">In this manual we only use public sources and cases that others have published with their methodology. We teach nothing meant to watch people.</p>`,
 s:[['Wikipedia: Open-source intelligence','https://en.wikipedia.org/wiki/Open-source_intelligence'],['Wikipedia: Bellingcat','https://en.wikipedia.org/wiki/Bellingcat'],['Bellingcat: Online Investigation Toolkit','https://bellingcat.gitbook.io/toolkit']]},

{t:'How an analyst works: the cycle',min:2,h:`
<p>Good OSINT work almost always follows the same steps, whatever each team calls them:</p>
<ol><li><b>Question.</b> Something specific and checkable: "Where was this video filmed?", "Is it from this year?". A vague question ("what is going on in that city?") gives vague results.</li>
<li><b>Collect.</b> Look for the original material and everything around it: who posted it, when, with what text, what the comments say, what other sources say.</li>
<li><b>Save.</b> Archive before you analyse. Videos get deleted, accounts close and texts get edited (chapter 17).</li>
<li><b>Verify.</b> Check provenance, source, date and place (chapter 3). This is where almost all the time goes.</li>
<li><b>Assess.</b> What do you know for sure? What is probable? What is missing? Set a confidence level (chapter 19).</li>
<li><b>Report.</b> Explain the path so another person can repeat it and reach the same place.</li></ol>
<p>One detail separates good analysts from bad ones: <b>trying to prove yourself wrong</b>. If your first idea is that the video is from a certain city, actively look for what contradicts that idea. If nothing contradicts it after a proper search, your conclusion is stronger.</p>
<p>Another: work with <b>hypotheses</b>. Write down the ones you have ("it is summer", "it is on a coastal area") and rule them out with evidence. The Detective OSINT method works the same way: each clue eliminates regions.</p>`,
 s:[['Verification Handbook (European Journalism Centre)','https://verificationhandbook.com/'],['Bellingcat: Online Investigation Toolkit','https://bellingcat.gitbook.io/toolkit']]},

{t:'The five questions: provenance, source, date, place and motive',min:3,h:`
${SVG_FIVE}
<p>Verification guides for journalists boil almost everything down to five checks. If you can answer all five, the content is well verified. If you cannot answer one, you have to say so.</p>
<ol><li><b>Provenance.</b> Is it the original or a copy? Many images you see have already passed through ten accounts. Look for the first appearance (chapter 9).</li>
<li><b>Source.</b> Who uploaded it? Were they there or are they repeating it? Do they have a credible record? (chapter 14).</li>
<li><b>Date.</b> When was it made? Not when it was shared. A video from 2019 can circulate again today as news (chapters 5 and 13).</li>
<li><b>Place.</b> Where was it really made? A caption is not proof. It is checked with maps, satellite images and visible details (chapters 11 and 12).</li>
<li><b>Motive.</b> Why is that person sharing it? It can be honest testimony, propaganda, gaining followers, a scam or a joke. Motive does not prove it is false, but it changes how careful you need to be.</li></ol>
<p><b>Rule of thumb.</b> Content is only as reliable as its weakest link. If the image is real but the date is false, the whole claim is false.</p>
<p>Notice that each question can be answered with public information. You do not need to contact anyone or get into anything private.</p>`,
 s:[['Verification Handbook, chapter "Verification Fundamentals"','https://verificationhandbook.com/'],['First Draft: verification guides','https://firstdraftnews.org/']]},

{t:'A map of deceptions: seven types of problematic content',min:3,h:`
<p>Not everything false is the same, and not everything misleading is a complete lie. The organisation First Draft proposed seven categories, from least to most intent to deceive:</p>
<ol><li><b>Satire or parody.</b> It does not mean to deceive, but someone shares it as if it were real.</li>
<li><b>False connection.</b> The headline or image does not say what the text says.</li>
<li><b>Misleading content.</b> It uses a real fact in a way that leads to a false conclusion (for example, a trimmed statistic).</li>
<li><b>False context.</b> Genuine content shared with a date, place or explanation that is not its own. It is the most common deception.</li>
<li><b>Imposter content.</b> It passes itself off as a real source: a news outlet's logo or an account imitating another.</li>
<li><b>Manipulated content.</b> Real information or imagery changed to deceive (retouching, montage).</li>
<li><b>Fabricated content.</b> Everything invented from scratch: a fake news story or an AI-made image.</li></ol>
<p><b>What to remember.</b> Almost every time you hear "this is false", the right question is: false how? A real photo with the wrong date is corrected differently from a montage. And people can be wrong without bad intent: sharing an old image thinking it is new is very common.</p>
<p>There is also an effect that disinformation uses: arriving first. In the first hours of a crisis real information is missing and gets filled with whatever there is. That is why verifying quickly but with method is a valuable skill.</p>`,
 s:[['First Draft: "Fake news. It\u2019s complicated" (7 types)','https://firstdraftnews.org/articles/fake-news-complicated/'],['Maldita.es (fact-checking, in Spanish)','https://maldita.es/'],['Newtral (fact-checking, in Spanish)','https://newtral.es/']]},

{t:'Old, reused and out-of-context content',min:3,h:`
<p>The most frequent deception needs no Photoshop or AI: it is enough to <b>change the label</b>. A real image from another place or date is posted with a new description.</p>
<p><b>Classic example: the shark on the highway.</b> A photo of a shark swimming along a flooded road went around in 2011, said to show Puerto Rico after Hurricane Irene. It then came back with other places: Houston in 2015 and 2017, Daytona Beach in 2016, always as "happening now". According to Snopes' fact check, it was a composite: the shark came from another photo from 2005 and was pasted onto a flooded street. The same image served for many disasters because each time someone changed the caption.</p>
<p><b>Typical reuse patterns:</b></p>
<ul><li>Video from an old conflict presented as from the current one.</li>
<li>Video of a military exercise or a parade presented as real combat.</li>
<li>Photo from one country presented as from another with a similar situation.</li>
<li>Image from a film, a video game or a simulation presented as real (chapter 8).</li>
<li>Real photos of one event, attributed to another that happened later.</li></ul>
<p><b>How it is detected.</b> Look for earlier versions with reverse search (chapter 9). If the same image shows up with a date before the supposed event, the caption is false. If nothing shows up, that does not mean it is new: it may just not be indexed.</p>
<p>In Detective OSINT, the "Is the caption true?" mode practises exactly this: the photo is real, but the caption may be false.</p>`,
 s:[['Snopes: "Does This Picture Show a Shark Swimming Down a Highway After a Hurricane?"','https://www.snopes.com/fact-check/shark-street-hurricane/'],['First Draft: false context','https://firstdraftnews.org/articles/fake-news-complicated/']]},

{t:'Retouched images and composites',min:3,h:`
${fig('retouch','Two versions of the same photo: the original on the left and the retouched one on the right, with the background replaced. It is a harmless example of retouching; in a deception it would be done for a different purpose.')}
<p>A composite joins parts of different images or removes and adds objects. Today it can be done on a phone, so you do not need to be an expert to make a believable image. That is why verifying is not "seeing whether it looks real".</p>
<p><b>Signs to look for:</b></p>
<ul><li><b>Inconsistent shadows.</b> Each added object brings its own light. If one shadow points differently from the rest of the scene, there is a problem (chapter 13).</li>
<li><b>Edges.</b> Cut-outs with a halo, edges that are too clean, or blurry only in one area.</li>
<li><b>Noise and sharpness.</b> One part of the image with a different grain or sharpness.</li>
<li><b>Proportions.</b> Objects or people with sizes that do not fit the perspective.</li>
<li><b>Repetitions.</b> Identical cloned patches (the same bush, the same cloud).</li>
<li><b>Reflections.</b> What shows in glass, water or shiny surfaces must match the scene.</li></ul>
<p><b>Helper tools.</b> There are viewers that show compression differences (error level analysis, ELA) and that zoom into areas. Use them only as a clue: a real image that has been saved several times can come out "suspicious", and a good composite can pass without warnings. The strongest proof is still finding the <b>original image</b> (chapter 9) or the <b>source of each piece</b>, as was done with the highway shark.</p>
<p><b>Useful question.</b> Are there other photos or videos of the same moment from another angle? A real event almost always leaves more than one image.</p>`,
 s:[['Wikimedia Commons: original and retouched photo','https://commons.wikimedia.org/'],['Verification Handbook: images','https://verificationhandbook.com/'],['Bellingcat Toolkit','https://bellingcat.gitbook.io/toolkit']]},

{t:'AI-generated images and videos',min:3,h:`
<p>AI tools generate photos that look real from a description. Two very well-known cases are documented by fact-checkers:</p>
<ul><li><b>The Pope in a white puffer coat (March 2023).</b> Images created with the Midjourney tool went viral and many people thought they were real. Fact-checkers pointed out they were AI.</li>
<li><b>An "explosion" near the Pentagon (22 May 2023).</b> A generated image spread on social media claiming an attack. Local services said nothing had happened and fact-checking outlets debunked it. It is a good example of how a single fake image of a serious event can circulate before anyone checks it.</li></ul>
<p><b>Signs that sometimes give away an AI image:</b></p>
<ul><li>Hands, fingers, teeth or jewellery with odd shapes.</li>
<li>Illegible or invented text on signs, plates or T-shirts.</li>
<li>Backgrounds that melt, lines that do not continue or strange symmetries.</li>
<li>Skin or surfaces that are too perfect.</li>
<li>Details that make no physical sense: inconsistent shadows or reflections.</li></ul>
<p><b>Careful.</b> AI improves and these signs disappear. "AI detectors" are not reliable either: they are wrong both ways. So the real method is not "see if it looks like AI" but the usual one: who published it first? Are there other sources? Does it match the place and date? Are there more images of the same event?</p>
<p><b>Technical provenance.</b> A standard called C2PA (content credentials) lets a camera or a program sign the origin of an image and its edits. It is useful when present, but most images do not carry it and it is lost with a screenshot. Its absence proves nothing.</p>
<p>And one nuance: an image being AI does not mean what it shows did not happen, and an image being real does not mean the caption is true.</p>`,
 s:[['Snopes: "This Is Not a Real Photo of the Pope in a Puffy Coat"','https://www.snopes.com/fact-check/not-real-photo-pope-in-puffy-coat/'],['AFP Fact Check: fake explosion image at the Pentagon','https://factcheck.afp.com/doc.afp.com.33FV4BU'],['PolitiFact: fake Pentagon photo','https://politifact.com/factchecks/2023/may/25/facebook-posts/fake-photo-used-in-claim-that-the-pentagon-was-att/'],['C2PA (provenance standard)','https://c2pa.org/'],['Wikipedia: Deepfake','https://en.wikipedia.org/wiki/Deepfake']]},

{t:'Staged scenes, crops, captions and video games',min:3,h:`
<p>Besides retouching or generating images, there are more cheap tricks:</p>
<ul><li><b>Staged scenes.</b> A situation prepared for the camera, for example a drill, a film shoot or a recording with actors, presented as a real event. Useful details: too many photographers at the spot, film crew equipment in the background or "rehearsal" signs.</li>
<li><b>Crops.</b> Cutting an image can remove exactly what explains the scene: a barrier, a camera, a sign or the rest of the street. Look for the full image.</li>
<li><b>False captions.</b> The simplest deception: the image is real and the text is invented. The opposite also works: the text is real and the image is not from that event.</li>
<li><b>Screenshots.</b> A screenshot of a tweet, a news story or a chat is easy to fake. You have to find the original post or the archive.</li>
<li><b>Video game footage.</b> Modern military simulators are so realistic that game clips have circulated as real combat. Fact-checkers such as Reuters have documented cases, for example a video game clip presented as attacks in the Red Sea (February 2024).</li>
<li><b>Material from another country or from an exercise.</b> A parade, an exercise or a show presented as real action.</li></ul>
<p><b>How a doubtful clip is checked:</b> search the frames with reverse search, look for watermarks or interface, listen to the sound (sometimes it is from another recording), look for the original source on the account that posted it first, and check whether that author has other videos of the same event.</p>
<p>Learn to be suspicious of what fits <i>too well</i> with a story you want to believe.</p>`,
 s:[['Reuters Fact Check: video game clip shared as real footage of Red Sea attacks','https://www.reuters.com/fact-check/video-game-clip-shared-real-footage-red-sea-attacks-2024-02-14/'],['AFP Fact Check: video game clips during the Israel-Hamas war','https://factcheck.afp.com/doc.afp.com.33XX8DR'],['First Draft: manipulated and fabricated content','https://firstdraftnews.org/articles/fake-news-complicated/']]},

{t:'Reverse search for images and videos',min:3,h:`
${SVG_REV}
<p>Reverse search answers a key question: <b>did this image already exist before?</b> Instead of typing words, you upload the image and the search engine returns similar images.</p>
<p><b>Common search engines:</b> Google Lens, TinEye, Bing Visual Search and Yandex Images. Each indexes different things, so you try several. TinEye can sort by age, which helps find the oldest version.</p>
<p><b>With videos.</b> A search engine does not understand a video, but it does understand frames. You take screenshots of different moments (the start, a scene change, a detail) and search them one by one. A free extension called InVID-WeVerify extracts frames, searches several engines at once, enlarges images and shows metadata.</p>
<p><b>How to read the results:</b></p>
<ul><li>If a version <b>earlier</b> than the event appears, the content has been reused.</li>
<li>If only recent copies appear, you cannot rule out that it is new, but you cannot confirm it either.</li>
<li>If the same scene appears somewhere else, look at which is the earliest source and the context it was given.</li>
<li>Try crops: a part of the image (a building, a sign) can give more results than the whole photo.</li></ul>
<p><b>Limits.</b> Search engines do not index everything. Many social media videos cannot be found with reverse search. An empty result proves nothing.</p>
<p><b>Good practice.</b> Note which engines you used, which frames and what you found (chapter 17). Another person should be able to repeat it.</p>`,
 s:[['InVID-WeVerify (verification extension)','https://www.invid-project.eu/tools-and-services/invid-verification-plugin/'],['Google Lens','https://lens.google.com/'],['TinEye','https://tineye.com/'],['Bellingcat Toolkit: reverse image search','https://bellingcat.gitbook.io/toolkit']]},

{t:'Metadata: what it tells you and what it does not',min:2,h:`
${EXIF}
<p>Metadata is data that travels inside the file. In a photo it is called EXIF and can include the camera model, the date and time, the orientation and sometimes GPS coordinates. A video has similar data.</p>
<p><b>Why it is useful.</b> If an original file keeps a date, time and coordinates that match what the person says, it is a point in favour. It can also give away an editing program.</p>
<p><b>Why you need to be careful:</b></p>
<ul><li>Most social networks and messaging apps <b>strip</b> metadata when you upload a file. What you see in a download is usually empty.</li>
<li>It can be <b>changed or invented</b> with free tools.</li>
<li>The time can be wrong if the phone or camera clock was off.</li>
<li>A screenshot of a photo has the metadata of the screenshot, not of the photo.</li></ul>
<p><b>Practical conclusion.</b> If you have the original file and the metadata exists, note it down as one more clue. If there is no metadata, conclude nothing. A reliable date or place is backed by other independent evidence: shadows, satellite images, weather, other sources.</p>
<p><b>Privacy.</b> If you are the one posting photos, keep in mind that your own files may carry your location. Most platforms remove it, but not all.</p>`,
 s:[['ExifTool (metadata reader)','https://www.exiftool.org/'],['Verification Handbook: metadata','https://verificationhandbook.com/'],['InVID-WeVerify','https://www.invid-project.eu/tools-and-services/invid-verification-plugin/']]},

{t:'Geolocation I: reading an image',min:4,h:`
${SVG_FUNNEL}
<p>Geolocating means finding out <b>where</b> a photo or video was made. It works like a funnel: from the most general to the most specific, ruling out areas with each clue.</p>
<ol><li><b>Continent and climate.</b> Vegetation (palms, pines, desert), snow, ground colour, light and terrain.</li>
<li><b>Country.</b> Language and alphabet on signs, <b>the side of the road cars drive on</b>, type of plates, road signs, road markings, power poles.</li>
<li><b>Region and city.</b> Architecture, shop signs, type of buses, trams, taxis, street furniture.</li>
<li><b>Street and district.</b> Shape of the street, junctions, bends, trees, distinctive buildings, towers or chimneys visible in the background.</li>
<li><b>Exact point.</b> It is compared with a map or satellite image until the same framing is found.</li></ol>
${fig('map1','A street image: snow, multi-storey residential buildings, overhead cables and cars parked in a row. Each detail rules out places, although none is enough on its own.')}
<p><b>Open tools:</b> OpenStreetMap, Google Earth and Google Maps (satellite and street), Mapillary (collaborative street photos), open satellite imagery and public webcams.</p>
<p><b>Tips:</b></p>
<ul><li>Start with what is most characteristic and rare. One distinctive building is worth more than a thousand trees.</li>
<li>Look for <b>two or more</b> elements that fit at once. One alone can be a coincidence.</li>
<li>Check the <b>point of view</b>: where it was taken from and where the camera points.</li>
<li>Keep in mind that the map may be newer or older than the photo: buildings get demolished or built.</li></ul>
<p>Detective OSINT trains exactly this: the clues in the game (hemisphere, continent, country) are the first steps of the funnel.</p>`,
 s:[['Bellingcat Toolkit: geolocation','https://bellingcat.gitbook.io/toolkit'],['OpenStreetMap','https://www.openstreetmap.org/'],['Mapillary','https://www.mapillary.com/'],['Verification Handbook','https://verificationhandbook.com/']]},

{t:'Geolocation II: a case step by step',min:4,h:`
<p>A real, public case, explained in our own words: in July 2014, shortly after Malaysia Airlines flight MH17 was shot down in eastern Ukraine, a video was spread that claimed to show a Buk missile launcher driving through the city of Snizhne. Bellingcat published how it checked whether that video was really from that city.</p>
<ol><li><b>Save first.</b> The original video was deleted from YouTube soon after. Lesson: download and archive what interests you as soon as you see it.</li>
<li><b>Look for a rare feature.</b> The street was a two-way road with trees in the middle. That is not common, so it greatly reduces the number of possible streets.</li>
<li><b>Compare with satellite images.</b> Several people pointed to an area south of the centre with that same layout and a gentle bend that could be seen in the video.</li>
<li><b>Work out where the camera was.</b> It was higher than the buildings to the south, so it had to be a tall building or a hill. With Google Earth street view, apartment blocks were found to the north.</li>
<li><b>Look for supporting elements.</b> From that point other things had to be visible: three trees by the bend, two junctions on the road, a tree between them and the red roof of a house. They appeared both in the video and on the map.</li>
<li><b>Conclude with nuance.</b> The text says it "seems likely" that it is that place, not that it is certain. And it compares this with other information about the area of the event.</li></ol>
<p><b>What this case teaches:</b> you do not need a single decisive fact, but several independent matches; the process is explained so anyone can check it; and the confidence level is stated clearly. The full investigation into the shoot-down was carried out later by an official international team (JIT).</p>
<p class="osn">Here we only explain the method of verifying a public video. The facts and responsibilities have been established by the investigators and competent courts.</p>`,
 s:[['Bellingcat: "Geolocating the Missile Launcher Linked to the Downing of MH17" (2014)','https://www.bellingcat.com/resources/case-studies/2014/07/17/geolocating-the-missile-launcher-linked-to-the-downing-of-mh17/'],['Joint Investigation Team (JIT)','https://www.jit.nl/']]},

{t:'Chronolocation: shadows, sun and weather',min:4,h:`
${SVG_SUN}
<p>Chronolocating means finding out <b>when</b> an image was made. It relies on things that change with time.</p>
<p><b>Sun and shadows.</b> The length and direction of a shadow depend on the height of the sun, which depends on place, date and time. If you know the height of an object (H) and the length of its shadow (L), the sun height is α = arctan(H / L). With a place and a date, a solar calculator tells you at what times the sun is at that height and from which direction.</p>
<ul><li>Outside the tropics, at solar noon the sun is in the <b>south</b> in the northern hemisphere and in the <b>north</b> in the southern hemisphere.</li>
<li>Long shadows mean a low sun (morning, evening, or winter far from the equator).</li>
<li>Within one scene, shadows must agree with each other.</li></ul>
<p><b>Other date and time clues:</b> the weather (public historical records exist), vegetation (leaves, flowers, snow), visible events (roadworks, posters, shop windows), people's clothing, the time on visible clocks, old versions of satellite images and maps, and archived captures of web pages.</p>
<p><b>Careful.</b> Shadows give a range, not an exact time, and the photo's perspective can fool you. Combine several clues before concluding.</p>
<p>Try the <a href="#/osint/herramientas">M.A.T solar calculator</a> to see how the shadow changes with place and day.</p>`,
 s:[['SunCalc.org (sun position and shadows)','https://www.suncalc.org/'],['Bellingcat Toolkit: chronolocation','https://bellingcat.gitbook.io/toolkit'],['Wikipedia: Ephemeris','https://en.wikipedia.org/wiki/Ephemeris']]},

{t:'Checking the source: accounts, networks and bots',min:3,h:`
<p>Verifying an image is of little use if you do not know who posted it. First, look for the <b>first author</b> or the witness who was there.</p>
<p><b>What to look at in an account:</b></p>
<ul><li><b>Age and history.</b> An account created two days ago that posts "exclusives" is a warning sign, as is an account that suddenly changed topic.</li>
<li><b>Consistency.</b> Do their earlier photos fit the place where they say they are? Do they speak the language of the area?</li>
<li><b>Profile photos.</b> They can be checked with reverse search; sometimes they belong to someone else or are generated.</li>
<li><b>Followers and replies.</b> Many new accounts repeating exactly the same text can be a coordinated campaign.</li>
<li><b>Other platforms.</b> Does the same person exist elsewhere with consistent details?</li></ul>
<p><b>Outlets and websites.</b> Check the domain (is it the real outlet or a similar name?), when it was created and who runs it; archived captures show how it used to look (Wayback Machine). What an outlet says about itself is not enough: compare it with third parties.</p>
<p><b>Attribution of what you see.</b> When an outlet cites "sources", ask yourself whether there is an identifiable witness, a document or just a rumour. And always prefer the original content over its summary.</p>
<p><b>Watch out for bias.</b> Do not trust an account just because it matches what you think, and do not dismiss it because you dislike it. It is judged by what can be checked.</p>
<p class="osn">Verifying an account is not investigating a private person. If the source is an anonymous citizen who is not seeking attention, protect their identity.</p>`,
 s:[['Wayback Machine (web archive)','https://web.archive.org/'],['Verification Handbook: verifying sources','https://verificationhandbook.com/'],['Maldita.es','https://maldita.es/']]},

{t:'Satellite images and open data',min:4,h:`
<p>Satellite images let you see what a place looked like on a specific date, without being there. There are free, public sources, such as those of the European Union (Copernicus programme) and NASA.</p>
${fig('evergiven','Image from the Sentinel-2 satellite of 24 March 2021 with the ship "Ever Given" stuck across the Suez Canal. A well-known event visible from space.')}
<p><b>What they are for.</b></p>
<ul><li>Checking the <b>before and after</b> of an event (a flooded area, a fire, a full or empty port, construction).</li>
<li>Confirming that a <b>place exists</b> and has the shape a video says.</li>
<li>Seeing changes in public infrastructure over time.</li></ul>
<p><b>Limits you should know.</b></p>
<ul><li><b>Resolution.</b> Free Sentinel-2 images have about 10 metres per pixel: you can see roads, ports, fields and large buildings, but not vehicles or people. Higher-detail images are usually commercial.</li>
<li><b>Clouds.</b> Optical images cannot see through them.</li>
<li><b>Frequency.</b> Each place is photographed again every few days, not every hour.</li>
<li><b>Date.</b> Many maps mix images from different years. Always check the date of the image.</li></ul>
${fig('kerch','Sentinel-2 image of the Kerch Strait, 5 March 2018 (10 m per pixel): the coast, a port and farmland can be made out, but not vehicles.')}
<p><b>Fire data.</b> NASA publishes openly the hot spots detected by satellite (the FIRMS system). They help check whether a large fire happened in a specific area and date, with the caution that they do not tell the cause.</p>
<p>This information is widely used in journalism and civil organisations to check events. It is presented here as a method, not as surveillance of people.</p>`,
 s:[['Copernicus Browser / EO Browser (Sentinel Hub)','https://apps.sentinel-hub.com/eo-browser/'],['NASA FIRMS (fires)','https://firms.modaps.eosdis.nasa.gov/'],['Copernicus (Earth observation programme)','https://www.copernicus.eu/en']]},

{t:'Counting and documenting: the confirmed losses method',min:3,h:`
<p>Another classic OSINT task is documenting how much material there is or has been lost without relying on official figures. The Oryx project, for example, publishes lists of equipment lost in the war in Ukraine by counting <b>only what is seen in photos or videos</b> and linking each piece of proof.</p>
<p><b>How the method works:</b></p>
<ol><li>Each item on the list is an <b>individual case</b>, with a date, a place and a linked visual proof.</li>
<li>Each image is <b>verified</b> (date, place, not a duplicate of another) before being counted.</li>
<li>What was <b>destroyed</b>, <b>damaged</b>, <b>abandoned</b> or <b>captured</b> is kept apart.</li>
<li>The same equipment seen from two angles is <b>not counted twice</b>.</li>
<li>It explains what is <b>not</b> counted: whatever nobody has photographed.</li></ol>
<p><b>Why it matters to understand this.</b> A figure like this is a <b>documented minimum</b>, not the real total. It is useful for checking claims, but it cannot say "only this much was lost". The authors themselves warn about it.</p>
<p><b>Identifying models.</b> To know what equipment it is, you use public data sheets, reference photos and details (hull shape, number of wheels, turret type, markings). In M.A.T the weapon data sheets serve this: you can compare without needing an expert.</p>
<p><b>Careful with sensitive content.</b> This work is done on material (vehicles, equipment) and does not need to show images of injured people. If an image is graphic, do not share it or use it as an illustration (chapter 18).</p>`,
 s:[['Oryx: documented losses (methodology on the site itself)','https://oryxspioenkop.com/'],['Bellingcat Toolkit','https://bellingcat.gitbook.io/toolkit']]},

{t:'Saving evidence and logging your work',min:3,h:`
${LOG}
<p>In OSINT, what you do not save can disappear. Posts get edited or deleted, accounts close and links die.</p>
<p><b>What to do as soon as you find something relevant:</b></p>
<ol><li><b>Capture the whole page</b> with the date and time visible, including the URL and the account name.</li>
<li><b>Archive the link</b> in a web archive service such as the Wayback Machine, which keeps a dated copy.</li>
<li><b>Download the original file</b> (photo or video) whenever it is legal and the platform allows it, and keep it without renaming or editing. Always work on a copy.</li>
<li><b>Note down</b> on a sheet: what it is, where you found it, when you saved it, what it claims, what you checked and the result.</li></ol>
<p><b>Why it is done this way.</b> It lets you repeat the work, show when something existed and protect the investigation if the original disappears. It also lets you correct mistakes: if you later find something new, you have the trail of what you knew at each moment.</p>
<p><b>Good practices:</b></p>
<ul><li>Use clear file names with the date (for example YYYY-MM-DD_source_description).</li>
<li>Do not mix originals with your notes or crops.</li>
<li>Write what you <b>do not</b> know, not just what you know.</li>
<li>If you share your work, link the sources so others can check.</li></ul>
<p>A good log shows when another person reads it and reaches the same conclusions without asking you anything.</p>`,
 s:[['Wayback Machine','https://web.archive.org/'],['Verification Handbook','https://verificationhandbook.com/'],['Bellingcat Toolkit','https://bellingcat.gitbook.io/toolkit']]},

{t:'Ethics, safety and sensitive content',min:4,h:`
<p>Investigating with open sources gives power, and responsibilities come with it. These are the limits we use at M.A.T and that professional guides recommend.</p>
<ul><li><b>Do no harm.</b> Before publishing, think whether your analysis could put someone in danger: a witness, a minor, a civilian or a person photographed by accident. If there is a real risk, do not publish it or blur it.</li>
<li><b>Analyse places and events, not private people.</b> Identifying and locating an ordinary citizen from a photo is harassment, not investigation (doxxing).</li>
<li><b>Graphic content.</b> Do not look for it out of morbid curiosity or share it. To verify, non-explicit frames, the sound or the surroundings are almost always enough. If you need to see it to work, do it carefully and with breaks. Repeated exposure affects mental health, even in professionals.</li>
<li><b>Honesty.</b> Do not overstate conclusions. "Probable" is not "confirmed" and "I could not verify it" is a valid answer.</li>
<li><b>Respect each platform's rules and the law.</b> Do not get into other people's accounts or use leaked data.</li>
<li><b>Your own safety.</b> Do not use your personal account to investigate what may be dangerous, do not click suspicious links and do not download files of unknown origin.</li></ul>
<p><b>Before sharing something, ask yourself:</b></p>
<ol><li>Have I checked it, or does it just "ring a bell"?</li><li>Who could be harmed if I am wrong?</li><li>Could I explain how I know it?</li></ol>
<p><b>Correcting is also a method.</b> If you shared something and it turns out to be false, correct it in the same place and with the same visibility. That is what sets serious work apart.</p>
<p class="osn">On this site we do not show violent images, images of injured people or explosions. The Detective OSINT exercises use places and landscapes with freely licensed photos.</p>`,
 s:[['Verification Handbook (ethics and verification)','https://verificationhandbook.com/'],['First Draft: guides for journalists','https://firstdraftnews.org/'],['Bellingcat Toolkit','https://bellingcat.gitbook.io/toolkit']]},

{t:'How to communicate: confidence levels',min:3,h:`
<p>The final part of an analysis is saying what you know with the <b>right amount of clarity</b>. A common mistake is to speak with more certainty than you have. Another is to hide behind doubt and conclude nothing.</p>
<p>A simple four-level scheme, similar to that of many verification teams:</p>
<ul><li><b>Confirmed.</b> Several independent pieces of proof agree and nothing contradicts them. You can explain each step.</li>
<li><b>Probable.</b> The evidence points to a conclusion, but a piece is missing or there is a small doubt.</li>
<li><b>Possible.</b> It is compatible with what is seen, but there are other reasonable explanations.</li>
<li><b>Unverified.</b> There is not enough evidence to say anything. It is a valid answer.</li></ul>
<p><b>How to write it up:</b></p>
<ul><li>Start with the conclusion and its confidence level.</li>
<li>Then the evidence in order of strength.</li>
<li>Then what could <b>not</b> be checked and what could change your mind.</li>
<li>Use precise verbs: "matches", "is compatible with", "no earlier version was found".</li>
<li>Do not use adjectives you cannot prove.</li></ul>
<p><b>In Detective OSINT</b> it is the same: before confirming your answer you choose your confidence level. If you say "Confirmed" and you get it right within a small margin, you earn a bonus. If you say "Confirmed" and you miss, you lose points. This trains what really matters in this work: <b>knowing how much you know</b>.</p>
<p>A good analyst is not the one who is always right, but the one who says exactly how sure they are.</p>`,
 s:[['Verification Handbook','https://verificationhandbook.com/'],['Bellingcat Toolkit','https://bellingcat.gitbook.io/toolkit']]},

{t:'Tracking ships and aircraft with public data',min:3,h:`
<p>Many ships and aircraft broadcast their position through open systems: <b>AIS</b> on vessels and <b>ADS-B</b> on aircraft. Receivers run by hobbyists and companies collect those signals and show them on public maps, with route history.</p>
<p><b>What it is for in verification.</b></p>
<ul><li>Checking whether a ship was in a port or area on a given date.</li>
<li>Following the route of a civilian flight or vessel and comparing it with what a news story says.</li>
<li>Identifying a ship by its name, its IMO number or by hull shape and comparing with reference photos.</li></ul>
<p><b>Important limits.</b></p>
<ul><li>Signals can be <b>switched off or faked</b>. A ship with no signal proves nothing, and a false position exists.</li>
<li>Military aircraft and many warships do not appear, or only partly.</li>
<li>Coverage depends on where receivers are. Free data is usually delayed and has less history than paid data.</li>
<li>The data is a clue and is cross-checked with images, satellite and other sources.</li></ul>
<p class="osn">Here we talk about civilian traffic and method. It is not about following specific people or locating active military units, their routes, schedules or weak points. At M.A.T we only practise with historic, museum or civilian cases.</p>`,
 s:[['ADS-B Exchange (flight data)','https://globe.adsbexchange.com/'],['VesselFinder (AIS data)','https://www.vesselfinder.com/'],['Flightradar24','https://www.flightradar24.com/'],['MarineTraffic','https://www.marinetraffic.com/'],['Bellingcat Toolkit','https://bellingcat.gitbook.io/toolkit']]},

{t:'Websites, domains and companies: investigating a page',min:3,h:`
<p>When a story or an account links to a website, the website itself is evidence.</p>
<ul><li><b>Domain.</b> Public domain records (RDAP/WHOIS lookups) usually show the creation date and the registrar. A "news outlet" created a week ago is a warning sign. Much personal data is hidden for privacy, and that is normal.</li>
<li><b>Look-alike names.</b> Watch for swapped letters or different endings (.co instead of .com) that imitate a real outlet.</li>
<li><b>Archive.</b> The Wayback Machine lets you see old versions, check whether the text was changed or whether the site existed on the date it claims.</li>
<li><b>Copied content.</b> Search phrases from the text in quotation marks to see if it was copied from another site.</li>
<li><b>Companies and organisations.</b> Official registers and open-data portals let you check whether an entity exists, since when and who runs it.</li></ul>
<p><b>Careful.</b> A fact appearing on a website does not make it true. Always check with a second independent source.</p>`,
 s:[['ICANN Lookup (domain registration)','https://lookup.icann.org/'],['Wayback Machine','https://web.archive.org/'],['Wikidata','https://www.wikidata.org/'],['Bellingcat Toolkit','https://bellingcat.gitbook.io/toolkit']]},

{t:'Triangulation: cross-checking independent sources',min:3,h:`
<p>Triangulating means not trusting a single piece. A solid conclusion rests on <b>several pieces of evidence that do not depend on each other</b>.</p>
<ul><li><b>Truly independent.</b> Ten accounts repeating the same video are one source. A photo, a satellite map and an official record are three.</li>
<li><b>Different types.</b> Combine image, map, weather data, public records and testimony.</li>
<li><b>Look for what contradicts.</b> If something does not fit, that is the most important thing.</li>
<li><b>Keep bias in mind.</b> Sources have interests. Compare those that disagree.</li>
<li><b>Review by another person.</b> A colleague who repeats your path without knowing your conclusion catches errors you cannot see.</li></ul>
<p><b>Example.</b> A photo claims to be of a port on a Tuesday. The shadows fit the morning, a vessel identified by name is listed in the port that day according to AIS data, and a satellite image from the same day shows the quay occupied. Each clue is weak alone. Together they give a "probable" or "confirmed" that can be explained.</p>
<p><b>Legal and usage limits.</b> Respect privacy laws and each platform's terms, and do not use data obtained illegally (leaks). If a publication could put someone at risk, that person's safety weighs more than your finding (chapter 18).</p>`,
 s:[['Verification Handbook','https://verificationhandbook.com/'],['Bellingcat Toolkit','https://bellingcat.gitbook.io/toolkit'],['First Draft','https://firstdraftnews.org/']]},

{t:'Social media: searching with method',min:3,h:`
<p>Social networks are the main source of witness images, but each platform has its own tricks.</p>
<ul><li><b>Advanced search.</b> Almost all let you filter by date, language or account. Narrow the search to the time window of the event.</li>
<li><b>First post.</b> Sort by age and try to find who uploaded it first, not who spread it most.</li>
<li><b>Tags and places.</b> Location tags are set by the user and can be false. Use them as a clue.</li>
<li><b>Video.</b> Watch the full video, not just the clip, the sound (accents, language, sirens) and the state of the interface or watermarks.</li>
<li><b>More material.</b> Look for other videos or photos of the same event from other angles on accounts near the place.</li>
<li><b>Save before it is deleted</b> (chapter 17).</li></ul>
<p>Platforms change their tools and rules often: always check how they work now.</p>
<p class="osn">We work with public posts about events, not with private profiles of people.</p>`,
 s:[['Bellingcat Toolkit: social media','https://bellingcat.gitbook.io/toolkit'],['Verification Handbook','https://verificationhandbook.com/'],['InVID-WeVerify','https://www.invid-project.eu/tools-and-services/invid-verification-plugin/']]},

{t:'Checklist, glossary and practice',min:3,h:`
<p><b>Quick checklist for doubtful content:</b></p>
<ol><li>Stop. Do not share yet.</li>
<li>Save the post and the file.</li>
<li>Look for the <b>first</b> appearance (reverse search).</li>
<li>Look at the <b>source</b>: witness, outlet, anonymous account?</li>
<li>Check the <b>place</b> with maps and satellite.</li>
<li>Check the <b>date</b> with shadows, weather and archives.</li>
<li>Look for <b>other images</b> of the same event.</li>
<li>Write down what was checked and what was not.</li>
<li>Set a <b>confidence level</b> and explain how you got there.</li></ol>
<p><b>Glossary:</b></p>
<ul><li><b>OSINT:</b> open-source intelligence.</li>
<li><b>Geolocate:</b> find the place of an image.</li>
<li><b>Chronolocate:</b> find the date and time of an image.</li>
<li><b>Provenance:</b> origin and path of a piece of content.</li>
<li><b>Reverse search:</b> searching with an image instead of text.</li>
<li><b>EXIF:</b> data embedded in a photo.</li>
<li><b>False context:</b> real content with a false explanation.</li>
<li><b>Deepfake:</b> image, audio or video generated or altered with AI.</li>
<li><b>Doxxing:</b> publishing someone's private data to expose them.</li>
<li><b>Sentinel-2:</b> European observation satellites with public images.</li></ul>
<p><b>To practise:</b></p>
<ul><li>Play the <a href="#/osint/detective">Detective OSINT daily challenge</a>: you locate a photo and write down your confidence level.</li>
<li>Try the <a href="#/osint/detective/pie">Is the caption true?</a> mode to train on false context.</li>
<li>Use the <a href="#/osint/herramientas">solar calculator</a> to practise chronolocation.</li></ul>
<p>If you have made it this far, you know the basic ideas that professional teams use. The rest is practice.</p>`,
 s:[['Bellingcat: Online Investigation Toolkit','https://bellingcat.gitbook.io/toolkit'],['Verification Handbook','https://verificationhandbook.com/'],['Maldita.es','https://maldita.es/'],['Newtral','https://newtral.es/']]}
];
