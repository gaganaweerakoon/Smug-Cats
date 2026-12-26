// Enclosed, ground-supported rooms. Coordinates are in the 1280 × 720 playfield.
// An integer names a portrait, X is a barrel, G is a glass crate, B is the boss.
(()=>{
// Bays are authored bottom-up, with optional sill height, wall schedule and width.
// Each bay carries its own roof. Stepped offsets seat on the two bays below.
const blueprints=[
 [[890,[1],0,['bamboo'],102],[1080,['X',2],0,['wood','glass'],96],[1190,[7],0,['bamboo'],96]],
 [[861,['G',4],0,['reinforced','wood']],[1034,[2],0,['iron'],110],[1196,['X',8],0,['reinforced','bamboo']]],
 [[858,['X',5],0,['stone','ice']],[1035,[2],0,['granite'],110],[1205,['G','X',9],0,['granite','glacier','ice']]],
 [[843,['X'],0,['bamboo']],[929,[4],0,['stone']],[886,[7],1,['reinforced']],
  [1090,['G',3,'X'],0,['iron','wood','ice']],[1196,['X',2],0,['reinforced','bamboo']]],
 [[854,[3,'G',5],0,['iron','reinforced','wood']],[990,['X',8],0,['bamboo','ice']],
  [1076,[1,'X'],0,['stone','reinforced']],[1033,[2],2,['glass']],[1205,['G',4],0,['granite','iron']]],
 [[851,[1],0,['wood']],[937,['X'],0,['glacier']],[1023,[10],0,['steel']],[1109,['X'],0,['glacier']],[1195,[3],0,['stone']],
  [894,[5],1,['reinforced']],[980,['G'],1,['iron']],[1066,[4],1,['iron']],[1152,[2],1,['reinforced']],
  [937,['X'],2,['ice']],[1023,[9],2,['steel']],[1109,['X'],2,['ice']],[1023,['B'],3,['reinforced']]]
]
const villageRanks=[[1,1,1],[2,2,2],[2,2,3,2],[2,3,2,3],[3,2,1,2,3,2],[2,3,2,1,2,2,3,4]]
const routes=[
 [1,5,7,13,15,16],[1,6,7,13,15,16],[2,6,9,14,15,16],
 [1,7,11,13,14,16],[1,4,8,11,15,16],[3,6,11,14,15,16],
 [3,7,8,11,15,16],[1,4,7,11,15,16],[2,5,7,12,14,16],
 [2,5,7,11,15,16],[1,6,10,11,14,16],[2,4,7,13,15,16]
]
const guards=['fear','thread','mirror','wind','magnet','poison','poison','shield','drum','counter','frost','shield','summon']
const finish=['bamboo','wood','mirror','bamboo','stone','flesh','paper','clay','wood','iron','ice','reinforced','crystal']
// A guard's physical radius is also its visible rank and reward key.
const radii=[0,16,20,23,26]
const payouts=[0,400,800,1200,2000]
function guardRank(r){
 const tier=radii.indexOf(r)
 if(tier<1)throw Error('Missing demon size')
 return {tier,reward:payouts[tier]}
}
const layouts=[[2,1,3],[1,3,2],[3,2,1],[2,3,2],[1,4,2],[3,1,3],[2,2,3],[4,1,2],[1,2,4],[2,3,3],[3,2,3],[3,3,2]]
function towers(ch,stage,phase){
 if(ch===1)return blueprints[stage-1]
 const boss=stage===6,n=ch*11+stage*3+phase
 const row=layouts[(ch*5+stage+phase*3)%layouts.length]
 const xs=[846+(n%4)*12,1030+(n%3-1)*31,1190-n%5*7]
 return row.map((height,i)=>{
  const cargo=Array.from({length:height},(_,k)=>((k+n+i)%2?'X':'G'))
  cargo[(n+i)%height]=(n+i*7)%13
  if(!boss&&stage>=3&&height>=2&&(i+stage)%2===0)cargo[(n+i+1)%height]=(n+i+6)%13
  if(boss&&i===phase%3)cargo[height-1]='B'
  if(boss&&ch===7&&phase===2&&i===0)cargo[height-1]='D'
  // Give each tall keep an occupied upper floor.
  if(height>1&&typeof cargo[0]==='number'&&['X','G'].includes(cargo[height-1]))
   [cargo[0],cargo[height-1]]=[cargo[height-1],cargo[0]]
  return [xs[i],cargo]
 })
}
function phaseFor(ch,stage,p){
 const objects=[],bridge=ch===1&&stage===3
 const box=(x,y,w,h,mat,extra={})=>objects.push({x,y,w,h,mat,...extra})-1
 let count=0
 const cell=(x,b,i,mat,w=84)=>{
  const hard=['granite','glacier','iron','steel'].includes(mat),posts=[]
  // The wall sits in a socket at ground level. Upper rooms still fall freely.
  for(const side of [-1,1]){
   const seat=x+side*(w/2-7.5)
   const below=objects.findIndex(o=>o.y-o.h/2===b&&o.w>=80&&Math.abs(o.x-seat)<o.w/2)
   posts.push(box(seat,b-30,hard?13:12,60,mat,{static:b===600,pins:below>=0?[below]:[]}))
  }
  box(x,b-67,w,14,hard?mat:['ice','reinforced','stone'].includes(mat)?mat:'wood',{pins:posts})
  if(i==='X')box(x,b-18,30,36,'barrel')
  else if(i==='G'){for(const d of [-1,1])box(x+d*12,b-12,24,24,'glass');box(x,b-36,24,24,'glass')}
  else{
   const boss=i==='B'||i==='D'
   const size=ch===1?villageRanks[stage-1][count]:boss||ch>=9&&count%4===0?4:
    count%3===1?2:count%5===3?1:3
   const r=radii[size],{tier,reward}=guardRank(r)
   const index=boss?(i==='D'?13:ch-1):i
   const ai=boss?guards[ch-1]:ch===1?['fear','shield','poison'][(stage+count)%3]:[guards[ch-1],'wind','poison','shield'][count%4]
   objects.push({x,y:b-r,r,w:r*2,h:r*2,mat:'enemy',hp:100,tier,reward,boss,index,ai,target:true,helmet:tier>1&&(tier===4||count%2===0)})
   count++
  }
 }
 for(const [n,[x,cargo,offset=0,schedule,width=84]] of towers(ch,stage,p).entries()){
  cargo.forEach((i,h)=>{
   if(schedule)return cell(x,600-(h+offset)*74,i,schedule[h],width)
   let mat=[finish[ch-1],'wood','bamboo',finish[ch-1],'glass','reinforced'][(n+h+p+stage)%6]
   if(h+offset===0&&(n>0||stage>=4))mat=['glacier','granite','iron'][(ch+stage+p+n)%3]
   else if(h===1&&!offset&&cargo.length>=3&&n!==0)mat=(ch+stage+n+p)%2?'glacier':'granite'
   cell(x,600-(h+offset)*74,i,mat,82)
  })
 }
 if(bridge){
  const pins=[955,1115].map(x=>box(x,526,13,148,'glacier',{static:true}))
  box(1035,445,178,14,'reinforced',{pins});cell(1035,438,12,'bamboo',178)
  for(const x of [985,1085])box(x,420,28,36,'barrel')
 }
 if(ch>1&&stage===4)box(746,532,19,136,finish[ch-1])
 if(ch>1&&stage===5)objects.push({x:737,y:421,w:114,h:15,mat:'wood',motor:ch%2?1.3:-1.6})
 return {objects,objective:stage===6?'Defeat the guards and the boss':'Clear the guarded rooms'}
}
const names=['Twin Lanterns','Copper Storm','The Ice Bridge','Split Gate','The Copper Steps','The Bell Thief']
const village=[[0,1,0,1],[2,1,0,2,1],[3,0,1,2,3,1],[1,3,2,0,1,3],[2,3,0,1,2,3,1],[2,1,3,0,1,3,2,0,1]]
const hints=[
 'Small guards fall in one hit. Break the bamboo, then arc over to the balcony.',
 'One ultimate or two hits. Dash into the iron to conduct lightning.',
 'Larger demons take more hits and pay more points. Aim above the granite.',
 'Cut the bamboo by the barrel to tilt the gatehouse.',
 'Catch multiple guards in a single spin. Save a dash for the back tower.',
 'Break the helmet with an ultimate. Finish the boss with a second one.'
]
const list=[]
for(let ch=1;ch<=13;ch++)for(let stage=1;stage<=6;stage++){
 const n=list.length,original=levels[(ch-1)*16+(ch===1?stage:routes[ch-2][stage-1])-1]
 const id='A'+String(ch).padStart(2,'0')+'-0'+stage
 const phases=Array.from({length:ch>1&&stage===6?(ch===13?4:3):1},(_,p)=>phaseFor(ch,stage,p))
 const intro=joins.indexOf(n),starter=intro>=0?intro:original.squad[0]
 const roster=[...new Set([starter,1,3,2,...original.squad,0])]
 const squad=ch===1?village[stage-1]:Array.from({length:stage===6?phases.length*4+1:stage<3?5:6},(_,i)=>roster[i%roster.length])
 const base=phases.reduce((s,p)=>s+p.objects.reduce((a,o)=>a+(o.reward||0),0),0)
 list.push({...original,id,name:ch===1?names[stage-1]:original.name,stage,chapter:ch,boss:stage===6,sling:[190,455],armor:true,squad,phases,spare:1500,fixed:false,
  hint:ch===1?hints[stage-1]:stage===6?'Each wave draws from one squad. A boss takes two ultimates.':hints[2],
  medals:globalThis.huntRatings?.[id]||[base,base+1000,base+2000]})
}
globalThis.hunts=list
})()
