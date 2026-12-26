const fs=require('node:fs');let html=fs.readFileSync('tools/gallery.html','utf8');
for(let key of ['brush','sans','serif','hero','demon','cast','heads']){
let js=['cast','heads'].includes(key),img=['hero','demon'].includes(key);let content=js?fs.readFileSync('src/'+key+'.js','utf8'):'data:'+(img?'image/jpeg':'font/woff2')+';base64,'+fs.readFileSync('assets/'+key+(img?'.jpg':'.woff2')).toString('base64');
html=html.replace('@'+key+'@',()=>content)}
require('../src/cast.js')
const heroFiles=[...heroes.map(([name])=>name.toLowerCase()),'left','right'].map(name=>
 'data:image/avif;base64,'+fs.readFileSync('dist/site/assets/heroes/'+name+'.avif').toString('base64'))
html=html.replace('@portraits@',()=>'globalThis.heroFiles='+JSON.stringify(heroFiles)+';'+fs.readFileSync('src/hero-art.js','utf8'))
html=html.replace('@demons@',()=>"globalThis.demonFiles="+JSON.stringify(require("./sprites.cjs")())+";"+fs.readFileSync("src/demons.js","utf8"))
fs.writeFileSync((process.argv[2]||'.')+'/Smug-Cats-Portraits.html',html);
