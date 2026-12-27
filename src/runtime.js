const pointers=new Map(),paintings=new Map()
// Pin the title painting and retain the two most recently used chapters.
// A new backdrop is optional until decoded. Keep drawing the previous one.
function sky(index,revisit=false){
 let im=paintings.get(index)
 if(!im||revisit&&im.failed){
  im=new Image()
  im.decoding='async'
  im.src=mediaURL(pack.bg[index])
  im.loaded=im.decode().then(()=>{im.ready=true},err=>{im.failed=true;throw err})
  im.loaded.catch(()=>{}) // optional chapter paintings may fail while offline
 }
 if(revisit||!paintings.has(index)){
  paintings.delete(index)
  paintings.set(index,im)
  if(paintings.size>(navigator.deviceMemory<=2?2:3))paintings.delete([...paintings.keys()].find(k=>k!==11))
 }
 return im
}
function mediaURL(file){
 return pack.hosted?file:document.getElementById('media-'+file).textContent
}
let assetVisit=0
// Menus remain interactive while portraits arrive. Only entering live play
// requires every combatant to be ready. An older request may fill the cache
// but cannot paint or interrupt a screen the player opened in the meantime.
function sceneAssets(done,workshop=false){
 if(!pack.hosted)return done()
 const visit=++assetVisit,note=$('assetNote')
 note.hidden=true
 note.onclick=null
 G.loading=ui.inert=false
 sky(G.chapter-1,true)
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
 const cast=workshop||G.scene==='practice'?[...heroes.keys()]:
  Array.from(ui.querySelectorAll('[data-head="hero"]'),el=>+el.dataset.index)
 if(G.scene==='home')cast.push(...titleCast(G.titleHero))
 if($('demo')&&G.lesson)cast.push(G.lesson.i)
 if(level&&['intro','play','prepare'].includes(G.scene))cast.push(...level.squad)
 const jobs=[loadDemons(ids),loadHeroes(cast)].filter(Boolean)
 const heads=jobs.length?Promise.all(jobs):null
 if(!heads)return done()
 const arena=G.scene==='play'
 G.loading=ui.inert=arena
 if(!arena&&!workshop)paintHeads()
 const slow=setTimeout(()=>{
  if(visit!==assetVisit||!arena&&!workshop)return
  note.textContent='Loading portraits… '+gameTip()
  note.hidden=false
 },450)
 heads.then(()=>{
  clearTimeout(slow)
  if(visit!==assetVisit)return
  note.hidden=true
  G.loading=ui.inert=false
  for(const cv of ui.querySelectorAll('[data-head]'))cv.painted=false
  done()
 },()=>{
  clearTimeout(slow)
  if(visit!==assetVisit)return
  note.hidden=false
  note.innerHTML='A portrait could not load.'+row(button('Home','home'),button('Retry','retry','prime'))
  note.onclick=e=>{
   const action=e.target.closest('button')?.dataset.act
   if(action==='home')home()
   if(action==='retry')sceneAssets(done,workshop)
  }
 })
}
const isWideMenu=scene=>['home','map','select'].includes(scene)
const portraitScreen=matchMedia('(orientation: portrait)')
// Keep the board inside the safe rectangle and continue the painted world
// to every edge of the viewport, including under camera cutouts.
const arenaScene=scene=>['play','results','pause','plan','restart','heroHelp'].includes(scene)
function fit(){
 const el=$('stage'),b=getComputedStyle(document.body)
 const l=parseFloat(b.paddingLeft),r=parseFloat(b.paddingRight),u=parseFloat(b.paddingTop),d=parseFloat(b.paddingBottom)
 const w=Math.max(1,innerWidth-l-r),h=Math.max(1,innerHeight-u-d)
 const title=isWideMenu(G.scene)
 const scale=Math.min(w/1280,h/720)
 const width=title?clamp(w/scale,1280,1720):1280
 const height=title?clamp(h/scale,720,1000):720
 const extraX=Math.max(0,(w/scale-width)/2),extraY=Math.max(0,h/scale-height)
 const x=l/scale+extraX,y=u/scale+extraY*(arenaScene(G.scene)?1:.5)
 G.view={x,y,extraX,extraY,scale}
 el.classList.toggle('wideTitle',title)
 el.inert=portraitScreen.matches
 el.style.width=width+'px';el.style.height=height+'px'
 el.style.transform='scale('+scale+')'
 el.style.left=x*scale+'px';el.style.top=y*scale+'px'
 el.style.setProperty('--side-space',extraX+'px')
 el.style.setProperty('--sky-space',extraY+'px')
 const cw=portraitScreen.matches?1280:Math.ceil(innerWidth/scale)
 const ch=portraitScreen.matches?720:Math.ceil(innerHeight/scale)
 if(world.width!==cw)world.width=cw
 if(world.height!==ch)world.height=ch
 Object.assign(world.style,{left:-x+'px',top:-y+'px',width:cw+'px',height:ch+'px'})
}
function resizeStage(){
 pointers.clear();G.drag=G.aiming=false;fit()
 if(portraitScreen.matches&&!G.loading&&G.scene==='play'&&!G.finish)pause()
}
addEventListener('resize',resizeStage)
portraitScreen.addEventListener('change',resizeStage)
fit()
function point(e){
 const [x,y]=local(e),c=G.camera
 return [c.x+(x-640)/c.z,c.y+(y-360)/c.z]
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
const local=e=>{
 const b=$('stage').getBoundingClientRect()
 return [(e.clientX-b.left)/G.view.scale,(e.clientY-b.top)/G.view.scale]
}
function pinch(){
 const [[x,y],[a,b]]=[...pointers.values()]
 return {x:(x+a)/2,y:(y+b)/2,d:Math.max(1,Math.hypot(a-x,b-y))}
}
function pan(dx,dy){
 const c=G.camera;c.x-=dx/c.z;c.y-=dy/c.z;boundCamera()
}
world.oncontextmenu=e=>e.preventDefault()
if(desktopWindow){
 // A second mouse button during a left drag fires mousedown, not pointerdown.
 world.addEventListener('mousedown',e=>{
  if(e.button===0||G.loading||G.scene!=='play'||G.replay||G.finish)return
  e.preventDefault()
  if(e.button===1){resetCamera();updateDock();return}
  if(e.button!==2)return
  if(G.drag||G.aiming){
   G.gesture=null;G.drag=G.aiming=false
   for(const id of pointers.keys())if(world.hasPointerCapture(id))world.releasePointerCapture(id)
   pointers.clear()
  }else if(G.sim.status==='flight'&&!pointers.size)activate(...point(e))
 })
}
world.onwheel=e=>{
 if(G.loading||G.scene!=='play'||G.drag||G.replay)return
 e.preventDefault();zoom(G.camera.z*Math.exp(-e.deltaY*.0014),...local(e))
 if(G.camera.z<=1)resetCamera()
 updateDock()
}
world.onpointerdown=e=>{
 if(G.loading||G.scene!=='play'||G.replay||G.finish||e.button!==0||pointers.size>=2)return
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
// Use native Tab navigation for form fields, and shortcuts on game screens.
function desktopMenu(e,key){
 if(key==='Escape'){backInGame();return true}
 if(e.target.matches?.('input,select,textarea'))return false
 const options=[...ui.querySelectorAll('button:enabled,input:enabled:not([hidden]),select:enabled')]
 const focused=options.indexOf(document.activeElement)
 const primary=ui.querySelector('.current:enabled,.here:enabled')||ui.querySelector('.prime:enabled')||options[0]
 if(key==='Enter'&&focused<0){primary?.click();return true}
 if(!key.startsWith('Arrow')||!options.length)return false
 const step=key==='ArrowRight'||key==='ArrowDown'?1:-1
 const target=focused<0?primary:options[(focused+step+options.length)%options.length]
 target.focus()
 return true
}
document.addEventListener('keydown',e=>{
 if(desktopWindow&&e.key==='F11'){e.preventDefault();if(!e.repeat)fullscreen();return}
 if($('loading')||portraitScreen.matches||G.loading||$('cat-studio')?.open)return
 let k=e.key
 if(desktopWindow){
  if(e.ctrlKey||e.metaKey||e.altKey)return
  if(e.repeat&&['enter',' ','escape','f1','h','r','p','q','e'].includes(k.toLowerCase())){e.preventDefault();return}
  if(k==='F1'){
   e.preventDefault()
   if(G.scene==='pcControls')closeControls()
   else pcControls()
   return
  }
  if(G.scene!=='play'){
   if(desktopMenu(e,k))e.preventDefault()
   return
  }
  k=({KeyW:'ArrowUp',KeyS:'ArrowDown',KeyA:'ArrowLeft',KeyD:'ArrowRight'})[e.code]||k
 }
 if(k==='Escape'&&['restart','eraseSlot'].includes(G.scene))return cancelReset()
 if(G.scene!=='play'){if(k==='Escape')(['pause','plan','prepare','timing','heroHelp'].includes(G.scene)?hud():G.scene==='intro'?begin():home());return}
 if(G.finish)return
 if(e.repeat&&['Enter',' ','r','R'].includes(k)){e.preventDefault();return}
 if(G.replay&&k!=='Escape'&&k!=='r')return
 if(e.target.tagName==='BUTTON'&&(k==='Enter'||k===' ')&&e.target.matches(':focus-visible'))return
 sound.init()
 if(k==='Escape'){
  if(G.manual){resetCamera()}
  else if(G.aiming||G.drag){pointers.clear();G.aiming=G.drag=false}else pause()
 }else if(k==='r'||k==='R')retry()
 else if(k.toLowerCase()==='h')heroHelp()
 else if(k===' ')activate(...(G.reticle||[]))
 else if(k==='+'||k==='=')zoom(G.camera.z+.3)
 else if(k==='-')zoom(G.camera.z-.3)
 else if(k==='0')resetCamera()
 else if(k.toLowerCase()==='p'&&G.sim.status==='ready')planner()
 else if(k.startsWith('Arrow')&&G.sim.status==='flight'){
  const [x,y]=G.reticle||[850,375],n=e.shiftKey?5:40
  G.reticle=[clamp(x+(k==='ArrowRight'?n:k==='ArrowLeft'?-n:0),0,1280),clamp(y+(k==='ArrowDown'?n:k==='ArrowUp'?-n:0),0,720)]
 }
 else if(desktopWindow&&['KeyQ','KeyE'].includes(e.code)&&!G.drag&&G.sim.status==='ready'){
  const choices=[...new Set(G.sim.squad)],step=e.code==='KeyQ'?-1:1
  if(choices.length)choose(choices[(choices.indexOf(G.selected)+step+choices.length)%choices.length])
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
// Keep the trio proportional when the menu extends across a wide phone.
function drawTitle(){
 const surface=$('castArt')
 if(!surface)return
 const c=surface.getContext('2d'),t=pref.motion?G.anim:0
 const [main,...flanks]=titleCast(G.titleHero)
 c.clearRect(0,0,surface.width,surface.height)
 const pose=(i,x,y,r,tilt,beat)=>{
  const bob=pref.motion?Math.sin(t*1.8+beat):0
  y+=bob*7
  c.save()
  c.translate(x,y);c.rotate(tilt+.025*bob)
  signature(c,i,0,0,r*.84,t,{...pref,quiet:beat!==0})
  drawHead(c,'hero',i,0,0,r,t)
  c.restore()
 }
 pose(flanks[0],152,354,86,-.19,2)
 pose(flanks[1],545,351,84,.18,4)
 pose(main,348,226,128,-.06,0)
}
function frame(now){
 if(document.hidden||portraitScreen.matches||G.loading){last=now;return requestAnimationFrame(frame)}
 if(pref.low&&now-last<32)return requestAnimationFrame(frame)
 if(!pref.low&&G.scene==='play'&&last){
  G.debt=clamp((G.debt||0)+(now-last>30?2:-1),0,70)
  if(G.debt>=60)G.light=true
  if(!G.debt)G.light=false
 }
 controller(now)
 if(G.loading)return requestAnimationFrame(frame)
 const dt=Math.min(.08,(now-last)/1000);last=now
 // Limit decorative work on waiting screens without throttling controls
 // or the fixed-step accumulator during a shot.
 if(!['pause','plan','heroHelp'].includes(G.scene)&&pref.motion)G.anim+=dt
 const quiet=G.scene!=='play'
 const interval=G.lesson&&!G.lesson.paused?32:!pref.motion||['pause','plan','restart'].includes(G.scene)?250:G.scene==='home'?40:65
 if(quiet&&now-(G.lastScenePaint||0)<interval&&ui.firstChild===G.lastScreen)return requestAnimationFrame(frame)
 G.lastScreen=ui.firstChild;G.lastScenePaint=now
 if(G.scene!=='pause'&&pref.motion&&now-(G.paintTime||0)>(pref.low?125:50)){
  G.paintTime=now;paintHeads()
 }
 if($('demo'))demoFrame()
 simulation(dt)
 const scene=G.scene,arena=arenaScene(scene)
 const backdrop=sky(G.chapter-1)
 if(backdrop.ready)G.currentSky=backdrop
 const cover=Math.max(world.width/1280,world.height/720)
 ctx.setTransform(cover,0,0,cover,(world.width-1280*cover)/2,(world.height-720*cover)*.35)
 drawSky(ctx,G.currentSky||sky(11),{chapter:G.chapter,stage:arena?(G.level.boss?16:G.level.stage):1,phase:arena?G.sim.phase:1,time:G.anim,motion:pref.motion,panX:arena?(G.camera.x-300)/680:.5,panY:arena?G.camera.y/720:.5,menu:!arena,flash:pref.flash,low:pref.low||G.light})
 ctx.setTransform(1,0,0,1,G.view.x,G.view.y)
 if(arena)drawPlay(ctx,dt)
 else if(scene==='home')drawTitle()
 requestAnimationFrame(frame)
}
function titleCast(main){
 return [main,...[1,3,2,0].filter(i=>i!==main).slice(0,2)]
}
