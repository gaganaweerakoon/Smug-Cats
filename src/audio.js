// One gesture-unlocked Web Audio graph for the score, effects and ambience.
const sound=(()=>{
let ac,noise,bus,effects,debris,voiceWave,air,music,song,scoreMeter,fxMeter,airMeter,loading,want=0,prefs={},gates={},visible=!document.hidden,problem=false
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
  ;[effects,fxMeter]=channel()
  // Transparent on individual cues. Round off peaks when many contacts land
  // together, leaving headroom for the separate score and ambience channels.
  bus=ac.createWaveShaper()
  bus.curve=Float32Array.from({length:1025},(_,i)=>{
   const x=i/512-1
   return Math.abs(x)<.46?x:Math.sign(x)*(.46+.33*Math.tanh((Math.abs(x)-.46)/.33))
  })
  bus.connect(effects)
  debris=ac.createGain();debris.connect(bus)
  // Finite harmonics avoid the bright buzz of an unfiltered sawtooth.
  const partials=new Float32Array([0,1,.53,.31,.22,.14,.10,.07,.045,.03,.02,.01])
  voiceWave=ac.createPeriodicWave(new Float32Array(partials.length),partials)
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
 effects.gain.value=m*opt.sfx*.8;air.gain.value=m*opt.ambience*.19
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
function tone(a,b,len,v=.25,kind='sine',delay=0,out=bus){
 if(!ac||!visible||prefs.mute||!prefs.sfx)return
 let start=ac.currentTime+delay,g=ac.createGain(),o=kind==='noise'?ac.createBufferSource():ac.createOscillator(),p=o
 if(kind==='noise'){o.buffer=noise;p=ac.createBiquadFilter();p.type='bandpass';o.connect(p)}
 else o.type=kind
 p.frequency.setValueAtTime(a,start);p.frequency.exponentialRampToValueAtTime(Math.max(10,b),start+len)
 g.gain.setValueAtTime(.001,start);g.gain.exponentialRampToValueAtTime(v,start+.007);g.gain.exponentialRampToValueAtTime(.0001,start+len)
 p.connect(g);g.connect(out)
 if(kind==='noise')o.start(start,Math.random()*2)
 else o.start(start)
 o.stop(start+len+.015)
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
// Timing of open vowel, catch in the throat, depth of that catch, and
// terminal pitch bend. Two-part chirps alternate with held calls and growls.
const diction=[
 [.47,.00,0,-.08],[.41,.53,.74,.25],[.31,.72,.43,-.18],
 [.34,.43,.35,-.23],[.64,.00,0,-.03],[.56,.31,.68,.18],
 [.29,.00,0,-.21],[.39,.44,.89,.21],[.58,.58,.62,.33],
 [.52,.00,0,.09],[.43,.29,.24,-.09],[.36,.54,.47,-.26],
 [.53,.32,.45,.26]
]
function call(index,hit=false){
 const [low,peak,tail,duration,peakAt,size,rate,depth]=calls[index]
 const [open,catchAt,dip,bend]=diction[index]
 const drift=.974+.052*Math.random(),length=(hit?duration*.36:duration)*drift,crest=hit?.19:peakAt
 // Start behind the sling snap. Bend the same vocal source continuously from
 // a closed nasal onset through an open vowel to a soft, rounded falling tail.
 const start=ac.currentTime+(hit?.032:.045),voice=ac.createOscillator(),mouth=ac.createGain()
 voice.setPeriodicWave(voiceWave)
 const curve=new Float32Array(hit?48:96),envelope=new Float32Array(curve.length+1)
 for(let i=0;i<curve.length;i++){
  const u=i/(curve.length-1),v=u<crest?u/crest:(u-crest)/(1-crest)
  const glide=u<crest?low+(peak-low)*Math.sin(v*Math.PI/2):peak+(tail-peak)*v*v*(3-2*v)
  const catchLevel=dip*Math.exp(-(((u-catchAt)/.066)**2))
  const trill=Math.sin(2*Math.PI*rate*u*length)*Math.sin(Math.PI*u)
  const turn=bend*Math.sin(Math.PI*Math.max(0,(u-.55)/.45))
  curve[i]=drift*glide*(1+turn+depth*trill-.13*catchLevel)*(hit?.86:1)
  const attack=Math.min(1,u/(hit?.14:.24)),release=Math.min(1,(1-u)/(hit?.58:.4))
  envelope[i]=(hit?.26:.44)*attack*release**1.5*(1-catchLevel)*(1+depth*3*trill)
 }
 voice.frequency.setValueCurveAtTime(curve,start,length)
 function formant(q,closed,ee,ah,ow){
  const f=ac.createBiquadFilter()
  f.type='bandpass';f.Q.value=q
  f.frequency.setValueAtTime(closed*size,start)
  f.frequency.exponentialRampToValueAtTime(ee*size,start+open*.43*length)
  f.frequency.exponentialRampToValueAtTime(ah*size,start+open*length)
  f.frequency.exponentialRampToValueAtTime(ow*size,start+length)
  voice.connect(f);f.connect(mouth)
 }
 formant(1.45,420,620,1140,490)
 formant(2.65,1350,2930,2050,915)
 mouth.gain.setValueCurveAtTime(envelope,start,length)
 tone(1450*size,360*size,length*.6,.055,'noise',.056)
 mouth.connect(bus);voice.start(start);voice.stop(start+length)
}
// Resonant pitch, release, transient colour and break detail.
const timbres={
 bamboo:[600,.11,3500,'reed'], wood:[276,.14,1830,'split'], reinforced:[168,.19,1280,'joint'],
 glass:[2140,.28,3650,'shatter'], ice:[1580,.22,4050,'frost'], glacier:[810,.34,2700,'frost'],
 stone:[116,.13,930,'crumble'], granite:[75,.21,620,'crumble'],
 iron:[820,.31,2700,'ring'], steel:[550,.46,3800,'ring'], barrel:[198,.23,720,'hoop'],
 paper:[420,.075,4200,'tear'],clay:[440,.18,2100,'pot'],flesh:[235,.105,720,'squelch'],
 mirror:[1830,.37,2810,'shatter'],crystal:[1180,.43,3400,'chime'],seal:[790,.29,1760,'chime'],
 ground:[103,.145,850,'crumble'],enemy:[327,.09,720,'thump']
}
function contact(mat,breaking,power){
 const [f,len,hiss,detail]=timbres[mat]||timbres.ground
 const pitch=f*(.94+Math.random()*.12),v=breaking?.23:.069+.126*power
 const ring=detail==='ring'||detail==='shatter'||detail==='chime'||detail==='frost'
 const level=ring?.68*v:v
 function hit(a,b,time,volume,wave='triangle',delay=0){
  tone(a,b,time,volume,wave,delay,debris)
 }
 hit(pitch,pitch*(ring?.98:detail==='crumble'?.81:.55),len,level,ring?'sine':'triangle')
 hit(hiss,hiss*.18,len*.8,v,'noise')
 if(detail==='frost')hit(hiss,470,.12,1.2*v,'noise',.016)
 else if(ring)hit(pitch*1.64,pitch*1.48,len*.9,level*.5,'sine',.012)
 if(!breaking)return
 const gap=.045+Math.random()*.029
 switch(detail){
  case 'reed':
   hit(1220,620,.1,.15,'sine',.02);hit(2300,750,.14,.37,'noise',gap);break
  case 'joint':
   hit(930,866,.22,.14,'sine',gap)
   // A joint sheds both a pin and the timber around it.
  case 'split':
   hit(hiss*1.65,450,.14,.36,'noise',.025);hit(pitch*2,pitch*.6,.1,.2,'triangle',gap);break
  case 'shatter':
   for(let i=0;i<3;i++)hit(pitch*(1.33-i*.25),pitch*(1.26-i*.26),.21,.083,'sine',gap+i*.048)
   break
  case 'frost':
   hit(hiss,200,.32,.32,'noise',.024)
   hit(pitch*1.23,pitch*1.19,.145,.095,'sine',gap)
   hit(3200,1680,.14,.22,'noise',gap+.05)
   hit(pitch*.8,pitch*.77,.17,.078,'sine',gap+.081)
   if(mat==='glacier')hit(245,70,.36,.26,'triangle',.105)
   break
  case 'pot':
   hit(825,770,.16,.16,'sine',gap);hit(1620,488,.2,.36,'noise',.14);break
  case 'crumble':
   hit(hiss*1.5,110,.41,.37,'noise',gap);hit(pitch*1.8,52,.21,.22,'triangle',.088)
   hit(1270,530,.115,.23,'noise',.136)
   if(mat==='granite'){
    hit(176,110,.22,.165,'triangle',.175);hit(940,380,.23,.3,'noise',.207)
   }
   break
  case 'ring':
   hit(3950,260,.2,.31,'noise',.04);hit(pitch*.77,pitch*.44,.43,.23,'triangle',gap);break
  case 'hoop':hit(720,310,.16,.21,'triangle',gap);break
  case 'tear':
   hit(1250,6600,.21,.39,'noise',.01);hit(2600,1500,.18,.3,'noise',gap+.06);break
  case 'chime':
   hit(pitch*.51,pitch*1.26,.35,.15,'sine',gap);hit(pitch*.9,pitch*.88,.28,.13,'sine',.17);break
  case 'squelch':hit(115,386,.16,.23,'sine',gap);hit(245,90,.12,.2,'sine',.14);break
 }
}
// A collapsing wall mustn't mask the helmet crack, barrel or final defeat in the same frame.
function duck(){
 const g=debris.gain,t=ac.currentTime
 g.cancelScheduledValues(t)
 g.setValueAtTime(g.value,t)
 g.linearRampToValueAtTime(.36,t+.008)
 g.linearRampToValueAtTime(.36,t+.135)
 g.linearRampToValueAtTime(1,t+.28)
}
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
 case 'pull':
  tone(156,370,.28,.13,'triangle')
  for(let j=0;j<3;j++)tone(540+j*190,280,.09,.21,'noise',j*.067)
  break
 case 'imp':tone(1140,e.points===400?2280:1520,.15,.13);break
 case 'pick':case 'launch':{
  const [start,peak,end,pace,wave]=[
   [305,640,390,.11,0],[780,930,420,.085,1],[410,1680,240,.042,2],[145,236,81,.16,2],
   [287,370,293,.21,0],[915,1360,960,.062,0],[202,560,124,.13,2],[403,805,604,.085,1],
   [655,986,492,.145,0],[810,620,240,.18,0],[172,108,53,.19,1],[350,923,555,.095,2],[740,410,877,.105,1]
  ][index],kind=['sine','triangle','sawtooth'][wave]
  let v=wave===2?.075:.22
  if(type==='launch')v*=.34
  tone(start,peak,pace*1.6,v,kind);tone(peak,end,pace*2.7,v,kind,pace)
  if(type==='launch'){gates.yelp=ac.currentTime+calls[index][3]*.78;duck();call(index);tone(315,65,.27,.28,'triangle');tone(1200+peak,140,.32,.23,'noise')}
  if(index===3)tone(260,86,.41,.36,'noise')
  break
 }
 case 'ability':{
  duck()
  const [notes,pace,wave,hiss]=[
   [[320,528,420],.066,'sine',1700],[[214,321,642,856],.09,'triangle',660],
   [[1976,88],.032,'sawtooth',4210],[[424,210,515,210],.057,'triangle',2200],
   [[196,392],.19,'sine',800],[[1174,1568,1760,2349],.046,'sine',3200],
   [[98,196,392],.075,'sawtooth',560],[[330,494,660],.133,'triangle',310],
   [[660,830,990,830,660],.049,'sine',1500],[[990,740,495],.125,'sine',2800],
   [[147,73,37],.078,'triangle',160],[[440,523,660,784,880],.062,'triangle',1220],
   [[790,593,890],.06,'triangle',3900]][index]
  const drift=.965+.07*Math.random()
  notes.forEach((f,j)=>tone(f*drift,f*(wave==='sine'?1.01:.78)*drift,pace*2.2,wave==='sawtooth'?.066:.16,wave,j*pace))
  tone(hiss,115,.46,.26,'noise')
  switch(index){
   case 0:case 4: // bubbles and the wash receding
    tone(270,790,.12,.15,'sine',pace)
    tone(510,1310,.08,.11,'sine',pace+.069)
    tone(650,1560,.32,.19,'noise',.125);break
   case 1:case 6: // scattered embers
    for(let j=0;j<4;j++)tone(2300,540,.08,.19,'noise',j*.065+Math.random()*.04)
    break
   case 2:case 10:tone(index===2?244:120,48,.37,.32,'sine',.033);break
   case 3:case 5:case 12:tone(hiss*.48,hiss*1.35,.22,.21,'noise',pace);break
   case 7:tone(191,57,.3,.24,'triangle',.13);break
   case 8:tone(380,1180,.18,.11,'sine',.14);break
   case 9:case 11:tone(380,2100,.46,.22,'noise',.08);break
  }
  break
 }
 case 'alert':if(admit('alert',.1))tone(310,575,.15,.13);break
 case 'cast':if(admit('cast',.1))tone(690,215,.29,.2,'triangle');break
 case 'wound':
  if(e.hp>0&&!e.armorBreak&&admit('wound',.085)){
   duck()
   tone(990,490,.11,.18,'triangle');tone(380,132,.16,.21,'triangle',.024)
   if(e.tier===4&&e.hp===75)tone(1770,1480,.24,.13,'sine',.058)
  }
  if(e.armorBreak&&admit('armor',.08)){
   duck()
   tone(1320,795,.19,.25,'triangle');tone(4200,350,.22,.4,'noise')
   tone(830,804,.28,.14,'sine',.07);tone(550,530,.33,.15,'sine',.12)
  }
  break
 case 'break':
  if(mat==='enemy'){
   if(admit(e.boss?'boss':'defeat',.085)){
    duck()
    meow(520-65*(e.tier||2));tone(760,1510,.24,.16,'sine',.09)
    if(e.boss)tone(171,61,.59,.37,'triangle')
   }
  }else if(admit('break',.055))contact(mat,true,1)
  break
 case 'impact':
  // Save the reaction for the first heavy collision of each throw.
  if(e.index!=null&&e.power>.55&&admit('yelp',Infinity)){
   call(index,true);duck()
  }
  if(admit(e.index==null?'impact':'direct',.065))contact(mat,false,e.power??.6)
  break
 case 'cut':if(admit('cut',.06))tone(680,140,.18,.24,'triangle');break
 case 'blast':if(admit('blast',.12)){tone(155,28,.55,.39,'sine',0,debris);tone(1650,38,.75,.4,'noise',0,debris)}break
 case 'chain':if(admit('chain',.06))tone(4150,415,.18,.25,'noise');break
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
// Re-enter the audio session on a trusted gesture after phone interruptions.
for(const event of ['pointerdown','pointerup','keydown'])
 document.addEventListener(event,resume,{capture:true,passive:true})
return {init,tune,effect,label,toggle,test}
})()
