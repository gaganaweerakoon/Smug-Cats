// One gesture-unlocked Web Audio graph for the score, effects and ambience.
const sound=(()=>{
let ac,noise,bus,air,music,song,scoreMeter,fxMeter,airMeter,loading,want=0,prefs={},gates={},visible=!document.hidden,problem=false
function channel(){
 const gain=ac.createGain(),meter=ac.createAnalyser()
 meter.fftSize=2048;gain.gain.value=0;gain.connect(meter);meter.connect(ac.destination)
 return [gain,meter]
}
function label(){
 return prefs.mute||!prefs.music&&!prefs.sfx&&!prefs.ambience||ac?.state!=='running'?'Enable sound':'Mute sound'
}
function refresh(){
 for(const el of document.querySelectorAll('[data-act="sound"]')){
  if(el.closest('.utilities')){
   el.title=label();el.setAttribute('aria-label',el.title)
  }else el.textContent=label()
 }
}
function resume(){
 if(!ac||!visible||prefs.mute)return
 if(ac.state==='suspended'||ac.state==='interrupted')ac.resume().then(refresh,refresh)
}
function init(){
 if(prefs.mute)return
 if(!ac||ac.state==='closed')try{
  const Context=window.AudioContext||window.webkitAudioContext
  ac=new Context();ac.onstatechange=refresh
  ;[bus,fxMeter]=channel()
  ;[music,scoreMeter]=channel()
  ;[air,airMeter]=channel()
  noise=ac.createBuffer(1,ac.sampleRate*3,ac.sampleRate)
  let a=noise.getChannelData(0)
  for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1
  let w=ac.createBufferSource(),f=ac.createBiquadFilter()
  w.buffer=noise;w.loop=true;f.type='lowpass';f.frequency.value=399;w.connect(f);f.connect(air);w.start()
  song=null;loading?.abort();loading=null;gates={}
  tune(want,prefs)
 }catch(err){ac=null;console.warn('Audio initialization failed',err);refresh();return}
 resume()
 if(problem&&!loading)tune(want,prefs)
}
async function scoreBytes(url,signal){
 if(!url.startsWith('data:')){
  const response=await fetch(url,{signal})
  if(!response.ok)throw Error('Music HTTP '+response.status)
  return response.arrayBuffer()
 }
 // Avoid an intermediate array of hundreds of thousands of boxed numbers on mobile.
 const encoded=url.slice(url.indexOf(',')+1)
 if(Uint8Array.fromBase64)return Uint8Array.fromBase64(encoded).buffer
 const binary=atob(encoded),bytes=new Uint8Array(binary.length)
 for(let i=0;i<bytes.length;i++)bytes[i]=binary.charCodeAt(i)
 return bytes.buffer
}
async function startScore(n){
 if(loading?.track===n)return
 loading?.abort();loading=null
 if(song?.track===n){problem=false;return}
 const context=ac,job=loading=new AbortController()
 job.track=n
 try{
  const bytes=await scoreBytes(pack.tracks[n],job.signal)
  if(job.signal.aborted)return
  const buffer=await context.decodeAudioData(bytes)
  if(job.signal.aborted||context!==ac||want!==n||song?.track===n)return
  const source=ac.createBufferSource(),volume=ac.createGain(),now=ac.currentTime
  source.buffer=buffer;source.loop=true;source.connect(volume);volume.connect(music)
  volume.gain.setValueAtTime(0,now);volume.gain.linearRampToValueAtTime(1,now+.35)
  source.start(now)
  if(song){
   const gain=song.volume.gain
   gain.cancelScheduledValues(now);gain.setValueAtTime(gain.value,now)
   gain.linearRampToValueAtTime(0,now+.28);song.source.stop(now+.3)
  }
  song={source,volume,track:n};problem=false
 }catch(err){
  if(!job.signal.aborted&&want===n){problem=true;console.warn('Could not play the score',err)}
 }finally{if(loading===job)loading=null}
}
function tune(n,opt){
 prefs=opt;want=n;refresh()
 if(!ac)return
 const m=opt.mute||!visible?0:1
 bus.gain.value=m*opt.sfx*.8;air.gain.value=m*opt.ambience*.19
 music.gain.value=m*opt.music
 // The first click unlocks audio and can change scene in the same task.
 // Defer only the download, so First flight skips the unused title track.
 if(m&&opt.music)queueMicrotask(()=>{
  if(visible&&!prefs.mute&&prefs.music&&want===n)startScore(n)
 })
 else if(loading){loading.abort();loading=null}
}
function toggle(){
 const enable=label()==='Enable sound'
 prefs.mute=!enable
 if(enable&&!prefs.music&&!prefs.sfx&&!prefs.ambience)Object.assign(prefs,{music:.35,sfx:.7,ambience:.4})
 tune(want,prefs)
 if(enable){init();effect({type:'pick',index:0})}
 refresh()
}
function test(){
 if(prefs.mute)return toast('Uncheck Mute to test sound.')
 init()
 if(!ac)return toast('Web Audio unavailable. Open in your browser.')
 const meterData=new Float32Array(2048)
 function signal(meter){
  meter.getFloatTimeDomainData(meterData)
  return meterData.some(v=>Math.abs(v)>.00001)
 }
 const started=performance.now()
 let musicOK=false,fxOK=false,airOK=false,played=false
 function sample(){
  if(document.hidden||G.scene!=='options')return
  if(ac.state==='running'&&!played){effect({type:'unlock'});played=true}
  musicOK=musicOK||signal(scoreMeter)
  fxOK=fxOK||signal(fxMeter)
  airOK=airOK||signal(airMeter)
  if(performance.now()-started<3200&&(prefs.music&&!musicOK||prefs.sfx&&!fxOK||prefs.ambience&&!airOK))return setTimeout(sample,25)
  if(ac.state!=='running')return toast('Audio paused. Tap Test sound again.')
  const status=(value,ok)=>!value?'off':ok?'playing':'no signal'
  toast('Music '+status(prefs.music,musicOK)+'  ·  Effects '+status(prefs.sfx,fxOK)+'  ·  Ambience '+status(prefs.ambience,airOK),4200)
 }
 sample()
}
function tone(a,b,len,v=.25,kind='sine',delay=0){
 if(!ac||!visible||prefs.mute||!prefs.sfx)return
 let start=ac.currentTime+delay,g=ac.createGain(),o=kind==='noise'?ac.createBufferSource():ac.createOscillator(),p=o
 if(kind==='noise'){o.buffer=noise;p=ac.createBiquadFilter();p.type='bandpass';o.connect(p)}
 else o.type=kind
 p.frequency.setValueAtTime(a,start);p.frequency.exponentialRampToValueAtTime(Math.max(10,b),start+len)
 g.gain.setValueAtTime(.001,start);g.gain.exponentialRampToValueAtTime(v,start+.007);g.gain.exponentialRampToValueAtTime(.0001,start+len)
 p.connect(g);g.connect(bus);o.start(start);o.stop(start+len+.015)
}
const meow=(pitch)=>{tone(pitch*.7,pitch,.115,.14,'triangle');tone(pitch,pitch*.53,.32,.15,'triangle',.087)}
// Opening pitch, yowl peak, tail, seconds, peak position, vocal tract scale,
// trill rate and depth. Cast order follows cast.js. Shared by every sling release.
const calls=[
 [370,640,293,.58,.36,1.00, 7,.023], // Tanjiro
 [515,790,442,.50,.41,1.16, 9,.030], // Nezuko
 [420,940,335,.40,.26,1.23,12,.044], // Zenitsu
 [245,490,172,.49,.30,.86,26,.083],  // Inosuke
 [330,510,300,.66,.47,.97, 5,.012], // Giyu
 [575,845,515,.38,.50,1.20, 8,.019], // Shinobu
 [320,680,224,.60,.29,.94,17,.049], // Rengoku
 [391,715,351,.52,.32,1.05, 6,.072], // Tengen
 [495,870,473,.64,.44,1.17, 7,.041], // Mitsuri
 [453,623,334,.57,.24,1.10, 4,.017], // Muichiro
 [210,393,165,.71,.39,.80, 8,.034], // Gyomei
 [273,599,232,.43,.35,.91,21,.059], // Sanemi
 [425,675,281,.54,.54,1.08,11,.046] // Obanai
]
function launchMeow(index){
 const [low,peak,tail,length,crest,size,rate,depth]=calls[index]
 // Start behind the sling snap. Bend the same vocal source continuously from
 // a closed nasal onset through an open vowel to a soft, rounded falling tail.
 const start=ac.currentTime+.045,voice=ac.createOscillator(),mouth=ac.createGain()
 voice.type='sawtooth'
 const curve=new Float32Array(96)
 for(let i=0;i<curve.length;i++){
  const u=i/(curve.length-1),v=u<crest?u/crest:(u-crest)/(1-crest)
  const glide=u<crest?low+(peak-low)*Math.sin(v*Math.PI/2):peak+(tail-peak)*v*v*(3-2*v)
  curve[i]=glide*(1+depth*Math.sin(2*Math.PI*rate*u*length)*Math.sin(Math.PI*u))
 }
 voice.frequency.setValueCurveAtTime(curve,start,length)
 function formant(q,closed,ee,ah,ow){
  const f=ac.createBiquadFilter()
  f.type='bandpass';f.Q.value=q
  f.frequency.setValueAtTime(closed*size,start)
  f.frequency.exponentialRampToValueAtTime(ee*size,start+.19*length)
  f.frequency.exponentialRampToValueAtTime(ah*size,start+.49*length)
  f.frequency.exponentialRampToValueAtTime(ow*size,start+length)
  voice.connect(f);f.connect(mouth)
 }
 formant(1.45,420,620,1140,490)
 formant(2.65,1350,2930,2050,915)
 const env=mouth.gain
 env.setValueAtTime(0,start)
 env.linearRampToValueAtTime(.16,start+.04)
 env.linearRampToValueAtTime(.41,start+.26*length)
 env.linearRampToValueAtTime(.33,start+.64*length)
 env.exponentialRampToValueAtTime(.001,start+length)
 mouth.connect(bus);voice.start(start);voice.stop(start+length)
}
// Resonant pitch, release, transient colour and break detail.
const timbres={
 bamboo:[600,.086,3500,'split'], wood:[276,.14,1830,'split'], reinforced:[168,.19,1280,'split'],
 glass:[2790,.28,5800,'shatter'], ice:[1850,.22,4050,'shatter'], glacier:[1160,.34,2700,'shatter'],
 stone:[116,.13,930,'crumble'], granite:[75,.21,620,'crumble'],
 iron:[820,.31,2700,'ring'], steel:[550,.46,3800,'ring'], barrel:[198,.23,720,'hoop']
}
function contact(mat,breaking,power){
 const [f,len,hiss,detail]=timbres[mat]||[({crystal:1570,seal:1200,mirror:2130,paper:3500,clay:440})[mat]||124,.22,1360,'']
 const pitch=f*(.96+Math.random()*.08),v=breaking?.26:.065+.11*power
 const ring=detail==='ring'||detail==='shatter'
 tone(pitch,pitch*(ring?.98:.55),len,v,ring?'sine':'triangle')
 tone(hiss,hiss*.18,len*.8,v,'noise')
 if(ring)tone(pitch*1.64,pitch*1.48,len*.9,v*.55,'sine',.012)
 if(!breaking)return
 switch(detail){
  case 'split':
   tone(hiss*1.65,450,.1,.32,'noise',.025);tone(pitch*2,pitch*.6,.08,.19,'triangle',.073);break
  case 'shatter':
   for(let i=0;i<3;i++)tone(pitch*(1.7-i*.31),pitch*(1.61-i*.32),.21,.13,'sine',.04+i*.048)
   break
  case 'crumble':
   tone(hiss*1.5,110,.41,.37,'noise',.042);tone(pitch*1.8,52,.21,.22,'triangle',.088);break
  case 'ring':
   tone(3950,260,.2,.31,'noise',.04);tone(pitch*.77,pitch*.44,.43,.23,'triangle',.062);break
  case 'hoop':tone(720,310,.16,.21,'triangle',.05);break
 }
}
// A collapsing wall mustn't mask the helmet crack, barrel or final defeat in the same frame.
function admit(group,seconds){
 if(ac.currentTime<gates[group])return false
 gates[group]=ac.currentTime+seconds
 return true
}
function effect(e){
 if(!ac||!visible||prefs.mute||!prefs.sfx)return
 const {type,mat,index=0}=e
 switch(type){
 case 'menu':tone(720,380,.115,.14);break
 case 'pull':tone(210,330,.23,.14,'triangle');tone(300,1200,.2,.16,'noise');break
 case 'imp':tone(1140,e.points===400?2280:1520,.15,.13);break
 case 'pick':case 'launch':{
  const [start,peak,end,pace,wave]=[
   [305,640,390,.11,0],[780,930,420,.085,1],[410,1680,240,.042,2],[145,236,81,.16,2],
   [287,370,293,.21,0],[915,1360,960,.062,0],[202,560,124,.13,2],[403,805,604,.085,1],
   [655,986,492,.145,0],[810,620,240,.18,0],[172,108,53,.19,1],[350,923,555,.095,2],[740,410,877,.105,1]
  ][index],kind=['sine','triangle','sawtooth'][wave],v=wave===2?.075:.22
  tone(start,peak,pace*1.6,v,kind);tone(peak,end,pace*2.7,v,kind,pace)
  if(type==='launch'){launchMeow(index);tone(315,65,.27,.28,'triangle');tone(1200+peak,140,.32,.23,'noise')}
  if(index===3)tone(260,86,.41,.36,'noise')
  break
 }
 case 'ability':{
  const [notes,pace,wave,hiss]=[
   [[320,528,420],.066,'sine',1700],[[214,321,642,856],.09,'triangle',660],
   [[1976,88],.032,'sawtooth',4210],[[424,210,515,210],.057,'triangle',2200],
   [[196,392],.19,'sine',800],[[1174,1568,1760,2349],.046,'sine',3200],
   [[98,196,392],.075,'sawtooth',560],[[330,494,660],.133,'triangle',310],
   [[660,830,990,830,660],.049,'sine',1500],[[990,740,495],.125,'sine',2800],
   [[147,73,37],.078,'triangle',160],[[440,523,660,784,880],.062,'triangle',1220],
   [[790,593,890],.06,'triangle',3900]][index]
  notes.forEach((f,j)=>tone(f,f*(wave==='sine'?1.01:.78),pace*2.2,wave==='sawtooth'?.09:.2,wave,j*pace))
  tone(hiss,115,.46,.31,'noise');break
 }
 case 'alert':tone(310,575,.15,.13);break
 case 'cast':tone(690,215,.29,.2,'triangle');break
 case 'wound':
  if(e.armorBreak&&admit('armor',.055)){
   tone(1320,795,.19,.25,'triangle');tone(4200,350,.22,.4,'noise')
   tone(830,804,.28,.14,'sine',.07);tone(550,530,.33,.15,'sine',.12)
  }
  break
 case 'break':
  if(mat==='enemy'){
   if(admit('defeat',.048)){
    meow(520-65*(e.tier||2));tone(760,1510,.24,.16,'sine',.09)
    if(e.boss)tone(171,61,.59,.37,'triangle')
   }
  }else if(admit('break',.038))contact(mat,true,1)
  break
 case 'impact':
  if(admit('impact',.044))contact(mat,false,e.power??.6)
  break
 case 'cut':tone(680,140,.18,.24,'triangle');break
 case 'blast':if(admit('blast',.09)){tone(155,28,.55,.47);tone(1650,38,.75,.47,'noise')}break
 case 'chain':tone(4150,415,.18,.25,'noise');break
 case 'phase':case 'won':tone(440,880,.57,.23);tone(1200,1180,.79,.12,'sine',.15);break
 case 'unlock':for(let i=0;i<4;i++)tone([330,440,554,880][i],[330,440,554,880][i],.33,.2,'triangle',.08*i);meow(590);break
 case 'lost':meow(245);break
 }}
function visibility(){
 visible=!document.hidden
 tune(want,prefs)
 if(visible)resume()
}
document.addEventListener('visibilitychange',visibility)
window.addEventListener('pageshow',visibility)
window.addEventListener('focus',visibility)
document.addEventListener('pointerup',()=>{if(ac&&ac.state!=='running')resume()},{capture:true,passive:true})
return {init,tune,effect,label,toggle,test}
})()
