const CACHE = 'training-log-v33-cloud-configured';
const FILES = ['./index.html','./cloud-config.js'];
const OPTIONAL = ['./manifest.json','./icon-192.png','./icon-512.png'];
self.addEventListener('install', event => event.waitUntil((async()=>{
 const cache=await caches.open(CACHE);
 await cache.addAll(FILES.map(url=>new Request(url,{cache:'reload'})));
 await Promise.allSettled(OPTIONAL.map(url=>cache.add(new Request(url,{cache:'reload'}))));
 await self.skipWaiting();
})()));
self.addEventListener('activate', event => event.waitUntil((async()=>{
 for(const key of await caches.keys()) if(key.startsWith('training-log-')&&key!==CACHE) await caches.delete(key);
 await self.clients.claim();
})()));
self.addEventListener('fetch', event=>{
 const request=event.request;
 if(request.method!=='GET'||new URL(request.url).origin!==self.location.origin||!request.url.startsWith(self.registration.scope)) return;
 event.respondWith((async()=>{
 const cache=await caches.open(CACHE);
 try {
  const response=await fetch(request,{cache:'no-store'});
  if(response.ok){await cache.put(request.mode==='navigate'?'./index.html':request,response.clone());}
  return response;
 } catch(error){return (await cache.match(request))||(request.mode==='navigate'&&await cache.match('./index.html'))||Response.error();}
 })());
});
