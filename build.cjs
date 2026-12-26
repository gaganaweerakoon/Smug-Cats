const fs=require('node:fs'),path=require('node:path')
const {createHash}=require('node:crypto')
const {transform}=require('lightningcss')
const {minify_sync}=require('terser')
const productionArt=require('./tools/production-art.cjs')
require('./src/cast.js')
process.chdir(__dirname)
const read=f=>fs.readFileSync(f,'utf8')
const scripts=['ratings','levels','hunt-ratings','hunts','keeps','sim','profile','cast','hero-art','demons','studio','signatures','arena','scenery','audio','play','coach','assist','hero-help','menu','modes','hud','showcase','mobile','runtime','loading']
const script=s=>'<script>'+s.replace(/<\/script/gi,'<\\/script')+'</script>'
// Preserve shared names, arithmetic and license notices in the engine and client.
const minify=source=>minify_sync(source,{
 compress:{passes:2,unsafe:false},mangle:{toplevel:false},format:{comments:/^!|@license|copyright|@preserve/i}
}).code
const engine=script(minify(read('node_modules/planck/dist/planck.min.js')))
// Compact existing solution inputs for the optional next-move preview.
const routes={...require('./docs/solutions.json'),...require('./docs/hunts.json')}
const guides=Object.fromEntries(Object.entries(routes).map(([id,r])=>[id,r.moves.map(m=>[m.hero,m.angle,m.power,m.taps||[]])]))
const client=script('const throwGuides='+JSON.stringify(guides)+';')+scripts.map(f=>script(minify(read('src/'+f+'.js')))).join('')
const uri=(bytes,type)=>'data:'+type+';base64,'+bytes.toString('base64')
fs.mkdirSync('assets/overrides',{recursive:true})
const overrides=Object.fromEntries(fs.readdirSync('assets/overrides').filter(n=>/^(hero|boss)\d+\.png$/.test(n))
 .map(n=>[n.slice(0,-4),uri(fs.readFileSync('assets/overrides/'+n),'image/png')]))
const sprites=foes.map(n=>n.toLowerCase()+'.png')
const skies=Array.from({length:13},(_,i)=>'bg'+(i+1)+'.webp')
const mime={'.avif':'image/avif','.webp':'image/webp','.png':'image/png','.jpg':'image/jpeg','.mp3':'audio/mpeg','.woff2':'font/woff2'}
const site='dist/site/'
const shipped=new Set()

function build(hosted,art){
 const out=hosted?site+'index.html':'dist/Smug-Cats.html'
 fs.mkdirSync(path.dirname(out),{recursive:true})
 const asset=n=>{
  const {name,bytes}=art.get(n)||{name:n,bytes:fs.readFileSync('assets/'+n)}
  if(!hosted)return uri(bytes,mime[path.extname(name)])
  const url='assets/'+name
  shipped.add(url)
  fs.mkdirSync(path.dirname(site+url),{recursive:true})
  fs.writeFileSync(site+url,bytes)
  return url
 }
 // Keep dormant media out of the executable script and JS string table.
 // Native HTML text is read only when a scene or the audio graph needs it.
 let media=''
 function lazy(n){
  const value=asset(n)
  if(hosted)return value
  media+='<script type="application/octet-stream" id="media-'+n+'">'+value+'</script>'
  return n
 }
 const pack={
  hosted,thumbs:asset('road.webp'),
  bg:skies.map(lazy),tracks:Array.from({length:4},(_,i)=>lazy('theme'+i+'.mp3'))
 }
 const files=Object.fromEntries(sprites.map(n=>[n,asset('sprites/'+n)]))
 const portraits=[...heroes.map(([name])=>name.toLowerCase()),'left','right'].map(n=>asset('heroes/'+n+'.avif'))
 const init=media+script('globalThis.heroFiles='+JSON.stringify(portraits)+';globalThis.demonFiles='+JSON.stringify(files)+';globalThis.pack='+JSON.stringify(pack)+';globalThis.replacements='+JSON.stringify(hosted?{}:overrides)+';')
 // Minify the shell before inserting any script, data URI or user override.
 const head=hosted?'<link rel="manifest" href="manifest.webmanifest"><link rel="apple-touch-icon" href="paw-192.png">'+
  [pack.bg[11],portraits[0],portraits[1],portraits[3]].map(url=>'<link rel="preload" as="image" href="'+url+'">').join(''):''
 const html=read('src/index.html').trim().replace(/>\s+</g,'><').replace('</head>',head+'</head>')
  .replace(/<style>([\s\S]*?)<\/style>/,(_,inline)=>{
   const css=inline.replace('/*CSS*/',()=>read('src/ui.css')+read('src/showcase.css')+read('src/loading.css')+read('src/assist.css')+read('src/hero-help.css'))
    .replace(/@(serif|sans|brush)@/g,(_,n)=>asset(n+'.woff2'))
   return '<style>'+transform({filename:'game.css',code:Buffer.from(css),minify:true}).code.toString()+'</style>'
  }).replace('<!--JS-->',()=>engine+init+client)
 fs.writeFileSync(out,html)
 console.log(out,Buffer.byteLength(html),'bytes')
}

async function main(){
 const art=await productionArt([...skies,'road.webp',...sprites.map(n=>'sprites/'+n)])
 await require('./tools/hero-art.cjs')(art)
 build(false,art)
 build(true,art)
 const mobile=['manifest.webmanifest','paw-192.png','paw-512.png']
 for(const f of mobile)fs.copyFileSync('mobile/'+f,site+f)
 const payload=['index.html',...mobile,...[...shipped].sort()]
 // Retire only the previous generated encodings. Reject arbitrary stray files.
 fs.rmSync(site+'assets/hero.jpg',{force:true})
 for(const [original,encoded] of art){
  if(original!==encoded.name)fs.rmSync(site+'assets/'+original,{force:true})
 }
 const unexpected=fs.readdirSync(site,{recursive:true}).map(f=>f.replaceAll('\\','/'))
  .filter(f=>fs.statSync(site+f).isFile()&&f!=='sw.js'&&!payload.includes(f))
 if(unexpected.length)throw Error('Unexpected production files. Use an empty output folder: '+unexpected)
 const worker=read('mobile/sw.js')
 const checksums=Object.fromEntries(payload.map(f=>[f,createHash('sha256').update(fs.readFileSync(site+f)).digest('hex')]))
 const manifest=JSON.stringify(checksums)
 const id=createHash('sha256').update(worker).update(manifest).digest('hex').slice(0,20)
 fs.writeFileSync(site+'sw.js',minify(worker.replace('BUILD_ID',JSON.stringify(id)).replace('BUILD_FILES',manifest)))
}
main().catch(e=>{console.error(e);process.exitCode=1})
