const pointers=new Map(),skies=pack.bg.map(src=>{const im=new Image();im.src=src;return im})
function fit(){
 const el=$('stage'),scale=Math.min(innerWidth/1280,innerHeight/720)
 el.style.transform='scale('+scale+')';el.style.left=(innerWidth-1280*scale)/2+'px';el.style.top=(innerHeight-720*scale)/2+'px'
}
addEventListener('resize',fit);fit()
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
world.onpointerdown=e=>{
 if(G.scene!=='play'||G.finish||e.button!==0||pointers.size)return
 sound.init()
 const [x,y]=point(e),s=G.sim
 if(s.status==='flight'){activate(x,y);return}
 if(s.status!=='ready'||Math.hypot(s.sling[0]-x,s.sling[1]-y)>78)return
 pointers.set(e.pointerId,true);world.setPointerCapture(e.pointerId);G.drag=true;sound.effect({type:'pull'})
}
world.onpointermove=e=>{if(pointers.has(e.pointerId))pull(e)}
world.onpointerup=e=>{
 if(!pointers.delete(e.pointerId))return
 pull(e);G.drag=false
 if(G.aiming)launch()
}
world.onpointercancel=world.onlostpointercapture=e=>{if(pointers.delete(e.pointerId))G.aiming=G.drag=false}
document.addEventListener('keydown',e=>{
 if($('cat-studio')?.open)return
 const k=e.key
 if(G.scene!=='play'){if(k==='Escape')G.scene==='pause'?hud():home();return}
 if(G.finish)return
 if(e.target.tagName==='BUTTON'&&(k==='Enter'||k===' ')&&e.target.matches(':focus-visible'))return
 sound.init()
 if(k==='Escape'){
  if(G.aiming||G.drag){pointers.clear();G.aiming=G.drag=false}else pause()
 }else if(k==='r'||k==='R')retry()
 else if(k===' ')activate()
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
document.addEventListener('visibilitychange',()=>{if(document.hidden&&G.scene==='play'&&!G.finish)pause()})
let last=0
function frame(now){
 const dt=Math.min(.08,(now-last)/1000);last=now
 if(G.scene!=='pause'&&pref.motion)G.anim+=dt
 if(G.scene!=='pause'&&pref.motion&&now-(G.paintTime||0)>(pref.low?125:50)){
  G.paintTime=now;paintHeads()
 }
 simulation(dt)
 const scene=G.scene,arena=['play','results','pause'].includes(scene)
 drawSky(ctx,skies[G.chapter-1],{chapter:G.chapter,stage:arena?G.level.stage:1,phase:arena?G.sim.phase:1,time:G.anim,motion:pref.motion,menu:!arena,flash:pref.flash,low:pref.low})
 if(arena)drawPlay(ctx,dt)
 else if(scene==='home'){
  const g=ctx.createLinearGradient(0,0,950,0);g.addColorStop(0,'#05122aea');g.addColorStop(.52,'#061629be');g.addColorStop(1,'#04112500');ctx.fillStyle=g;ctx.fillRect(0,0,1280,720)
  const i=G.titleHero??0,y=290+8*Math.sin(G.anim*2)
  signature(ctx,i,917,y,119,G.anim,pref)
  drawHead(ctx,'hero',i,917,y,119,G.anim,-.09)
 }
 requestAnimationFrame(frame)
}
Promise.all([art.hero.decode(),art.demon.decode(),demonsReady,portraitsReady,document.fonts.ready,...skies.map(s=>s.decode())]).then(()=>{
 $('loading').remove();home();if(profile.warning)toast(profile.warning,5000);requestAnimationFrame(frame)
}).catch(err=>{console.error(err);$('loading').textContent='An asset failed to load. Rebuild the game.'})
