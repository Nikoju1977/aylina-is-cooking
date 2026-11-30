// Explicitly installed, immutable offline snapshot of public Aylina assets only.
importScripts('offline-version.js');
const PREFIX='aylina-is-cooking-static-v1-';
const {version,files}=self.AYLINA_OFFLINE;
const cacheName=PREFIX+version,scope=new URL(self.registration.scope);
const assets=new Map(files.map(([path,hash])=>[new URL(path,scope).href,hash]));
const index=new URL('index.html',scope).href;
async function gitBlobHash(response){
 const body=new Uint8Array(await response.arrayBuffer()),header=new TextEncoder().encode('blob '+body.byteLength+'\0');
 const bytes=new Uint8Array(header.length+body.length);bytes.set(header);bytes.set(body,header.length);
 const hash=await crypto.subtle.digest('SHA-1',bytes);
 return Array.from(new Uint8Array(hash),n=>n.toString(16).padStart(2,'0')).join('');
}
self.addEventListener('install',event=>event.waitUntil((async()=>{
 const cache=await caches.open(cacheName);
 try{for(const [url,hash] of assets){
  const res=await fetch(url,{cache:'reload',redirect:'error',credentials:'omit'});
  if(!res.ok||await gitBlobHash(res.clone())!==hash)throw Error('Incomplete or inconsistent snapshot');
  await cache.put(url,res);
 }}catch(e){await caches.delete(cacheName);throw e;}
})()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 for(const key of await caches.keys())if(key.startsWith(PREFIX)&&key!==cacheName)await caches.delete(key);
 await self.clients.claim();
})()));
self.addEventListener('fetch',event=>{
 const req=event.request,u=new URL(req.url);
 if(req.method!=='GET'||u.origin!==scope.origin)return;
 let key=u.href;
 if(req.mode==='navigate'&&(u.pathname===scope.pathname||u.pathname===new URL(index).pathname))key=index;
 else if(u.search||!assets.has(key))return;
 // Never cache product requests, external URLs, user input, or arbitrary navigation.
 event.respondWith((async()=>{const cache=await caches.open(cacheName);return await cache.match(key)||fetch(req);})());
});
self.addEventListener('message',event=>{
 const sender=event.source;
 if(!sender?.url||!sender.url.startsWith(scope.href))return;
 if(event.data==='aylina-offline-version')event.ports[0]?.postMessage({version,files:assets.size});
});
