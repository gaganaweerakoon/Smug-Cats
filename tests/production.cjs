// Check the actual shipped payload against the source art and audio.
const assert=require('node:assert/strict')
const fs=require('node:fs'),path=require('node:path'),sharp=require('sharp')
const {createHash}=require('node:crypto')
const root=process.argv[2]||'dist/site'
const read=file=>fs.readFileSync(path.join(root,file))
const files=fs.readdirSync(root,{recursive:true}).filter(f=>fs.statSync(path.join(root,f)).isFile())
const groups={},hashes=new Map()
for(const file of files){
 const data=read(file),hash=createHash('sha256').update(data).digest('hex')
 assert(!hashes.has(hash),'Duplicate files: '+file+' and '+hashes.get(hash))
 hashes.set(hash,file)
 const name=file.includes('heroes')?'heroes':file.includes('sprites')?'sprites':/assets[\\/]bg/.test(file)?'skies':path.extname(file)
 groups[name]=(groups[name]||0)+data.length
}
const source=f=>fs.readFileSync('assets/'+f)
const dimensions=({width,height})=>[width,height]
async function check(){
 require('../src/cast.js')
 assert.equal(heroes.length,13)
 assert.equal(foes.length,16)
 for(const name of foes){
  const stem='sprites/'+name.toLowerCase()
  const pixels=async data=>sharp(data).ensureAlpha().raw().toBuffer({resolveWithObject:true})
  const original=await pixels(source(stem+'.png'))
  const built=await pixels(read('assets/'+stem+(files.includes(path.join('assets',stem+'.webp'))?'.webp':'.png')))
  assert.deepEqual(dimensions(original.info),dimensions(built.info))
  assert(built.data.equals(original.data),name+' RGBA mismatch')
 }
 for(const name of ['serif.woff2','brush.woff2','sans.woff2',...Array.from({length:4},(_,i)=>'theme'+i+'.mp3')])
  assert(read('assets/'+name).equals(source(name)),name+' changed')
 const crops=await require('../tools/hero-crops.cjs')()
 assert.deepEqual(crops.map(c=>c.name),[...heroes.map(([name])=>name.toLowerCase()),'left','right'])
 const portraitQuality={}
 for(const {name,data,width,height} of crops){
  const {data:decoded,info}=await sharp(read('assets/heroes/'+name+'.avif')).raw().toBuffer({resolveWithObject:true})
  assert.deepEqual([info.width,info.height,info.channels],[width,height,4])
  // Compare visible color over black and white, covering transparency as well.
  let sum=0
  for(let p=0;p<data.length;p+=4){
   for(let j=0;j<3;j++){
    const error=(decoded[p+j]*decoded[p+3]-data[p+j]*data[p+3])/255
    sum+=error**2+(error+data[p+3]-decoded[p+3])**2
   }
  }
  const psnr=10*Math.log10(255**2*width*height*6/sum)
  assert(psnr>=33,name+' fell below 33 dB composited PSNR')
  portraitQuality[name]=psnr.toFixed(2)
 }
 const quality={}
 for(const name of ['road',...Array.from({length:13},(_,i)=>'bg'+(i+1))]){
  const raw=data=>sharp(data).removeAlpha().raw().toBuffer({resolveWithObject:true})
  const a=await raw(source(name+'.webp'))
  const b=await raw(read('assets/'+name+(files.includes(path.join('assets',name+'.avif'))?'.avif':'.webp')))
  assert.deepEqual(dimensions(a.info),dimensions(b.info))
  let sum=0
  for(let i=0;i<a.data.length;i++)sum+=(a.data[i]-b.data[i])**2
  const psnr=10*Math.log10(255**2*a.data.length/sum)
  quality[name]=psnr.toFixed(2)
  assert(psnr>=33,name+' fell below 33 dB RGB PSNR')
 }
 console.log(JSON.stringify({files:files.length,bytes:Object.values(groups).reduce((a,b)=>a+b,0),groups,portraitQuality,rgbPSNR:quality},null,2))
}
check().catch(e=>{console.error(e);process.exitCode=1})
