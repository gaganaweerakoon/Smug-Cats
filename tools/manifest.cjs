// Run after npm ci. Uses ImageMagick 7 identify for size and alpha metadata.
const fs=require('node:fs'),{execFileSync}=require('node:child_process'),crypto=require('node:crypto')
require('../src/cast')
const digest=file=>crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex')
const owner='Creator-supplied art for private use',original='Original project artwork for private use'
const list=[]
for(const name of fs.readdirSync('assets',{recursive:true}).sort()){
 const file='assets/'+name
 if(!fs.statSync(file).isFile()||name.startsWith('overrides/'))continue
 let type=name.split('.').pop(),sprite=name.startsWith('sprites/'),sky=name.startsWith('bg'),photo=type==='jpg',music=type==='mp3'
 const [w,h,channels]=sprite||sky||photo?execFileSync('magick',['identify','-format','%w %h %[channels]',file],{encoding:'utf8'}).split(' '):[]
 const id=(sprite?'foe.':sky?'region.':photo?'face.':music?'music.':'font.')+name.split('/').pop().split('.')[0]
 const item={id,file,bytes:fs.statSync(file).size,sha256:digest(file),type,
  use:sprite?'Left-facing head':sky?'Scenery and route miniature':photo?'Photographic source':music?'Looping score':'Typography or license',
  source:sprite?'Owner replacement PNGs, see sprites.sha256':photo?'Read-only reference folder, see HEADS.md':sky?'GPT Images, checkpoint WebP':music?'Sound, checkpoint instrumental':'Fontsource, see companion license',
  rights:photo||sprite?owner:music||sky?original:'See assets/'+name.split(/[-.]/)[0]+'-LICENSE.txt',
  size:w?[+w,+h]:null,alpha:channels?channels.includes('a'):null,anchor:sprite?'center':photo?'See HEADS.md':sky?'chapter focal point':null,
  radius:sprite?'22 guard or 32 boss':photo?'22 for hero, legacy enemy portrait unused':null,
  frames:w?1:null,atlas:null,load:sky?'On demand':music?'Scene transition':'Startup',review:'Integrated from checkpoint',
  packing:'Offline data URI or bundled notice'}
 list.push(item)
}
for(const [i,[name,skill]] of heroes.entries())for(const [kind,file] of [['head','src/heads.js'],['signature','src/signatures.js']]){
 list.push({id:kind+'.'+name.toLowerCase(),file,sha256:digest(file),type:'Canvas 2D',use:kind==='head'?name:skill,source:'Hand-authored paths, cast index '+i,rights:kind==='head'?owner:original,anchor:'center',radius:kind==='head'?22:null,frames:'Time-addressable',alpha:true,atlas:null,load:'On demand',review:'See evidence/signatures.png',packing:'Inline script'})
}
for(const [file,use] of [['src/scenery.js','Weather and scenery'],['src/arena.js','Launcher, terrain, materials and combat effects'],['src/audio.js','Procedural effects'],['src/menu.js','Interactive route and story'],['src/ui.css','Game interface']]){
 list.push({id:'client.'+file.split('/')[1],file,use,sha256:digest(file),rights:original,type:'Code',packing:'Inline',review:'Browser QA'})
}
fs.writeFileSync('docs/ASSET_MANIFEST.json',JSON.stringify(list,null,2)+'\n')
