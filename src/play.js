const $=id=>document.getElementById(id), ui=$('ui'), world=$('world'), ctx=world.getContext('2d',{alpha:false})
const clamp=(x,l,h)=>Math.max(l,Math.min(h,x)),pad=n=>String(n).padStart(2,'0')
const scoreText=n=>n.toLocaleString('en-US'),chapterOf=n=>Math.floor(Math.min(n,77)/6)+1
// Authoring is a separate, volatile game. A normal profile never sees its writes.
const authoring=location.hash==='#authoring'
function activeSlot(){try{return [1,2,3].includes(+localStorage.getItem('smug.slot'))?+localStorage.getItem('smug.slot'):1}catch{return 1}}
const scratchSave=new Map()
let profile=authoring?new Profile(1,{getItem:k=>scratchSave.get(k)??null,setItem:(k,v)=>scratchSave.set(k,v)}):new Profile(activeSlot())
let data=profile.data,pref=data.settings
if(!profile._seen&&matchMedia('(prefers-reduced-motion:reduce)').matches)Object.assign(pref,{shake:false,flash:false,motion:false})
const G={scene:'home',chapter:12,time:0,anim:0,sim:null,angle:25,power:.94,mode:'campaign',map:1,focus:0,step:0,camera:{x:640,y:360,z:1},aiming:false,queuePage:0,fail:{},seq:0,run:0}
const frontier=()=>{let n=hunts.findIndex(l=>!data.records[l.id]);return n<0?hunts.length:n}
const total=(arr=hunts)=>arr.reduce((n,l)=>n+(data.records[l.id]?.moons||0),0)
// Gates check the player's best campaign moons. Preserve access when an
// older slot already contains a clear or a first visit in that chapter.
const moonGates={4:24,7:54,10:90,13:132}
function missingMoons(ch){
 const required=moonGates[ch],first=hunts[(ch-1)*6]
 if(authoring||!required||data.records[first.id]||data.tutorials.includes(first.id))return 0
 return Math.max(0,required-total())
}
const dateKey=()=>{let d=new Date();return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate())}
const classicFront=()=>{let n=levels.findIndex(l=>!data.records[l.id]);return n<0?208:n}
const unlocked=i=>authoring||joins[i]<=frontier()||unlocks[i]<=classicFront(), beat=i=>!!data.records[hunts[i].id]
const badges=[
 ['First dent','Win a campaign stage',()=>frontier()>0],
 ['Quiet paws','Leave two heads in reserve',()=>Object.values(data.records).some(r=>r.remaining>=2)],
 ['Moon collector','Collect 50 moons',()=>total()>=50],
 ['Bell keeper','Defeat Kamanue',()=>frontier()>=6],
 ['All aboard','Clear the Midnight Express',()=>frontier()>=36],
 ['Full house','Unlock every hero',()=>unlocked(12)],
 ['Master stroke','Win a mastery trial',()=>trials.some(l=>data.records[l.id])],
 ['Dawn patrol','Win three different dailies',()=>Object.keys(data.daily).length>=3],
 ['Second wind','Win two bosses in a rush',()=>data.challenges.rushCount>=2],
 ['Demolition crew','Chain five endless victories',()=>data.challenges.endlessCount>=5],
 ['Breakfast time','Bring back the sun',()=>frontier()===78],
 ['Perfect orbit','Collect all 234 moons',()=>total()===234]
]
let toastTimer
function toast(s,ms=2800){clearTimeout(toastTimer);$('toast').textContent=s;$('toast').classList.toggle('show',!!s);if(s)toastTimer=setTimeout(()=>toast(''),ms)}
function save(){profile.save();if(profile.warning)toast(profile.warning,6000)}
function choose(i){
 if(G.sim.status!=='ready'||G.sim.level.fixed||!G.sim.squad.includes(i)||G.replay)return
 if(G.selected!==i){
  const from=reserves(G.sim,G.anim).find(q=>q.i===i)
  if(from)G.hop={...from,start:G.anim}
  sound.effect({type:'pick',index:i})
 }
 G.suggested=null;G.beforeAssist=null;G.selected=i;G.queuePage=Math.floor([...new Set(G.sim.squad)].indexOf(i)/7);G.aiming=false;hud()
}
function available(l){
 if(!l)return false
 if(authoring)return true
 if(levels.includes(l))return levels.indexOf(l)<=classicFront()||l.chapter<=Math.floor(frontier()/6)
 if(!l.squad.every(unlocked))return false
 if(l.id==='practice')return true
 if(extras.includes(l))return frontier()>=(10+extras.indexOf(l))*6
 if(trials.includes(l))return unlocked(trials.indexOf(l))
 const n=hunts.indexOf(l)
 return n>=0&&n<=frontier()&&!missingMoons(l.chapter)
}
function enter(l,mode='campaign',preview=false,replay=null){
 if(!available(l)){
  const need=l&&missingMoons(l.chapter)
  return toast(need?'Earn '+need+' more '+(need===1?'moon':'moons')+' to open Chapter '+l.chapter+'.':'Finish the earlier stages first.')
 }
 if(!replay)enterFullscreen()
 G.openedChapter=null;G.repeatCoach=false;G.hop=null;G.manual=false;G.timed=null;G.level=l;G.mode=mode;G.chapter=l.chapter;G.sim=new Sim(l);G.arena=new Arena();G.selected=l.squad[0];G.index=hunts.indexOf(l)
 Object.assign(G,{assist:false,suggested:null,beforeAssist:null,aiming:false,drag:false,angle:25,power:.94,step:0,moves:[],shake:0,freeze:0,queuePage:0,elapsed:0,finish:0,active:0,coaching:false,prompt:null,replay,replayN:0,replayDelay:.62,breaking:0,hitCount:0,phaseLabel:'',reticle:null})
 G.camera={x:640,y:360,z:1};pointers.clear();toast('')
 if(preview&&!replay&&(l.stage===1||l.boss||joins.includes(G.index))&&!data.tutorials.includes(l.id))intro()
 else hud()
}
function retry(){
 if(G.scene==='results')return restartAttempt()
 if(G.scene==='play'||G.scene==='pause')askReset(false)
}
function restartAttempt(){if(G.mode==='rush'||G.mode==='endless'){G.seq=0;G.run=0;enter(G.series[0],G.mode)}else enter(G.level,G.mode,false,G.replay)}
function launch(i=G.selected,a=G.angle,p=G.power){
 if(!G.sim.launch(i,a,p))return false
 pulse(12);startCoaching(i)
 G.timed=null
 G.angle=a;G.power=p;G.active=i;G.moves.push({i,a,p,actions:[]});G.aiming=G.drag=false;G.reticle=null;G.queuePage=0;G.manual=false;G.camera={x:640,y:360,z:1};G.breaking=G.hitCount=0
 hud();return true
}
function activate(x=null,y=null){
 const s=G.sim
 if(s.activate(x,y)){pulse(8);G.coaching=false;G.prompt=null;G.moves.at(-1).actions.push([s.tick,x,y]);updateDock();return true}
 if(s.hero?.index===8&&s.hero.uses)toast('Move closer to a beam',900)
 return false
}
function finish(){
 let l=G.level,s=G.sim,won=s.status==='won'
 G.openedChapter=null;G.finish=1;G.old=data.records[l.id];G.won=won;G.earned=[];G.mastered=[];G.newHero=-1;G.moons=won?1+Number(s.score>=l.medals[1])+Number(s.score>=l.medals[2]):0
 if(G.replay)return
 if(!won){G.fail[l.id]=(G.fail[l.id]||0)+1;return}
 if(G.mode==='practice')return
 const score=s.score,remaining=s.squad.length,moons=G.moons,old=frontier()
 if(['campaign','classic','trial','extra'].includes(G.mode)){
  const r=G.old
  const gate=hunts[Math.ceil(old/6)*6],closed=gate&&!available(gate)
  data.records[l.id]={score,remaining,time:Math.round(G.elapsed*100)/100,moons,moves:G.moves}
  if(r){
   let q=data.records[l.id]
   if(r.score>score){q.moves=r.moves;q.score=r.score}
   q.moons=Math.max(moons,r.moons);q.remaining=Math.max(remaining,r.remaining);if(r.time>0)q.time=Math.min(r.time,q.time)
  }
  if(closed&&available(gate))G.openedChapter=gate.chapter
  if(frontier()>old)G.newHero=joins.indexOf(frontier())
 }
 if(G.mode==='daily')data.daily[G.date]=Math.max(data.daily[G.date]||0,score)
 if(['endless','rush'].includes(G.mode)){
  G.run+=score
  for(const [k,v] of [[G.mode,G.run],[G.mode+'Count',G.seq+1]])data.challenges[k]=Math.max(data.challenges[k]||0,v)
 }
 for(const m of G.moves)if(m.actions.length)data.mastery[m.i]+=1
 if(G.mode==='trial'&&!G.old)data.mastery[l.squad[0]]+=5
 G.mastered=[...new Set(G.moves.map(m=>m.i))].filter(i=>data.mastery[i]>=5&&!data.rewards.includes('star-'+i))
 for(const i of G.mastered)data.rewards.push('star-'+i)
 for(const [n,,check] of badges)if(check()&&!data.rewards.includes(n)){G.earned.push(n);data.rewards.push(n)}
 save()
}
function simulation(dt){
 const s=G.sim
 if(G.scene!=='play'||!s)return
 if(G.finish){G.finish-=dt;if(G.finish<=0){G.finish=0;results()}return}
 G.elapsed+=dt
 if(G.replay&&s.status==='ready'){
  if((G.replayDelay-=dt)>0)return
  const m=G.replay[G.replayN++]
  if(!m||!launch(m.i,m.a,m.p)){G.won=false;G.moons=0;G.newHero=-1;G.earned=[];G.mastered=[];results();return}
 }
 if(s.status!=='flight')return
 if(G.freeze>0){G.freeze-=dt;return}
 // Scale real time only. Keep fixed physics ticks and recorded input timing.
 const speed=G.replay||!s.hero?1:pref.slow?.5:.7
 G.step+=dt*60*speed
 while(G.step>=1&&s.status==='flight'){
  if(G.timed&&G.timed[0]===s.tick){activate(G.timed[1],G.timed[2]);G.timed=null}
  if(G.replay){const m=G.replay[G.replayN-1];for(const [tick,x,y] of m.actions)if(s.tick===tick)activate(x,y)}
  s.step();G.step--
  for(const e of s.events.splice(0)){
   G.arena.event(e);sound.effect(e)
   if(e.type==='break'){if(e.mat==='enemy'&&!G.hitCount++)pulse(16);G.breaking++;G.focusX=e.x;G.focusY=e.y}
   if(e.type==='impact'&&e.power>.7||e.type==='blast'){G.shake=e.type==='blast'?6:3;G.freeze=s.level.armor?0:pref.motion?.038:0}
   if(e.type==='phase')toast('Phase '+s.phase+'  ·  '+s.level.phases[s.phase-1].objective,2100)
  }
 }
 if(s.status==='ready'){G.suggested=null;G.beforeAssist=null;G.hop={start:G.anim,x:117,y:562};G.queuePage=0;G.selected=s.squad[0];G.replayDelay=.84;G.step=0;hud()}
 else if(s.status==='won'||s.status==='lost'){
  finish();updateDock()
  for(const b of ui.querySelectorAll('button'))b.disabled=true
 }
 else updateDock()
}
function zoom(z,x=640,y=360){
 let c=G.camera;G.manual=true
 let v=clamp(z,1,2.6)
 c.x+=(x-640)*(1/c.z-1/v);c.y+=(y-360)*(1/c.z-1/v);c.z=v;boundCamera()
}
function boundCamera(){
 let c=G.camera
 c.x=clamp(c.x,640/c.z,1280-640/c.z);c.y=clamp(c.y,360/c.z,720-360/c.z)
}
function drawPlay(c,dt){
 let s=G.sim,cam=G.camera,h=s.hero,ready=s.status==='ready',active=G.scene==='play',t=pref.motion?G.anim:0
 if(!G.manual&&active){
  let follow=h&&s.status==='flight'&&pref.motion,above=follow&&h.y<100
  if(G.breaking&&pref.motion&&s.status==='flight'&&!h&&G.focusX){
   const u=1-Math.exp(-dt*4)
   cam.x+=(clamp(G.focusX,560,740)-cam.x)*u
   cam.y+=(clamp(G.focusY,290,410)-cam.y)*u
  }
  let factor=1-Math.exp(-dt*(above?15:6)),z=above?Math.max(.54,585/(699-h.y)):follow?1.11:1
  cam.z+=(z-cam.z)*factor
  cam.x+=((follow?clamp(h.x+110,560,845):640)-cam.x)*factor
  cam.y+=((follow?clamp(h.y,210,385):360)-cam.y)*factor
  if(cam.z>=1)boundCamera();else{cam.x=640;cam.y=720-360/cam.z}
 }
 let shake=pref.motion&&pref.shake&&active?G.shake:0;G.shake*=Math.exp(-dt*14)
 c.save();c.translate(640-cam.x*cam.z+shake*Math.sin(t*157),360-cam.y*cam.z+shake*Math.cos(t*183));c.scale(cam.z,cam.z)
 const i=ready?G.selected:G.active,dir=G.angle*Math.PI/180,[sx,sy]=s.sling
 const p=G.aiming?G.power:0,cradle=[sx-p*145*Math.cos(dir),sy+p*145*Math.sin(dir)]
 if(ready&&G.hop&&pref.motion&&!G.aiming){
  const f=clamp((t-G.hop.start)/.26,0,1)
  cradle[0]=G.hop.x+(sx-G.hop.x)*f;cradle[1]=G.hop.y+(sy-G.hop.y)*f-86*Math.sin(Math.PI*f)
 }
 const assistance=G.assist?2:ready&&G.aiming&&(G.mode==="practice"?G.practice.aim:(G.repeatCoach||!familiarCat(i)?pref.aim:0))
 if(ready&&G.aiming&&assistance&&!(G.mode==='rush'&&G.hard)){
  const dots=s.preview(i,G.angle,G.power)
  for(let n=0;n<dots.length&&n<(assistance===1?11:30);n++){
   const d=dots[n];c.beginPath();c.arc(d.x,d.y,Math.max(3,6-n*.13),0,Math.PI*2);c.fillStyle='#fff6ca';c.fill();c.lineWidth=2;c.strokeStyle='#201c34';c.stroke()
  }
 }
 G.arena.draw(c,s,{view:G.view,time:t,dt:active?dt:0,selected:i,cradle,pull:p,contrast:pref.contrast,low:pref.low||G.light,motion:pref.motion,flash:pref.flash,cosmetic:data.cosmetics[i],head:drawHead})
 assistMarker(c,t)
 if(ready&&G.aiming){
  const suggested=G.assist&&G.suggested&&!G.suggested.manual
  c.fillStyle='#0a1327e8';c.fillRect(sx-105,sy-(suggested?204:175),210,suggested?71:42)
  if(suggested){
   c.font='21px sans';c.textAlign='center';c.fillStyle='#ffdb65'
   c.fillText('Suggested shot',sx,sy-179)
  }
  c.font='23px sans';c.textAlign='center';c.fillStyle=p===1?'#ffd276':'#fff4db';c.fillText(G.angle.toFixed(1)+'°    '+(100*p).toFixed(1)+'%',sx,sy-146)
 }
 if(ready&&!G.aiming&&!G.assist&&G.mode==='campaign'&&G.index===0&&!G.replay&&!G.moves.length&&!data.records['A01-01']&&!data.tutorials.some(key=>key.startsWith('cast-'))){
  c.strokeStyle='#fff1b4';c.lineWidth=5;c.lineJoin='round';c.lineCap='round';c.shadowColor='#241321';c.shadowBlur=5
  let k=15*Math.sin(t*4);c.beginPath();c.moveTo(sx-42+k,sy+22);c.lineTo(sx-106+k,sy+56);c.lineTo(sx-96+k,sy+33);c.moveTo(sx-106+k,sy+56);c.lineTo(sx-81+k,sy+60);c.stroke()
 }
 if((ready||s.status==='flight')&&!G.aiming){
  for(const q of reserves(s,t)){
   c.save();c.translate(q.x,q.y)
   c.fillStyle='#100e1ac9';c.beginPath();c.ellipse(0,q.floor-q.y,q.r,5,0,0,2*Math.PI);c.fill()
   c.strokeStyle=heroes[q.i][2];c.lineWidth=2;c.beginPath();c.arc(0,0,q.r+3,0,2*Math.PI);c.stroke()
   c.fillStyle='#0b1424b3';c.fill();drawHead(c,'hero',q.i,0,0,q.r,t,q.tilt);c.restore()
  }
 }
 const cue=G.prompt
 if(cue?.target){
  const {x,y}=cue.target,r=44+3*Math.sin(t*9)
  c.save();c.translate(x,y);c.strokeStyle='#fff6c0';c.lineWidth=4;c.shadowColor='#542011';c.shadowBlur=5
  for(let i=0;i<4;i++){c.rotate(Math.PI/2);c.beginPath();c.arc(0,0,r,-.4,.4);c.stroke();c.beginPath();c.moveTo(r-7,0);c.lineTo(r+6,0);c.stroke()}
  c.restore()
 }
 if(h&&h.uses&&G.reticle){let [x,y]=G.reticle;c.beginPath();c.arc(x,y,16,0,Math.PI*2);c.strokeStyle='white';c.lineWidth=3;c.stroke()}
 c.restore()
}

function pulse(ms){
 if(pref.haptics&&!G.replay&&G.scene==='play'&&!document.hidden)navigator.vibrate?.(ms)
}
