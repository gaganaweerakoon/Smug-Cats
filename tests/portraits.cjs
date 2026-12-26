// Run from source tree with Node.js and Playwright installed.
const {chromium}=require('playwright')
const fs=require('node:fs')
const {createHash}=require('node:crypto')
const assert=require('node:assert/strict')
process.chdir(__dirname+'/..')
const expected={hero:'f4d29de43ac3654baa5a570b53ebddce2cd97fc9f89e2da2e7da369f7ab18ad1',demon:'d06484951d40e92ef7f575c65be6f4ae4ddff96afd960b923e4a9e123aebf42b'}
const names={hero:'Tanjiro Nezuko Zenitsu Inosuke Giyu Shinobu Rengoku Tengen Mitsuri Muichiro Gyomei Sanemi Obanai'.split(' '),boss:'Kamanue Rui Mukago Wakuraba Rokuro Enmu Daki Gyokko Hantengu Akaza Doma Kokushibo Muzan Gyutaro Kaigaku Nakime'.split(' ')}
const out=(file,b64)=>fs.writeFileSync('docs/'+file+'.png',Buffer.from(b64.split(',')[1],'base64'))
;(async()=>{
const executablePath=process.env.CHROMIUM_PATH || (process.platform==='linux' ? await (await import('@sparticuz/chromium')).default.executablePath() : undefined)
const browser=await chromium.launch({executablePath,args:['--no-sandbox']})
try {
const p=await browser.newPage()
// Expose the uncostumed photograph only inside this headless test.
await p.addScriptTag({content:fs.readFileSync('src/heads.js','utf8').replace('globalThis.drawHead=', 'globalThis.basePortrait=photograph; globalThis.drawHead=')})
for(const k of Object.keys(expected)){
  const data=fs.readFileSync('assets/'+k+'.jpg')
  assert.equal(createHash('sha256').update(data).digest('hex'),expected[k])
  const png=await p.evaluate(async([k,data])=>{
    globalThis.art??={}
    const img=art[k]=new Image()
    img.src='data:image/jpeg;base64,'+data
    await img.decode()
    const canvas=document.createElement('canvas')
    canvas.width=img.width;canvas.height=img.height
    const c=canvas.getContext('2d',{willReadFrequently:true})
    cutFaceMaster(c,k)
    const master=c.getImageData(0,0,img.width,img.height).data
    c.clearRect(0,0,img.width,img.height)
    c.drawImage(img,0,0)
    const pixels=c.getImageData(0,0,img.width,img.height).data
    let n=0
    for(let j=0;j<pixels.length;j+=4)if(master[j+3]===255){
      n++
      for(let m=j;m<j+3;m++)if(master[m]!==pixels[m])throw Error('Pixel mismatch at '+m)
    }
    if(n<img.width*img.height*.45)throw Error('Insufficient coverage')
    c.clearRect(0,0,img.width,img.height)
    cutFaceMaster(c,k)
    return canvas.toDataURL()
  },[k,data.toString('base64')])
  out(k+'_face_master',png)
}
const eyeChecks=await p.evaluate(()=>{
  let count=0
  for(let k of ['hero','demon']) {
    const canvas=document.createElement('canvas')
    canvas.width=800;canvas.height=800
    const c=canvas.getContext('2d',{willReadFrequently:true})
    c.save();c.translate(400,400);c.scale(2.8,2.8);c.lineJoin=c.lineCap='round';basePortrait(c,k);c.restore()
    const ref=c.getImageData(0,0,800,800).data
    // Rotated ellipses cover the interest regions of both eyes, in radius units.
    const zones=k==='hero'?[[-20,-40,31,7,.43],[73,-20,12,6,.07]]:[[-36,-11,16,4,.25],[45,-12,16,4,-.22]]
    const offsets=[]
    for(let [cx,cy,rx,ry,a] of zones) {
      for(let px=120;px<680;px++)for(let py=225;py<400;py++){
        const x=(px-400)/2.8-cx,y=(py-400)/2.8-cy
        const X=x*Math.cos(a)+y*Math.sin(a),Y=x*-Math.sin(a)+y*Math.cos(a)
        if((X/rx)**2+(Y/ry)**2<=1)offsets.push((px+py*800)*4)
      }
    }
    if(!offsets.length)throw Error('Empty eye masks')
    for(let i=0;i<(k==='hero'?13:16);i++) {
      if(k==='hero'&&i===3)continue
      for(let t of [.38,1,1.5]){
        c.clearRect(0,0,800,800)
        drawHead(c,k==='hero'?'hero':'boss',i,400,400,280,t)
        const draw=c.getImageData(0,0,800,800).data
        for(let off of offsets)for(let channel=0;channel<3;channel++){
          if(Math.abs(draw[off+channel]-ref[off+channel])>6)
            throw Error('Eye overlap, '+k+' '+i+' at '+t+'s offset '+off)
        }
        count++
      }
    }
  }
  return count
})
assert.equal(eyeChecks,84)
console.log('Original layered painter eye checks passed. Corrected PNGs tested separately.')
await p.evaluate(files=>{globalThis.demonFiles=files},require('../tools/sprites.cjs')())
await p.addScriptTag({path:'src/cast.js'})
await p.addScriptTag({path:'src/demons.js'})
await p.evaluate(()=>demonsReady.then(()=>true))
for(const [kind,list] of Object.entries(names)){
  const sheet=await p.evaluate(([k,list])=>{
    const canvas=document.createElement('canvas')
    canvas.width=1440;canvas.height=1440
    const c=canvas.getContext('2d')
    const gr=c.createLinearGradient(0,0,1320,1440)
    gr.addColorStop(0,k==='hero'?'#06414d':'#552239')
    gr.addColorStop(1,'#161425');c.fillStyle=gr;c.fillRect(0,0,1440,1440)
    for(let i=0;i<list.length;i++){
      const x=(i%4)*360+180,y=Math.floor(i/4)*360+160
      drawHead(c,k,i,x,y,105,.38)
      drawHead(c,k,i,x+132,y+117,22,.38)
      c.textAlign='center';c.fillStyle='#ffdd99';c.font='bold 26px serif'
      c.fillText(list[i],x,y+164)
    }
    return canvas.toDataURL()
  },[kind,list])
  out(kind+'-roster',sheet)
}
console.log('Photo digests and all opaque master pixels match, rendered portraits.')
}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
