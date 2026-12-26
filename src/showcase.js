// Compact practice rooms. A shot is an angle, power, wall and timed targets.
// Use the production collision, skill and damage paths without touching a save.
const showcases=[
 [13,.78,'wood',[[25,722,573]]],
 [9,.78,'glacier',[[36,722,573]]],
 [13,.78,'iron',[[23,722,573]]],
 [9,.78,'bamboo',[[21,575,520]]],
 [9,.78,'glass',[[29,722,573]]],
 [11,.78,'glass',[[18,722,568]]],
 [11,.78,'wood',[[22,722,570]]],
 [19,.78,'wood',[[22,722,512],[46,662,527]]],
 [9,.78,'reinforced',[[18,722,487]]],
 [9,.85,'granite',[[28,650,551],[39,722,573]]],
 [24,.74,'stone',[[41,722,573]]],
 [9,.74,'glass',[[29,720,564]]],
 [9,.78,'wood',[[16,482,400],[25,629,484],[37,722,564]]]
]
function demoWorld(i){
 const [angle,power,mat,taps]=showcases[i]
 const objects=[
  {x:660,y:548,w:18,h:104,mat},
  {x:784,y:548,w:18,h:104,mat},
  {x:722,y:487,w:146,h:18,mat:i===10?'stone':i===8?'reinforced':'wood'},
  {x:722,y:580,r:20,mat:'enemy',index:2,tier:2,hp:100,reward:800,ai:'shield'}
 ]
 // The crown topples when its support goes. The poison window and mist
 // exit have breakable glass so successful timing is visible even on granite.
 const crown=['bamboo','ice','iron','bamboo','glass','bamboo','wood','stone','reinforced','granite','stone','glass','wood'][i]
 for(const x of [679,765])objects.push({x,y:454,w:16,h:48,mat:crown})
 objects.push({x:722,y:423,w:110,h:14,mat:i===10?'stone':'wood'})
 if(i===5)objects.push({x:528,y:537,w:14,h:126,mat:'glass'})
 if(i===9)objects.push({x:686,y:575,w:9,h:50,mat:'glass'})
 if(i===3)objects.push({x:552,y:549,w:76,h:18,mat:'wood',rope:[552,354]})
 if(i===11)for(let j=0;j<3;j++)objects.push({x:599,y:584-j*32,w:32,h:32,mat:'wood'})
 const sim=new Sim({id:'lesson',chapter:1,stage:1,sling:[150,467],armor:true,squad:[i],phases:[{objects}]})
 return {sim,angle,power,taps}
}
function newLesson(i,auto,silent=false){
 return {...demoWorld(i),arena:new Arena(),i,auto,silent,pressed:0,wait:0,elapsed:0,steps:0,held:0,end:0,last:performance.now()}
}
function lessonCanvas(i,auto=false){
 G.lesson=newLesson(i,auto&&pref.motion)
 return '<button class="rehearse" data-act="demoTap" aria-label="Cast '+heroes[i][1]+' in the lesson"><canvas id="demo" width="860" height="334"></canvas></button>'
}
function replayLesson(){
 G.lesson=newLesson(G.focus,false)
 demoFrame()
}
function restartShowcase(){
 G.lesson=newLesson(G.focus,true)
 demoFrame()
}
function toggleShowcase(){
 const a=G.lesson
 if(!a.auto)G.lesson=newLesson(a.i,true)
 else{a.paused=!a.paused;a.last=performance.now()}
 demoFrame()
}
function castDemo(a){
 if(!a.sim.activate(...a.taps[a.pressed].slice(1)))return
 a.pressed++;a.wait=0;a.held=0
 if(!a.silent)sound.effect({type:'ability',index:a.i})
}
function demoTap(){
 const a=G.lesson
 if(!a)return
 if(a.auto&&(a.paused||!a.wait))return toggleShowcase()
 if(a.wait){
  a.auto=false;a.paused=false;a.silent=false
  castDemo(a);demoFrame()
 }
}
// Keep time locally so opening the collection cannot consume a live throw,
// unlock a tutorial or contribute to the player's score.
function demoFrame(){
 const cv=$('demo'),a=G.lesson
 if(!cv||!a)return
 const control=$('showcaseControl')
 if(control){
  const label=!a.auto?'Watch demo':a.paused?'Play demo':'Pause demo'
  if(control.textContent!==label)control.textContent=label
 }
 if(a.paused||document.hidden)return
 const now=performance.now(),dt=clamp((now-a.last)/1000,0,.1)
 a.last=now;a.elapsed+=dt
 const {sim:s,i,arena,angle,power,taps}=a
 if(a.elapsed>.78&&!s.turn){
  s.launch(i,angle,power)
  if(!a.silent)sound.effect({type:'launch',index:i})
 }
 if(a.wait){
  a.held+=dt
  if(a.auto&&a.held>.46)castDemo(a)
 }else if(s.status==='flight'){
  a.steps+=dt*(pref.slow?30:42)
  while(a.steps>=1&&s.status==='flight'){
   if(s.tick===taps[a.pressed]?.[0]){a.wait=now;break}
   s.step();a.steps--
  }
 }
 for(const e of s.events.splice(0))if(e.type!=='points')arena.event(e)
 if(s.turn&&s.status!=='flight'){
  a.end+=dt
  a.steps+=dt*48
  while(a.steps>=1){s.settleDebris();a.steps--}
  if(a.end>1.32){G.lesson=newLesson(i,a.auto,a.auto);return}
 }
 const c=cv.getContext('2d'),bg=sky(G.chapter-1)
 c.save()
 // Match the battlefield painting while framing only this lesson's play area.
 if(bg.naturalWidth){
  const h=bg.naturalWidth*334/860
  c.drawImage(bg,0,(bg.naturalHeight-h)*.44,bg.naturalWidth,h,0,0,860,334)
 }
 else{c.fillStyle='#213042';c.fillRect(0,0,860,334)}
 c.fillStyle='#0d122a45';c.fillRect(0,0,860,334)
 const z=pref.motion?1+([7,10,12].includes(i)?.12:.3)*clamp((s.tick-6)/26,0,1):1
 c.translate(860,312);c.scale(z,z);c.translate(-860,-600)
 const pull=s.turn?0:power*(.5-.5*Math.cos(Math.PI*clamp((a.elapsed-.16)*2,0,1))),dir=angle*Math.PI/180
 const cradle=[150-145*pull*Math.cos(dir),467+145*pull*Math.sin(dir)]
 if(pull)for(const dot of s.preview(i,angle,power)){
  if(dot.x>640)break
  c.fillStyle='#fff8cf';c.strokeStyle='#2e1a36';c.lineWidth=2
  c.beginPath();c.arc(dot.x,dot.y,4,0,Math.PI*2);c.fill();c.stroke()
 }
 arena.draw(c,s,{...pref,dt,time:a.elapsed,selected:i,pull,cradle,head:drawHead})
 if(a.wait){
  const [,x,y]=taps[a.pressed]
  c.translate(x,y);c.lineWidth=4;c.strokeStyle='#ffe08a';c.shadowColor='#251322';c.shadowBlur=4
  c.beginPath();c.arc(0,0,32+(pref.motion?4*Math.cos(a.held*9):0),0,2*Math.PI);c.stroke()
  c.fillStyle='#fff6d4';c.beginPath();c.arc(0,0,6,0,2*Math.PI);c.fill()
 }
 c.restore()
 if(pref.motion&&a.end>1){
  c.fillStyle='rgba(8,15,32,'+Math.min(1,(a.end-1)/.32)+')'
  c.fillRect(0,0,cv.width,cv.height)
  return
 }
 const label=a.end?'Guard down':a.wait?(a.auto?'Cast now':a.pressed?'Tap again':'Tap the ring'):!a.auto?'Your turn':!s.turn?'Pull back':a.pressed?heroes[i][1]:'In flight'
 c.font='bold 27px sans';c.textBaseline='middle'
 c.fillStyle='#0d142de0';c.fillRect(0,0,c.measureText(label).width+42,49)
 c.fillStyle=a.wait?'#ffda7c':'#fff4d3';c.fillText(label,21,25)
}
