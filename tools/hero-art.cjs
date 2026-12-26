const fs=require('node:fs')
const {createHash}=require('node:crypto')
const sharp=require('sharp')
const crops=require('./hero-crops.cjs')
const cache='node_modules/.cache/smug-art'
const options={quality:80,effort:3,chromaSubsampling:'4:4:4'}

module.exports=async function heroArt(art){
 fs.mkdirSync(cache,{recursive:true})
 const queue=await crops()
 async function encode(){
  while(queue.length){
   const {name,data,width,height}=queue.shift()
   const raw={width,height,channels:4}
   const key=createHash('sha256').update(JSON.stringify([sharp.versions,options,raw])).update(data).digest('hex')
   const path=cache+'/'+key
   const file='heroes/'+name+'.avif'
   if(!fs.existsSync(path)){
    const bytes=await sharp(data,{raw}).avif(options).toBuffer()
    fs.writeFileSync(path,bytes)
   }
   const bytes=fs.readFileSync(path)
   const meta=await sharp(bytes).metadata()
   if(!meta.hasAlpha||meta.width!==width||meta.height!==height)throw Error('Invalid portrait: '+name)
   art.set(file,{name:file,bytes})
  }
 }
 await Promise.all([encode(),encode()])
}
