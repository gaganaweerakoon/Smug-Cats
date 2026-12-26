// Local recordings for the score. Effects use short envelopes and a shared noise buffer.
const sound=(()=>{
let retiring,fadeTimer,fadeStart=0
let ac,noise,bus,air,song,track=-1,want=0,prefs={},gated=0,visible=true
function init(){
 if(!ac)try{
  ac=new AudioContext();bus=ac.createGain();bus.connect(ac.destination)
  noise=ac.createBuffer(1,ac.sampleRate*3,ac.sampleRate);let a=noise.getChannelData(0)
  for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1
  air=ac.createGain();air.connect(ac.destination)
  let w=ac.createBufferSource(),f=ac.createBiquadFilter()
  w.buffer=noise;w.loop=true;f.type='lowpass';f.frequency.value=399;w.connect(f);f.connect(air);w.start()
  tune(want,prefs)
 }catch{return}
 if(ac.state==='suspended')ac.resume().catch(()=>{})
 if(song?.paused&&visible&&!prefs.mute&&prefs.music)song.play().catch(()=>{})
}
function tune(n,opt){
 prefs=opt;want=n;if(!ac)return
 const m=opt.mute||!visible?0:1
 if(n!==track&&pack.tracks[n]){
  clearInterval(fadeTimer);retiring?.pause();retiring=song;track=n
  song=new Audio(pack.tracks[n]);song.loop=true;song.volume=0
  fadeStart=performance.now()
 }
 const mix=()=>{
  const f=Math.min(1,(performance.now()-fadeStart)/580)
  if(retiring)retiring.volume=Math.min(retiring.volume,(1-f)*prefs.music)
  if(song)song.volume=f*prefs.music
  if(f>=1){retiring?.pause();retiring=null;clearInterval(fadeTimer)}
 }
 clearInterval(fadeTimer)
 if(!m||!opt.music){song?.pause();retiring?.pause();retiring=null}
 else if(song){
  mix()
  if(song.paused)song.play().catch(()=>{})
  if(performance.now()-fadeStart<580)fadeTimer=setInterval(mix,32)
 }
 bus.gain.value=m*opt.sfx*.6;air.gain.value=m*opt.ambience*.19
}
function tone(a,b,len,v=.25,kind='sine',delay=0){
 if(!ac||!visible||prefs.mute)return
 let start=ac.currentTime+delay,g=ac.createGain(),o=kind==='noise'?ac.createBufferSource():ac.createOscillator(),p=o
 if(kind==='noise'){o.buffer=noise;p=ac.createBiquadFilter();p.type='bandpass';o.connect(p)}
 else o.type=kind
 p.frequency.setValueAtTime(a,start);p.frequency.exponentialRampToValueAtTime(Math.max(10,b),start+len)
 g.gain.setValueAtTime(.001,start);g.gain.exponentialRampToValueAtTime(v,start+.007);g.gain.exponentialRampToValueAtTime(.0001,start+len)
 p.connect(g);g.connect(bus);o.start(start);o.stop(start+len+.015)
}
const meow=(pitch)=>{tone(pitch*.7,pitch,.115,.14,'triangle');tone(pitch,pitch*.53,.32,.15,'triangle',.087)}
function effect(e){
 if(!ac||prefs.mute)return
 let {type,mat,index=0}=e,p=1+Math.random()*.11
 if(['impact','break','blast'].includes(type)){
  if(ac.currentTime<gated&&type==='impact')return
  if(ac.currentTime<gated-.016)return
  gated=ac.currentTime+.028
 }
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
  if(type==='launch'){tone(315,65,.27,.28,'triangle');tone(1200+peak,140,.32,.23,'noise')}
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
 case 'break':case 'impact':{
  const f=({wood:260,bamboo:520,reinforced:180,stone:93,iron:840,glass:2460,ice:1900,crystal:1570,seal:1200,mirror:2130,paper:3500,clay:440,barrel:180})[mat]||124
  if(mat==='enemy'&&type==='break')meow(330)
  let v=type==='break'?.42:.15
  tone(f*p,f*.55,.25,v,'triangle');tone(f*3,170,.29,v,'noise')
  if(f>800)tone(f*1.6,f*1.4,.39,.11,'sine',.043);break
 }
 case 'cut':tone(680,140,.18,.24,'triangle');break
 case 'blast':tone(155,28,.55,.56);tone(1650,38,.75,.6,'noise');break
 case 'chain':tone(4150,415,.18,.25,'noise');break
 case 'phase':case 'won':tone(440,880,.57,.23);tone(1200,1180,.79,.12,'sine',.15);break
 case 'unlock':for(let i=0;i<4;i++)tone([330,440,554,880][i],[330,440,554,880][i],.33,.2,'triangle',.08*i);meow(590);break
 case 'lost':meow(245);break
 }}
document.addEventListener('visibilitychange',()=>{visible=!document.hidden;tune(want,prefs)})
return {init,tune,effect}
})()
