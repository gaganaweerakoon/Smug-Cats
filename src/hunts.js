// Short campaign, independent of the original scorebook and replays.
(()=>{
const joins=[0,0,1,2,6,12,18,24,30,36,42,48,54]
const village=[
 ['Twin lanterns','cT1b*0 fT2w%6 hA1b*d kF4b*0',[0,1,0],2,'Bend Water Arc through the first tower. Hit the red bomber to drop the rear guard.'],
 ['Copper storm','bF3h*b dI3h fQ3q+ hB1w*6 kA1b*d',[2,1,0],3,'Dash through the copper ledge. The charge jumps to nearby guards. Save Bloodflame for the far roof.'],
 ['Cut the strings','>cH4b*1 eV3s gH3b*6 iH1w*0 kF1w*b',[3,0,1],5,'Spin above the ropes. Clip five flying imps on the way to the guards.'],
 ['Keep the light','bF3w? dU1b*0 fP4b*6 hB1g*d kQ3w*b',[1,2,3,0],5,'Keep the cyan ward intact. Fly beneath it, then set the middle tower alight.'],
 ['Crosswinds','>bW2b dM3w*3 fQ1w*6 hP4w*b jC2w*1',[2,3,0,1],7,'Lead the moving platforms. Try a low dash through the kiln slit and a high arc over the rotor.'],
 ['The bell thief','cB4w*6 fT2w%3 hA1g!0 kT1b*d/dW1b fM4w!0 hF1w*b kI2b*6/cA1w*d eV3s gH3b$ jB2w!0',[3,1,2,0,1,3,2],3,'Three waves share one queue. Leave a blade for the last seal and keep clear of the swinging weight.']
]
function hunt(source,idx,squad,quota,hint){
 const chapter=1+Math.floor(idx/6),stage=idx%6+1
 const id='H'+String(chapter).padStart(2,'0')+'-'+String(stage).padStart(2,'0')
 const phases=source.phases.map((p,n)=>{
  const objects=p.objects.map(o=>({...o}))
  // High sentries force a second line of attack. Leave linked pairs intact.
  const sentry=chapter>1&&!p.linked&&(!source.boss||n===0||n===2)
  if(sentry){
   const x=[398,718,1034,522,906][(idx+n)%5]
   const perch=objects.some(o=>Math.abs(x-o.x)<o.w/2+76&&o.y-o.h/2<210)?390:x
   objects.push({mat:'enemy',r:22,w:44,h:44,x:perch,y:152,ai:['wind','shield','poison','fear'][idx%4],target:true,move:[24,0,3.7]})
  }
  const swarm=[]
  // Keep flight lanes open around buildings. Imp collisions never stop a shot.
  for(let j=0;j<11+Math.min(5,chapter);j++){
   const x=374+(j%8)*112+(j>=8?50:0)
   for(let k=0;k<9;k++){
    const y=155+((j*5+idx*2+n+k*3)%10)*40
    if(objects.some(o=>Math.abs(o.x-x)<o.w/2+38&&Math.abs(o.y-y)<o.h/2+43)||
      swarm.some(o=>Math.hypot(o.x-x,o.y-y)<80))continue
    swarm.push({x,y,type:(j+idx+n)%4});break
   }
  }
  return {...p,objects,swarm,quota,objective:p.objective+(sentry?' + High sentry':'')}
 })
 const base=phases.reduce((v,p)=>v+1000+p.quota*200+p.objects.reduce((a,o)=>a+(o.target?o.boss?1000:o.mat==='enemy'?600:100:0),0),0)
 return {...source,id,chapter,stage,squad,fixed:false,phases,hint,spare:1500,medals:globalThis.huntRatings?.[id]||[base,base+1200,base+2400]}
}
const hunts=village.map(([name,recipe,squad,quota,hint],i)=>hunt(makeStage(name+'|'+recipe,1,i===5?16:i+1),i,squad,quota,hint))
// Each row picks five distinct mechanics and a finale from the original chapter.
const routes=[
 [1,5,7,13,15,16],[1,6,7,13,15,16],[2,6,9,14,15,16],
 [1,7,11,13,14,16],[1,4,8,11,15,16],[3,6,11,14,15,16],
 [3,7,8,11,15,16],[1,4,7,11,15,16],[2,5,7,12,14,16],
 [2,5,7,11,15,16],[1,6,10,11,14,16],[2,4,7,13,15,16]
]
for(const [j,route] of routes.entries())for(const [k,number] of route.entries()){
 const idx=hunts.length,source=levels[16*(j+1)+number-1]
 const lead=joins.indexOf(idx),targets=source.phases.flatMap(p=>p.objects.filter(o=>o.target)).length
 const size=targets+1
 const pool=[...new Set([lead<0?source.squad[0]:lead,...source.squad,3,1,0,2,4])]
 const squad=Array.from({length:size},(_,i)=>pool[i%pool.length])
 const quota=source.boss?2:source.phases[0].linked?6:[3,4,5,5,6][k]
 const l=hunt(source,idx,squad,quota,source.hint)
 hunts.push(l)
}
Object.assign(globalThis,{hunts,joins})
})()
