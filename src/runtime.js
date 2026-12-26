const pointers=new Map(),paintings=new Map()
function sky(index){
 if(!paintings.has(index)){
  const im=new Image();im.src=pack.bg[index]
  paintings.set(index,im)
  if(paintings.size>3)paintings.delete(paintings.keys().next().value)
 }
 return paintings.get(index)
}
// Keep the first frame of a hosted encounter covered until its actors and
// scenery are ready. Unchanged scenes (including retries) stay synchronous.
function sceneAssets(done,workshop=false){
 if(!pack.hosted)return done()
 const ids=workshop?[...foes.keys()]:Array.from(ui.querySelectorAll('[data-head="boss"]'),el=>+el.dataset.index)
 if($('demo'))ids.push(2)
 const level=G.level
 if(level&&['intro','play','prepare'].includes(G.scene)){
  ids.push(0)
  if(level.id==='extra-0'||level.id==='extra-1')ids.push(level.id==='extra-0'?14:15)
  else{
   for(const phase of level.phases)for(const o of phase.objects){
    if(o.mat==='enemy')ids.push(o.index??level.foeIndex??(level.chapter-1))
   }
   if(!level.armor&&level.chapter===7)ids.push(13)
  }
 }
 const tasks=[],heads=loadDemons(ids),bg=sky(G.chapter-1)
 if(heads)tasks.push(heads)
 if(!bg.complete||!bg.naturalWidth)tasks.push(bg.decode())
 if(!tasks.length)return done()
 const blocker=document.createElement('div')
 blocker.id='loading';blocker.setAttribute('role','status')
 blocker.textContent='Painting the moon…'
 $('stage').append(blocker);ui.inert=true;G.loading=true
 const close=()=>{blocker.remove();ui.inert=false;G.loading=false}
 Promise.all(tasks).then(()=>{
  close()
  if($('demo'))G.lesson.start=performance.now()
  done()
 },()=>{
  if(!bg.naturalWidth)paintings.delete(G.chapter-1)
  blocker.innerHTML='<div>Could not load the artwork.'+row(button('Home','home'),button('Retry','retry','prime'))+'</div>'
  blocker.onclick=e=>{
   const action=e.target.closest('button')?.dataset.act
   if(!action)return
   close()
   if(action==='home')home()
   else sceneAssets(done,workshop)
  }
 })
}
function fit(){
 const el=$('stage'),b=getComputedStyle(document.body)
 const l=parseFloat(b.paddingLeft),r=parseFloat(b.paddingRight),u=parseFloat(b.paddingTop),d=parseFloat(b.paddingBottom)
 const scale=Math.min((innerWidth-l-r)/1280,(innerHeight-u-d)/720)
 el.style.transform='scale('+scale+')';el.style.left=(innerWidth+l-r-1280*scale)/2+'px';el.style.top=(innerHeight+u-d-720*scale)/2+'px'
}
addEventListener('resize',()=>{pointers.clear();G.aiming=G.drag=false;fit()});fit()
function point(e){
 const b=world.getBoundingClientRect(),c=G.camera
 return [c.x+((e.clientX-b.left)*1280/b.width-640)/c.z,c.y+((e.clientY-b.top)*720/b.height-360)/c.z]
}
function pull(e){
 const [x,y]=point(e),[sx,sy]=G.sim.sling
 G.power=clamp(Math.hypot(sx-x,y-sy)/145,0,1)
 G.angle=clamp(Math.atan2(y-sy,sx-x)*180/Math.PI,-55,89)
 G.aiming=sx>x&&G.power>.09
}
function resetCamera(){
 G.manual=false;G.camera={x:640,y:360,z:1}
}
const local=e=>{const b=world.getBoundingClientRect();return [(e.clientX-b.left)*1280/b.width,(e.clientY-b.top)*720/b.height]}
function pinch(){
 const [[x,y],[a,b]]=[...pointers.values()]
 return {x:(x+a)/2,y:(y+b)/2,d:Math.max(1,Math.hypot(a-x,b-y))}
}
function pan(dx,dy){
 const c=G.camera;c.x-=dx/c.z;c.y-=dy/c.z;boundCamera()
}
world.oncontextmenu=e=>e.preventDefault()
world.onwheel=e=>{
 if(G.scene!=='play'||G.drag||G.replay)return
 e.preventDefault();zoom(G.camera.z*Math.exp(-e.deltaY*.0014),...local(e))
 if(G.camera.z<=1)resetCamera()
 updateDock()
}
world.onpointerdown=e=>{
 if(G.scene!=='play'||G.replay||G.finish||e.button!==0||pointers.size>=2)return
 sound.init()
 const [x,y]=point(e),s=G.sim
 pointers.set(e.pointerId,local(e));world.setPointerCapture(e.pointerId)
 if(pointers.size===2){G.gesture='pinch';G.drag=G.aiming=false;return}
 G.origin=local(e);G.gesture='pan'
 if(s.status==='flight'){G.gesture='cast';return}
 if(s.status==='ready'){const q=reserves(s,pref.motion?G.anim:0).find(q=>Math.hypot(x-q.x,y-q.y)<q.r+9);if(q){choose(q.i);return}}
 if(s.status!=='ready'||Math.hypot(s.sling[0]-x,s.sling[1]-y)>76)return
 G.gesture='pull';G.drag=true;sound.effect({type:'pull'})
}
world.onpointermove=e=>{
 const prev=pointers.get(e.pointerId)
 if(!prev)return
 const old=pointers.size===2?pinch():null
 const pos=local(e);pointers.set(e.pointerId,pos)
 if(old){
  const cur=pinch();zoom(G.camera.z*cur.d/old.d,old.x,old.y);pan(cur.x-old.x,cur.y-old.y)
 }else if(G.gesture==='pull')pull(e)
 else if(G.gesture==='pan'&&G.manual)pan(pos[0]-prev[0],pos[1]-prev[1])
 else if(G.gesture==='cast'&&Math.hypot(pos[0]-G.origin[0],pos[1]-G.origin[1])>18)G.gesture='pan'
}
world.onpointerup=e=>{
 if(!pointers.delete(e.pointerId)||G.scene!=='play')return
 const mode=G.gesture;G.gesture=null
 if(mode==='cast'&&G.sim.status==='flight')activate(...point(e))
 if(mode==='pull'){
  pull(e);G.drag=false
  if(G.aiming)launch()
 }
 if(G.manual&&G.camera.z===1)resetCamera()
}
world.onpointercancel=world.onlostpointercapture=e=>{if(pointers.delete(e.pointerId)){G.gesture=null;G.aiming=G.drag=false}}
document.addEventListener('keydown',e=>{
 if(G.loading||$('cat-studio')?.open)return
 const k=e.key
 if(G.scene!=='play'){if(k==='Escape')(['pause','plan','prepare','timing'].includes(G.scene)?hud():G.scene==='intro'?begin():home());return}
 if(G.finish)return
 if(e.repeat&&['Enter',' ','r','R'].includes(k)){e.preventDefault();return}
 if(G.replay&&k!=='Escape'&&k!=='r')return
 if(e.target.tagName==='BUTTON'&&(k==='Enter'||k===' ')&&e.target.matches(':focus-visible'))return
 sound.init()
 if(k==='Escape'){
  if(G.manual){resetCamera()}else if(G.aiming||G.drag){pointers.clear();G.aiming=G.drag=false}else pause()
 }else if(k==='r'||k==='R')retry()
 else if(k===' ')activate(...(G.reticle||[]))
 else if(k==='+'||k==='=')zoom(G.camera.z+.3)
 else if(k==='-')zoom(G.camera.z-.3)
 else if(k==='0')resetCamera()
 else if(k.toLowerCase()==='p'&&G.sim.status==='ready')planner()
 else if(k.startsWith('Arrow')&&G.sim.status==='flight'){
  const [x,y]=G.reticle||[850,375],n=e.shiftKey?5:40
  G.reticle=[clamp(x+(k==='ArrowRight'?n:k==='ArrowLeft'?-n:0),0,1280),clamp(y+(k==='ArrowDown'?n:k==='ArrowUp'?-n:0),0,720)]
 }
 else if(k==='Enter'&&!G.drag)launch()
 else if(k.startsWith('Arrow')&&G.sim.status==='ready'){
  G.aiming=true
  const a=e.shiftKey?.1:1,p=e.shiftKey?.001:.01
  G.angle=clamp(G.angle+(k==='ArrowUp'?a:k==='ArrowDown'?-a:0),-55,89)
  G.power=clamp(G.power+(k==='ArrowRight'?p:k==='ArrowLeft'?-p:0),.01,1)
 }else if(/^[1-9]$/.test(k))choose([...new Set(G.sim.squad)][+k-1])
 else return
 e.preventDefault()
})
document.addEventListener('visibilitychange',()=>{if(document.hidden&&!G.loading&&G.scene==='play'&&!G.finish)pause()})
addEventListener('blur',()=>{if(!G.loading&&G.scene==='play'&&!G.finish)pause()})
let last=0,lastPad=0,previousButtons=[]
function controller(now){
 let pad
 try{pad=navigator.getGamepads?.()[0]}catch{return}
 if(!pad||$('cat-studio')?.open)return
 const pressed=pad.buttons.map(b=>b.pressed),key=['ArrowUp','ArrowDown','ArrowLeft','ArrowRight']
 const nav=G.scene!=='play',buttons=[...ui.querySelectorAll('button:enabled,select,input:not([hidden])')]
 for(let j of [0,1,2,4,5,9,12,13,14,15]){
  if(!pressed[j]||previousButtons[j]&&(j<12||now-lastPad<130))continue
  lastPad=now
  if((j===4||j===5)&&!nav){
   const choices=[...new Set(G.sim.squad)]
   if(!G.finish)choose(choices[(choices.indexOf(G.selected)+(j===4?-1:1)+choices.length)%choices.length])
  }else if(j===4||j===5)continue
  else if(j>=12&&nav){
   let direction=j===12||j===14?-1:1
   buttons[(buttons.indexOf(document.activeElement)+direction+buttons.length)%buttons.length]?.focus()
  }else if(j===0&&nav)(buttons.includes(document.activeElement)?document.activeElement:ui.querySelector('.prime:enabled')||buttons[0])?.click()
  else document.dispatchEvent(new KeyboardEvent('keydown',{key:j>=12?key[j-12]:j===0?'Enter':j===2?' ':'Escape'}))
 }
 previousButtons=pressed
}
function frame(now){
 if(G.loading||pref.low&&now-last<32)return requestAnimationFrame(frame)
 if(!pref.low&&G.scene==='play'&&last){
  G.debt=clamp((G.debt||0)+(now-last>30?2:-1),0,70)
  if(G.debt>=60)G.light=true
  if(!G.debt)G.light=false
 }
 controller(now)
 const dt=Math.min(.08,(now-last)/1000);last=now
 // Limit decorative work on waiting screens without throttling controls
 // or the fixed-step accumulator during a shot.
 if(!['pause','plan'].includes(G.scene)&&pref.motion)G.anim+=dt
 const quiet=G.scene!=='play'
 if(quiet&&now-(G.lastScenePaint||0)<32&&ui.firstChild===G.lastScreen)return requestAnimationFrame(frame)
 G.lastScreen=ui.firstChild;G.lastScenePaint=now
 if(G.scene!=='pause'&&pref.motion&&now-(G.paintTime||0)>(pref.low?125:50)){
  G.paintTime=now;paintHeads();demoFrame()
 }
 if(!pref.motion&&$('demo'))demoFrame()
 simulation(dt)
 const scene=G.scene,arena=['play','results','pause','plan'].includes(scene)
 const backdrop=sky(G.chapter-1)
 if(backdrop.complete&&backdrop.naturalWidth)G.currentSky=backdrop
 drawSky(ctx,G.currentSky||sky(11),{chapter:G.chapter,stage:arena?(G.level.boss?16:G.level.stage):1,phase:arena?G.sim.phase:1,time:G.anim,motion:pref.motion,panX:arena?(G.camera.x-300)/680:.5,panY:arena?G.camera.y/720:.5,menu:!arena,flash:pref.flash,low:pref.low||G.light})
 if(arena)drawPlay(ctx,dt)
 else if(scene==='home'){
  const g=ctx.createLinearGradient(0,0,950,0);g.addColorStop(0,'#05122aea');g.addColorStop(.52,'#061629be');g.addColorStop(1,'#04112500');ctx.fillStyle=g;ctx.fillRect(0,0,1280,720)
  const i=G.titleHero??0,y=290+8*Math.sin(G.anim*2)
  signature(ctx,i,917,y,119,G.anim,pref)
  drawHead(ctx,'hero',i,917,y,119,G.anim,-.09)
 }
 requestAnimationFrame(frame)
}
Promise.all([art.hero.decode(),demonsReady,portraitsReady,document.fonts.ready,sky(11).decode()]).then(()=>{
 $('loading').remove();home();if(profile.warning)toast(profile.warning,5000);requestAnimationFrame(frame)
}).catch(err=>{console.error(err);$('loading').innerHTML='<div>Could not load the artwork.'+row(button('Retry','retry','prime'))+'</div>'
 $('loading').querySelector('button').onclick=()=>location.reload()})
