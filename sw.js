const home=self.registration.scope;
const key='winter-shell-v1-'+home+'';
self.addEventListener('install',e=>e.waitUntil((async()=>{
 const response=await fetch(home,{cache:'reload'});
 if(!response.ok||!(await response.clone().text()).includes('id="lightTree"'))throw Error('Invalid page');
 await (await caches.open(key)).put(home,response);
 await self.skipWaiting();
})()));
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{
 const url=new URL(e.request.url);
 if(e.request.mode!=='navigate'||url.origin!==location.origin||!['/','/index.html','/merry-christmas.html'].map(p=>new URL(p.slice(1),home).pathname).includes(url.pathname))return;
 const network=fetch(e.request).then(async r=>{
 if(!r.ok||!(await r.clone().text()).includes('id="lightTree"'))throw Error('unavailable');
 await (await caches.open(key)).put(home,r.clone()).catch(()=>{});
 return r;
 });
 e.waitUntil(network.then(()=>{},()=>{}));
 e.respondWith((async()=>{
 const cached=await caches.match(home);
 if(!cached)return network;
 return Promise.race([network.catch(()=>cached),new Promise(resolve=>setTimeout(()=>resolve(cached),2300))]);
 })());
});
