const {chromium}=require('playwright'),fs=require('fs'),assert=require('node:assert/strict')
;(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--no-sandbox']})
 try{
 const p=await b.newPage({offline:true,viewport:{width:1280,height:720}})
 p.on('pageerror',console.error)
 await p.goto(require('url').pathToFileURL(require('path').resolve('dist/Smug-Cats.html')).href)
 await p.waitForSelector('[data-act="start:0"]')
 for(const mode of ['signatures','grayscale','low']){
 const {png,checks}=await p.evaluate(mode=>{
  const cv=document.createElement('canvas');cv.width=1690;cv.height=1380
  const c=cv.getContext('2d'),labels=mode==='signatures',checks=[]
  const opt={motion:mode!=='low',low:mode==='low',flash:mode==='signatures'}
  c.fillStyle='#09182a';c.fillRect(0,0,1690,1380)
  c.fillStyle='#ffd48a';c.font='37px serifA';c.fillText('Smug Cats   /   '+(labels?'The thirteen signatures':mode+'   •   blind review'),36,56)
  c.font='18px sans'
  for(let x of [0,845])for(const [j,k] of ['Queue','Sling','Flight','Impact'].entries())c.fillText(k,x+[221,303,501,687][j],102)
  for(let n=0;n<13;n++){
   const i=labels?n:(n*7+3)%13,x=n<7?0:845,y=215+177*(n%7)
   c.fillStyle=n%2?'#112940':'#172238';c.fillRect(x+12,y-86,820,172)
   c.fillStyle='#fff1c9';c.font='28px serifA';c.fillText(labels?heroes[i][0]:String(n+1),x+33,y-3)
   c.font='17px sans';if(labels)c.fillText(heroes[i][1],x+33,y+24)
   const t=opt.motion?.53:0
   const icon=document.createElement('canvas');icon.width=icon.height=58
   let ic=icon.getContext('2d')
   signature(ic,i,29,29,29*.45,t,{...opt,quiet:true})
   const alpha=ic.getImageData(0,0,58,58).data.filter((a,j)=>j%4===3&&a>45).length
   checks.push(alpha)
   drawHead(ic,'hero',i,29,29,29*.45,t)
   c.drawImage(icon,x+217,y-29)
   for(let j=0;j<3;j++){
    const xx=x+[338,526,715][j]
    signature(c,i,xx,y,22,t,{...opt,flight:j?{vx:1,vy:-.14}:null,burst:j===2?.35:null})
    if(j!==2)drawHead(c,'hero',i,xx,y,22,t)
   }
  }
  if(mode==='grayscale'){c.filter='grayscale(1)';c.drawImage(cv,0,0)}
  return {png:cv.toDataURL(),checks}
 },mode)
 assert(checks.length===13&&checks.every(n=>n>20))
 fs.writeFileSync('docs/evidence/'+mode+'.png',Buffer.from(png.split(',')[1],'base64'))
 }
 }finally{await b.close()}
})()
