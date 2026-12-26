const fs=require('node:fs'),path=require('node:path')
process.chdir(__dirname)
const read=f=>fs.readFileSync(f,'utf8')
const scripts=['ratings','levels','hunt-ratings','hunts','keeps','sim','profile','cast','heads','demons','studio','signatures','arena','scenery','audio','play','coach','menu','modes','hud','showcase','mobile','runtime']
const script=s=>'<script>'+s.replace(/<\/script/gi,'<\\/script')+'</script>\n'
const engine=script(read('node_modules/planck/dist/planck.min.js').replace(/\/\/# sourceMappingURL=.*/g,''))
// Keep shared top-level names for the editor, browser QA and classic scripts.
const {minify_sync}=require('terser')
const client=scripts.map(f=>script(minify_sync(read('src/'+f+'.js'),{
 compress:false,mangle:{toplevel:false},format:{comments:/^!/}
}).code)).join('')
const uri=(n,type)=>'data:'+type+';base64,'+fs.readFileSync('assets/'+n).toString('base64')
fs.mkdirSync('assets/overrides',{recursive:true})
const overrides=Object.fromEntries(fs.readdirSync('assets/overrides').filter(n=>/^(hero|boss)\d+\.png$/.test(n)).map(n=>[n.slice(0,-4),uri('overrides/'+n,'image/png')]))
const sprites=require('./tools/sprites.cjs')()

// Keep the portable build self-contained. Sites can cache the original files
// separately and fetch only the score, paintings and actors needed for play.
function build(hosted){
 const out=hosted?'dist/site/index.html':'dist/Smug-Cats.html'
 fs.mkdirSync(path.dirname(out),{recursive:true})
 const asset=(n,type)=>{
  if(!hosted)return uri(n,type)
  const url='assets/'+n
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
 const html=read('src/index.html').replace('/*CSS*/',()=>css).replace('<!--JS-->',()=>engine+init+client)
 fs.writeFileSync(out,html)
 console.log(out,Math.round(Buffer.byteLength(html)/1024),'KiB')
}
build(false)
build(true)
