// Yalnız bildirişlər üçün: heç nə keşləmir
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('push',e=>{let d={};try{d=e.data.json()}catch{}
 e.waitUntil(self.registration.showNotification(String(d.title||'Yaxın Söz'),{body:String(d.body||'Yeni çağırış var'),icon:'icon-192.png',badge:'icon-192.png',tag:'ys-invite',renotify:true,vibrate:[120,60,120]}))});
self.addEventListener('notificationclick',e=>{e.notification.close();
 e.waitUntil((async()=>{const list=await self.clients.matchAll({type:'window',includeUncontrolled:true});
  if(list[0]){await list[0].focus().catch(()=>{});list[0].postMessage({t:'invite'});return}
  await self.clients.openWindow('./?inv=1')})())});
