const fs=require('fs'),path=require('path')
process.chdir(__dirname)
const read=f=>fs.readFileSync(f,'utf8'),uri=(n,type)=>'data:'+type+';base64,'+fs.readFileSync('assets/'+n).toString('base64')
let files=['ratings','levels','hunt-ratings','hunts','keeps','sim','profile','cast','heads','demons','studio','signatures','arena','scenery','audio','play','coach','menu','modes','hud','runtime']
const embedded={hero:uri('hero.jpg','image/jpeg'),demon:uri('demon.jpg','image/jpeg'),bg:Array.from({length:13},(_,i)=>uri('bg'+(i+1)+'.webp','image/webp')),tracks:fs.readdirSync('assets').filter(n=>/^theme\d.mp3$/.test(n)).sort().map(n=>uri(n,'audio/mpeg'))}
fs.mkdirSync('assets/overrides',{recursive:true})
const overrides=Object.fromEntries(fs.readdirSync('assets/overrides').filter(n=>/^(hero|boss)\d+\.png$/.test(n)).map(n=>[n.slice(0,-4),uri('overrides/'+n,'image/png')]))
const script=s=>'<script>'+s.replace(/<\/script/gi,'<\\/script')+'</script>\n'
let css=read('src/ui.css').replace(/@(serif|sans|brush)@/g,(_,n)=>uri(n+'.woff2','font/woff2'))
let html=read('src/index.html').replace('/*CSS*/',()=>css).replace('<!--JS-->',()=>script(read('node_modules/planck/dist/planck.min.js').replace(/\/\/# sourceMappingURL=.*/g,''))+
script('globalThis.demonFiles='+JSON.stringify(require('./tools/sprites.cjs')())+';globalThis.pack='+JSON.stringify(embedded)+';globalThis.replacements='+JSON.stringify(overrides)+';globalThis.art={hero:new Image(),demon:new Image()}; art.hero.src=pack.hero;art.demon.src=pack.demon;')+files.map(f=>script(read('src/'+f+'.js'))).join(''))
fs.mkdirSync('dist',{recursive:true})
fs.writeFileSync('dist/Smug-Cats.html',html)
console.log('Offline game',Math.round(html.length/1024),'KiB')
