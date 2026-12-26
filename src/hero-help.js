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
 const goal=s.level.phases[s.phase-1].objective
 court('heroHelp','Hero Help',
  `<div class="helpSpread" style="--heroGlow:${color}">
   <div class="helpArt">${heroIcon(i,310)}<h3>${name}</h3></div>
   <div class="helpGuide">
    <small>${flying?'In flight':'On the sling'} · ${status}</small>
    <h3>${ability}</h3>
    <strong>${!remaining?'Next throw':second?label:'In flight · '+label}</strong>
    <p>${second?follow:action+' '+detail}</p>
   </div>
  </div>
  <div class="helpGoal"><b>Goal</b><span>${goal}</span></div>`,
  button('Resume','resume','prime'),'','resume')
}
