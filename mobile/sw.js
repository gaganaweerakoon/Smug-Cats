// Installed only after an explicit "Keep offline". The generated list is
// confined to the public game payload. Never cache sign-in, requests with
// query strings, saves, or unrelated resources on the same origin.
const prefix='smug-moons-'+self.registration.scope+'-'
const version=prefix+BUILD_ID
const base=self.registration.scope
const files=new Map(Object.entries(BUILD_FILES).map(([file,hash])=>[new URL(file,base).href,hash]))
// An update can reuse unchanged media even when the HTTP cache was evicted.
// Verify the actual response bytes before copying from our previous version.
async function reuse(previous,url){
 if(!previous||!url.startsWith(new URL('assets/',base).href))return
 const saved=await previous.match(url)
 if(!saved||!saved.ok||saved.redirected)return
 const digest=await crypto.subtle.digest('SHA-256',await saved.clone().arrayBuffer())
 const hash=Array.from(new Uint8Array(digest),v=>v.toString(16).padStart(2,'0')).join('')
 if(hash===files.get(url))return saved
}
self.addEventListener('install',event=>event.waitUntil((async()=>{
 const cache=await caches.open(version)
 try{
  const old=(await caches.keys()).find(k=>k.startsWith(prefix)&&k!==version)
  const previous=old&&await caches.open(old)
  const todo=[...files.keys()]
  async function next(){
   while(todo.length){
    const url=todo.pop(),r=await reuse(previous,url).catch(()=>null)||await fetch(url,{cache:'no-cache'})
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
