// Suggestions only set up a throw. Launches and casts use normal player input.
function playTools(){
 if(G.replay)return ''
 const svg=body=>'<svg viewBox="0 0 40 40" aria-hidden="true" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" fill="none">'+body+'</svg>'
 const cross=svg('<circle cx="20" cy="20" r="14"/><path d="M20 2v9m0 18v9M2 20h9m18 0h9"/><circle cx="20" cy="20" r="3" fill="currentColor"/>')
 const help=svg('<circle cx="20" cy="20" r="16"/><path d="M14 15a6 5.6 0 1 1 9 5q-3 1.5-3 4m0 5v.2"/>')
 return '<div class="playTools">'+
  (G.assist&&G.sim.status==='ready'?button('Launch','assistLaunch','assistLaunch'):'')+
  '<button data-act="assist" aria-pressed="'+!!G.assist+'">'+cross+'<span>Aim assist</span></button>'+
  '<button data-act="heroHelp" aria-label="Help for '+heroes[G.sim.status==='ready'?G.selected:G.active][0]+'">'+help+'<span>Help</span></button></div>'
}
function nextThrow(){
 const s=G.sim,i=G.selected,route=throwGuides[G.level.id],n=G.moves.length
 // A recorded route applies only to the exact same input history and lead.
 if(route?.[n]?.[0]===i&&G.moves.every((m,j)=>{
  const [hero,a,p,taps]=route[j]
  return m.i===hero&&m.a===a&&m.p===p&&JSON.stringify(m.actions)===JSON.stringify(taps)
 })){
  const [,angle,power,taps]=route[n]
  return {angle,power,taps}
 }
 // After a different shot, estimate a fresh trajectory to a surviving target.
 // Solve for velocity at whole ticks using the same discrete gravity as Sim.
 const [x,y]=s.sling
 const objects=s.items.filter(o=>!o.dead&&!o.shot&&o.mat!=='portal')
 const targets=objects.filter(o=>o.target&&!o.protect&&o.x>x)
 let best,cost=Infinity
 for(const target of targets){
  const dx=target.x-x,dy=target.y-y-([7,10].includes(i)?85:0)
  for(let t=12;t<=120;t+=2){
   const vx=dx*60/t,vy=dy*60/t-680*(t+1)/120
   const power=Math.hypot(vx,vy)/1000,angle=Math.atan2(-vy,vx)*180/Math.PI
   if(power>1||power<.15||angle< -55||angle>89)continue
   let score=t*.3+(1-power)*32
   if(score>=cost)continue
   for(let f=3;f<t;f+=3){
    const px=x+vx*f/60,py=y+vy*f/60+680*f*(f+1)/7200
    if(py<65)score+=8
    for(const o of objects){
     if(o===target||Math.abs(o.x-px)>o.w/2+19||Math.abs(o.y-py)>o.h/2+19)continue
     score+=o.protect?300:o.mat==='ground'?100:o.target?0:3
    }
    if(score>=cost)break
   }
   if(score<cost){best={angle,power,target};cost=score}
  }
 }
 return best||{angle:25,power:.94}
}
function refreshAssist(){
 if(!G.assist||G.replay||G.sim.status!=='ready'||G.suggested)return
 G.beforeAssist={angle:G.angle,power:G.power,aiming:G.aiming}
 const shot=G.suggested=nextThrow()
 G.angle=shot.angle;G.power=shot.power;G.aiming=true;G.hop=null
 resetCamera()
}
function toggleAssist(){
 if(G.scene!=='play'||G.replay||G.finish)return
 if(G.mode==='rush'&&G.hard)return toast('No dots run · '+G.level.hint)
 G.assist=!G.assist
 if(G.sim.status==='ready'){
  if(!G.assist&&G.suggested&&!G.suggested.manual)Object.assign(G,G.beforeAssist)
  G.suggested=null
 }else{
  G.coaching=G.assist
  G.prompt=null
 }
 hud()
}
function assistMarker(c,t){
 if(!G.assist||G.replay)return
 const s=G.sim,ready=s.status==='ready',shot=G.suggested
 const tap=shot?.taps?.[ready?0:G.moves.at(-1)?.actions.length]
 const point=tap&&Number.isFinite(tap[1])&&Number.isFinite(tap[2])?{x:tap[1],y:tap[2]}:shot?.target
 if(!point||(!ready&&(!s.hero?.uses||s.hero.dead))||G.drag)return
 c.save()
 c.translate(point.x,point.y)
 c.strokeStyle='#ffdb65';c.lineWidth=4;c.shadowColor='#291328';c.shadowBlur=5
 const r=32+2*Math.sin(t*6)
 for(let j=0;j<4;j++){
  c.rotate(Math.PI/2)
  c.beginPath();c.arc(0,0,r,-.55,.55);c.moveTo(r-8,0);c.lineTo(r+8,0);c.stroke()
 }
 c.restore()
}
