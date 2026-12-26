const fs=require('node:fs'),path=require('node:path')
process.chdir(__dirname)
const read=f=>fs.readFileSync(f,'utf8')
const scripts=['ratings','levels','hunt-ratings','hunts','keeps','sim','profile','cast','heads','demons','studio','signatures','arena','scenery','audio','play','coach','menu','modes','hud','showcase','mobile','runtime']
const script=s=>'<script>'+s.replace(/<\/script/gi,'<\\/script')+'</script>\n'
// The published Planck UMD retains long local names. Minify without
// property renaming, unsafe arithmetic rewrites, or removing license notices.
const {minify_sync}=require('terser')
const compact=source=>script(minify_sync(source,{
 compress:{passes:2,unsafe:false},mangle:{toplevel:false},format:{comments:/^!|@license|copyright|@preserve/i}
}).code)
const engine=compact(read('node_modules/planck/dist/planck.min.js'))
const client=scripts.map(f=>compact(read('src/'+f+'.js'))).join('')
const uri=(n,type)=>'data:'+type+';base64,'+fs.readFileSync('assets/'+n).toString('base64')
fs.mkdirSync('assets/overrides',{recursive:true})
const overrides=Object.fromEntries(fs.readdirSync('assets/overrides').filter(n=>/^(hero|boss)\d+\.png$/.test(n)).map(n=>[n.slice(0,-4),uri('overrides/'+n,'image/png')]))
const sprites=require('./tools/sprites.cjs')()

// Keep the portable build self-contained. Sites can cache the original files
// separately and fetch only the score, paintings and actors needed for play.
const shipped=new Set()
function build(hosted){
 const out=hosted?'dist/site/index.html':'dist/Smug-Cats.html'
 fs.mkdirSync(path.dirname(out),{recursive:true})
 const asset=(n,type)=>{
  if(!hosted)return uri(n,type)
  const url='assets/'+n
  shipped.add(url)
  fs.mkdirSync(path.dirname('dist/site/'+url),{recursive:true})
  fs.copyFileSync(url,'dist/site/'+url)
  return url
 }
 const pack={
  hosted,thumbs:asset('road.webp','image/webp'),hero:asset('hero.jpg','image/jpeg'),
  bg:Array.from({length:13},(_,i)=>asset('bg'+(i+1)+'.webp','image/webp')),
  tracks:Array.from({length:4},(_,i)=>asset('theme'+i+'.mp3','audio/mpeg'))
 }
 const files=hosted?Object.fromEntries(Object.keys(sprites).map(n=>[n,asset('sprites/'+n,'image/png')])):sprites
 const init=script('globalThis.demonFiles='+JSON.stringify(files)+';globalThis.pack='+JSON.stringify(pack)+';globalThis.replacements='+JSON.stringify(hosted?{}:overrides)+';globalThis.art={hero:new Image()}; art.hero.src=pack.hero;')
 const css=(read('src/ui.css')+read('src/showcase.css')).replace(/@(serif|sans|brush)@/g,(_,n)=>asset(n+'.woff2','font/woff2'))
 const head=hosted?'<link rel="manifest" href="manifest.webmanifest"><link rel="apple-touch-icon" href="paw-192.png">':''
 const html=read('src/index.html').replace('</head>',head+'</head>').replace('/*CSS*/',()=>css).replace('<!--JS-->',()=>engine+init+client)
 fs.writeFileSync(out,html)
 console.log(out,Math.round(Buffer.byteLength(html)/1024),'KiB')
}
build(false)
build(true)
const site='dist/site/'
const mobile=['manifest.webmanifest','paw-192.png','paw-512.png']
for(const f of mobile)fs.copyFileSync('mobile/'+f,site+f)
const payload=['index.html',...mobile,...[...shipped].sort()]
const unexpected=fs.readdirSync(site,{recursive:true}).map(f=>f.replaceAll('\\','/'))
 .filter(f=>fs.statSync(site+f).isFile()&&f!=='sw.js'&&!payload.includes(f))
if(unexpected.length)throw Error('Unexpected production files. Use an empty output folder: '+unexpected)
const hash=require('node:crypto').createHash('sha256')
const worker=read('mobile/sw.js')
hash.update(worker)
for(const f of payload)hash.update(f).update(fs.readFileSync(site+f))
fs.writeFileSync(site+'sw.js',worker.replace('BUILD_ID',JSON.stringify(hash.digest('hex').slice(0,20))).replace('BUILD_FILES',JSON.stringify(payload)))
