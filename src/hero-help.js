// Help only reads the current position. It never changes the player’s aim.
function nextThrow(){
 const s=G.sim,i=G.selected,route=throwGuides[G.level.id],n=G.moves.length
 // A recorded route applies only to the exact same input history and lead.
 if(route?.[n]?.[0]===i&&G.moves.every((m,j)=>{
  const [hero,a,p,taps]=route[j]
  return m.i===hero&&m.a===a&&m.p===p&&JSON.stringify(m.actions)===JSON.stringify(taps)
 })){
  const [,angle,power]=route[n]
  return {angle,power}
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
   if(score<cost){best={angle,power};cost=score}
  }
 }
 return best
}

// Read the live throw without starting a lesson or advancing the simulation.
function heroHelp(){
 const s=G.sim
 if(G.scene!=='play'||!s||G.replay||G.finish)return
 for(const id of pointers.keys())if(world.hasPointerCapture(id))world.releasePointerCapture(id)
 pointers.clear()
 G.drag=false;G.gesture=null

 const flying=s.status==='flight',h=flying?s.hero:null,i=flying?G.active:G.selected
 const [name,ability,color]=heroes[i],[timing,action]=lessons[i]
 const remaining=flying?(h&&!h.dead?h.uses:0):(i===12?3:1)
 const second=remaining&&(i===7&&h?.active||i===9&&h?.ghost)
 const label=second?(i===7?'Detonate':'Return to solid form'):timing
 const detail=[
  'Aim beyond the support so the arc cuts across the wood.',
  'The flames spread from Nezuko. Fly close to wards and barrels first.',
  'Line up the metal and the guard before tapping beyond them.',
  'The blades spin around Inosuke. Skim along the ropes to reach more than one.',
  'Choose the direction of the surge. Giyu slows down, then rushes that way.',
  'Aim down the middle of the gap so more needles get through.',
  'Aim toward the far support. The blast goes off at the end of the charge.',
  'Aim toward the roof to spread three charges. They also explode on a timer.',
  'Pass close to the support and tap it directly. Your momentum pulls it free.',
  'Aim through the wall before you launch. Return in open air to avoid bouncing back.',
  'Fly over the foundation first. The dive goes down wherever you tap.',
  'Pass through loose debris so the wind can gather it before the burst.',
  'Tap each new direction in flight. Save the last turn for a harder hit.'
 ][i]
 const follow=i===7?'Tap anywhere now to set off the charges in sequence before their timers run out.':
  'Tap again as soon as you clear the wall. Returning inside a block sends you back to safety.'
 const status=!remaining?'No casts left':second?'1 follow-up tap left':
  i===7||i===9?'1 cast + 1 follow-up tap':remaining+(remaining===1?' cast left':' casts left')
 const hint=s.status==='ready'&&!(G.mode==='rush'&&G.hard)&&nextThrow()
 const goal=s.level.phases[s.phase-1].objective
 court('heroHelp','Hero Help',
  `<div class="helpSpread" style="--heroGlow:${color}">
   <div class="helpArt">${heroIcon(i,310)}<h3>${name}</h3></div>
   <div class="helpGuide">
    <small>${flying?'In flight':'On the sling'} · ${status}</small>
    <h3>${ability}</h3>
    <strong>${!remaining?'Next throw':second?label:'In flight · '+label}</strong>
    <p>${second?follow:action+' '+detail}</p>
    ${hint?`<p class="gold">Try ${hint.angle.toFixed(1)}° at ${(100*hint.power).toFixed(1)}% power</p>`:''}
   </div>
  </div>
  <div class="helpGoal"><b>Goal</b><span>${goal}</span></div>`,
  button('Resume','resume','prime'),'','resume')
}
