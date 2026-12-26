// Regenerate the lightweight menu texture from the existing scenery and faces.
// Only scaling and cropping take place. No full-size art is needed on the road.
const {chromium}=require('playwright')
const fs=require('node:fs')
const sprites=Object.values(require('./sprites.cjs')())
;(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--no-sandbox']})
 try{
  const page=await browser.newPage({offline:true})
  const scenes=Array.from({length:13},(_,i)=>'data:image/webp;base64,'+fs.readFileSync('assets/bg'+(i+1)+'.webp').toString('base64'))
  const base64=await page.evaluate(async({scenes,sprites})=>{
   const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d')
   canvas.width=8*144;canvas.height=2*144+2*72
   ctx.imageSmoothingQuality='high'
   for(const [i,url] of [...scenes,...sprites].entries()){
    const im=new Image();im.src=url;await im.decode()
    if(i<13){
     const h=im.height
     ctx.drawImage(im,(im.width-h)/2,0,h,h,i%8*144,Math.floor(i/8)*144,144,144)
    }else{
     const j=i-13,s=72/Math.max(im.width,im.height)
     ctx.drawImage(im,j%8*72+(72-im.width*s)/2,288+Math.floor(j/8)*72+(72-im.height*s)/2,im.width*s,im.height*s)
    }
   }
   return canvas.toDataURL('image/webp',.82).split(',')[1]
  },{scenes,sprites})
  fs.writeFileSync('assets/road.webp',Buffer.from(base64,'base64'))
 }finally{await browser.close()}
})()
