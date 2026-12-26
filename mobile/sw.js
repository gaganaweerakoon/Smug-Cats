// Installed only after an explicit "Keep offline". The generated list is
// confined to the public game payload. Never cache sign-in, requests with
// query strings, saves, or unrelated resources on the same origin.
const prefix='smug-moons-'+self.registration.scope+'-'
const version=prefix+BUILD_ID
const base=self.registration.scope
const files=new Set(BUILD_FILES.map(file=>new URL(file,base).href))
self.addEventListener('install',event=>event.waitUntil((async()=>{
 const cache=await caches.open(version)
 try{
  const todo=[...files]
  async function next(){
   while(todo.length){
    const url=todo.pop(),r=await fetch(url,{cache:'no-cache'})
    if(!r.ok||r.redirected||!url.endsWith('.html')&&r.headers.get('content-type')?.includes('text/html'))throw Error('Unavailable game file')
    await cache.put(url,r)
   }
  }
  const jobs=await Promise.allSettled([next(),next(),next()])
  if(jobs.some(j=>j.status==='rejected'))throw Error('Incomplete download')
 }catch(err){await caches.delete(version);throw err}
})()))
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 for(const key of await caches.keys())if(key.startsWith(prefix)&&key!==version)await caches.delete(key)
 await self.clients.claim()
})()))
self.addEventListener('fetch',event=>{
 const req=event.request
 const url=req.url===base?new URL('index.html',base).href:req.url
 if(req.method!=='GET'||!files.has(url)||req.headers.has('range'))return
 event.respondWith(caches.open(version).then(async cache=>(await cache.match(url))||fetch(req)))
})
