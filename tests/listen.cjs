// Capture real-time game effects from Chromium, with an optional mono WAV for listening.
// node tests/listen.cjs dist/effects.wav > dist/effects.json
const fs=require('node:fs'),path=require('node:path')
const {chromium}=require('playwright'),assert=require('node:assert/strict')
;(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--no-sandbox']})
 try{
  const page=await browser.newPage({offline:true}),errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  await page.addInitScript(()=>{
   const original=AudioContext.prototype.createAnalyser
   AudioContext.prototype.createAnalyser=function(){
    const meter=original.call(this)
    window.fxMeter??=meter
    return meter
   }
  })
  await page.route('https://game.test/',r=>r.fulfill({path:path.resolve('dist/Smug-Cats.html')}))
  await page.goto('https://game.test/')
  await page.locator('[data-act=options]').first().click()
  await page.waitForFunction(()=>window.fxMeter?.context.state==='running')
  const report=await page.evaluate(async()=>{
   const ac=fxMeter.context,rate=ac.sampleRate,marks=[],chunks=[]
   sound.tune(0,{...pref,music:0,ambience:0,sfx:.7})
   const src=`registerProcessor('tap',class extends AudioWorkletProcessor{
    process(inputs){const data=inputs[0][0];if(data)this.port.postMessage(data);return true}
   })`
   const url=URL.createObjectURL(new Blob([src],{type:'text/javascript'}))
   await ac.audioWorklet.addModule(url)
   URL.revokeObjectURL(url)
   const tap=new AudioWorkletNode(ac,'tap')
   tap.port.onmessage=e=>chunks.push(e.data)
   fxMeter.connect(tap);tap.connect(ac.destination)
   async function wait(seconds){
    // A busy renderer may advance the audio clock more slowly than wall time.
    // Fail only when it actually stops advancing for three seconds.
    const end=ac.currentTime+seconds
    let previous=ac.currentTime,deadline=performance.now()+3000
    while(ac.currentTime<end){
     await new Promise(r=>setTimeout(r,8))
     if(ac.currentTime>previous){previous=ac.currentTime;deadline=performance.now()+3000}
     else if(performance.now()>deadline)throw Error('Audio clock stalled')
    }
   }
   await wait(.35)
   const start=ac.currentTime
   function mark(name){marks.push({name,time:ac.currentTime-start,offset:Math.round((ac.currentTime-start)*rate)})}
   for(let index=0;index<13;index++){
    mark(heroes[index][0])
    sound.effect({type:'launch',index});await wait(.87)
    sound.effect({type:'ability',index});await wait(.54)
    sound.effect({type:'impact',index,power:.9,mat:'wood'});await wait(.46)
   }
   for(const mat of ['bamboo','wood','reinforced','paper','clay','glass','ice','glacier','stone','granite','iron','steel','mirror','seal','crystal','flesh','barrel']){
    mark(mat)
    sound.effect({type:'impact',mat,power:1});await wait(.38)
    sound.effect({type:'break',mat});await wait(.62)
   }
   mark('Armor')
   sound.effect({type:'wound',tier:4,hp:75,hurt:25});await wait(.42)
   sound.effect({type:'wound',tier:4,hp:50,hurt:25,armorBreak:true});await wait(.52)
   sound.effect({type:'break',mat:'enemy',tier:4,boss:true});await wait(.8)
   mark('Collapse')
   sound.tune(0,{...pref,music:0,ambience:0,sfx:1})
   for(let n=0;n<10;n++){
    for(let j=0;j<8;j++){
     sound.effect({type:'impact',mat:'steel',power:1})
     sound.effect({type:'break',mat:'glass'})
     sound.effect({type:'blast'})
    }
    if(n===4)sound.effect({type:'wound',armorBreak:true})
    await wait(.05)
   }
   await wait(.85)
   tap.disconnect();fxMeter.disconnect(tap)
   const data=new Float32Array(chunks.length*128)
   chunks.forEach((a,i)=>data.set(a,i*128))
   const pcm=window.pcm=new Int16Array(data.length-Math.round(.35*rate))
   for(let i=0;i<marks.length;i++){
    const m=marks[i],end=marks[i+1]?.offset??pcm.length
    let square=0,peak=0
    for(let n=m.offset;n<end;n++){
     const v=data[n+data.length-pcm.length]
     peak=Math.max(peak,Math.abs(v));square+=v*v
     pcm[n]=Math.round(v*32767)
    }
    m.peak=peak;m.rms=Math.sqrt(square/(end-m.offset))
   }
   return {rate,length:pcm.length,marks}
  })
  console.log(JSON.stringify(report,null,2))
  assert.deepEqual(errors,[])
  assert(report.marks.every(m=>m.peak<1&&m.rms>.0001))
  if(process.argv[2]){
   const {length,rate}=report,wav=Buffer.alloc(44+2*length)
   wav.write('RIFF');wav.writeUInt32LE(wav.length-8,4);wav.write('WAVEfmt ',8)
   wav.writeUInt32LE(16,16);wav.writeUInt16LE(1,20);wav.writeUInt16LE(1,22)
   wav.writeUInt32LE(rate,24);wav.writeUInt32LE(2*rate,28);wav.writeUInt16LE(2,32)
   wav.writeUInt16LE(16,34);wav.write('data',36);wav.writeUInt32LE(2*length,40)
   for(let i=0;i<length;i+=30000){
    const base64=await page.evaluate(i=>btoa(String.fromCharCode(...new Uint8Array(pcm.buffer,i*2,Math.min(30000,pcm.length-i)*2))),i)
    Buffer.from(base64,'base64').copy(wav,44+i*2)
   }
   fs.writeFileSync(process.argv[2],wav)
  }
 }finally{await browser.close()}
})().catch(error=>{console.error(error);process.exitCode=1})
