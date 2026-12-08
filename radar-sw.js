// M.A.T · service worker: hace la web instalable (PWA) y muestra el aviso de avistamiento del Radar.
// No guarda datos en caché (la web ya versiona con ?v=): solo reenvía a la red y, si no hay conexión, muestra una página corta.
self.addEventListener('install',function(){ self.skipWaiting(); });
self.addEventListener('activate',function(e){ e.waitUntil(self.clients.claim()); });
var OFF='<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>M.A.T</title><body style="margin:0;min-height:100vh;display:flex;align-items:center;justify-content:center;background:#0b0c0a;color:#e8e8e6;font-family:system-ui,sans-serif;text-align:center;padding:24px"><div><h1 style="letter-spacing:.08em">M.A.T</h1><p>Sin conexión · Offline</p><p style="color:#9a9a94">Vuelve a abrir la app cuando tengas internet.<br>Reopen the app when you are back online.</p></div>';
self.addEventListener('fetch',function(e){
  if(e.request.mode!=='navigate') return;
  e.respondWith(fetch(e.request).catch(function(){ return new Response(OFF,{status:503,headers:{'Content-Type':'text/html; charset=utf-8'}}); }));
});
self.addEventListener('notificationclick',function(e){ e.notification.close(); var h=e.notification.data&&e.notification.data.h;
  var url=new URL('./#/radar'+(h?'?h='+h:''),self.registration.scope).href;
  e.waitUntil(self.clients.matchAll({type:'window',includeUncontrolled:true}).then(function(cs){ for(var i=0;i<cs.length;i++){ if(cs[i].url.indexOf('#/radar')>=0&&'focus' in cs[i]) return cs[i].focus(); } return self.clients.openWindow?self.clients.openWindow(url):null; })); });
