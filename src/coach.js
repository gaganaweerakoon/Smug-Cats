// Shared between the tutorial and live play. Distances are world pixels.
const lessons=[
 ['Before a beam','Tap past a wooden beam to curve through it.',295],
 ['Close to a cluster','Tap near a guard to spread fire through the group.',148],
 ['One roof away','Tap a target in line with metal to chain a dash.',375],
 ['Just before a rope','Tap to spin both blades and slice nearby ropes.',235],
 ['As danger approaches','Tap toward a guard to slow debris and release a wave.',240],
 ['Facing an opening','Tap through a gap to fire seven poison needles.',425],
 ['At the first timber','Tap through the wood to charge and explode.',305],
 ['Above the roof','Tap to scatter bombs. Tap again once they stick.',310],
 ['Within rope range','Tap a beam to hook it and swing it loose.',350],
 ['Just before a wall','Tap to phase through. Tap again on the far side.',185],
 ['Above the base','Tap to dive straight down and split the foundation.',105],
 ['Beside loose blocks','Tap to gather debris and throw it outward.',211],
 ['Before each turn','Tap a waypoint to steer. Make up to three turns.',390]
]
// Reuse the per-slot tutorial list, including in backups and exported saves.
// Winning moves and mastery cover cats already used before this update.
function familiarCat(i){
 return data.tutorials.includes('cast-'+i)||data.mastery[i]>0||
  Object.values(data.records).some(record=>record.moves.some(move=>move.i===i))
}
function startCoaching(i){
 G.prompt=null
 G.coaching=!G.replay&&(G.repeatCoach||!familiarCat(i))
 G.repeatCoach=false
 if(G.coaching&&!data.tutorials.includes('cast-'+i)){
  data.tutorials.push('cast-'+i)
  save()
 }
}
function updatePrompt(s){
 const cue=G.coaching||G.assist?castCue(s):null
 const tap=G.assist&&G.suggested?.taps?.[G.moves.at(-1)?.actions.length]
 if(cue&&tap&&s.tick<=tap[0]+5){
  cue.now=s.tick>=tap[0]-9
  // The gold reticle marks the suggested input. Avoid a second target ring.
  if(Number.isFinite(tap[1]))cue.target=null
 }
 // One continuous window, even for ricochets and multi-tap abilities.
 if(!cue?.now&&G.prompt)G.coaching=false
 G.prompt=cue?.now?cue:null
}
function castCue(s){
 const h=s.hero
 if(!h?.uses||h.cd||s.status!=='flight')return null
 const i=h.index,[timing,action,range]=lessons[i]
 const dist=o=>Math.hypot(o.x-h.x,o.y-h.y)
 const front=o=>o.x>h.x-55&&o.x<1300&&!o.protect&&!o.shot
 const nearest=arr=>arr.filter(front).sort((a,b)=>dist(a)-dist(b))[0]
 const mark=nearest(s.items.filter(o=>o.target))
 const cover=nearest(s.items.filter(o=>o.kind==='block'&&o.mat!=='portal'))
 const target=i===8?cover:mark||cover
 const d=target?dist(target):Infinity
 const close=cover?dist(cover):Infinity
 if(h.ghost){
  const clear=!s.items.some(o=>o.kind==='block'&&Math.abs(o.x-h.x)<o.w/2+22&&Math.abs(o.y-h.y)<o.h/2+22)
  return {now:clear&&h.active<=19,action:clear?'Tap again to return':'Wait for clear air'}
 }
 if(i===7&&h.active)return {now:s.items.some(o=>o.stuck)||h.active<23,action:'Tap again to detonate'}
 if(i===12&&h.uses<3)return {now:true,action:'Tap the next bend · '+h.uses+' left',target}
 const now=i===10?target&&h.y<target.y&&Math.abs(h.x-target.x)<range:
   (i===1||i===8||i===5?d:Math.min(d,close))<range
 return {now:!!now,action:now?action:timing,target}
}
function reserves(s,t){
 const queue=[...s.squad]
 if(s.status==='ready')queue.splice(queue.indexOf(G.selected),1)
 return queue.slice(0,4).map((i,j)=>{
  const floor=598-58*Math.floor(j/2)
  const hop=pref.motion?Math.max(0,Math.sin(4.7*t-j*1.36)):0
  return {i,x:117-68*(j%2),floor,r:24,y:floor-26-(pref.motion?hop*16:0),tilt:.09*hop}
 })
}
