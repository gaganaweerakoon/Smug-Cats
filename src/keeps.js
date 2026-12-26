// Enclosed, ground-supported rooms. Coordinates are in the 1280 × 720 playfield.
// An integer names a portrait, X is a barrel, G is a glass crate, B is the boss.
(()=>{
const blueprints=[
 [[890,[1,'X']],[1098,['X',2]],[1192,[0,'G']],[1145, [7],2]],
 [[867,[4,'G']],[1022,['X',2,8]],[1177,[3,'X']]],
 [[874,['X',5,7]],[1035,[2]],[1197,[3,'X',9,0]]],
 [[850,['G',1]],[948,[4,'X',7]],[1118,[3,8]],[1210,['X',2]]],
 [[865,[3,'G',5]],[1015,[2,'X',8,1]],[1177,['G',4,9]]],
 [[855,[1]],[939,['X']],[1023,[10]],[1107,['X']],[1191,[3]],
  [897,[5],1],[981,['G'],1],[1065,[4],1],[1149,[2],1],[981,['X'],2],[1065,[9],2],[1023,['B'],3]]
]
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
  const hard=['granite','glacier','iron'].includes(mat),posts=[]
  // The wall sits in a socket at ground level. Upper rooms still fall freely.
  for(const side of [-1,1]){
   const seat=x+side*(w/2-7.5)
   const below=objects.findIndex(o=>o.y-o.h/2===b&&o.w>=80&&Math.abs(o.x-seat)<o.w/2)
   posts.push(box(seat,b-30,hard?13:12,60,mat,{static:b===600,pins:hard&&below>=0?[below]:[]}))
  }
  box(x,b-67,w,14,hard?mat:mat==='ice'?'ice':'wood',{pins:hard?posts:[]})
  if(i==='X')box(x,b-18,30,36,'barrel')
  else if(i==='G'){for(const d of [-1,1])box(x+d*12,b-12,24,24,'glass');box(x,b-36,24,24,'glass')}
  else{
   const boss=i==='B'||i==='D'
   const size=ch===1&&stage<=2?stage:boss||ch>=9&&count%4===0?4:
    count%3===1?2:count%5===3?1:3
   const r=radii[size],{tier,reward}=guardRank(r)
   const index=boss?(i==='D'?13:ch-1):i
   const ai=boss?guards[ch-1]:ch===1?['fear','shield','poison'][(stage+count)%3]:[guards[ch-1],'wind','poison','shield'][count%4]
   objects.push({x,y:b-r,r,w:r*2,h:r*2,mat:'enemy',hp:100,tier,reward,boss,index,ai,target:true,helmet:tier>1&&(boss||count%2===0)})
   count++
  }
 }
 for(const [n,[x,cargo,offset=0]] of towers(ch,stage,p).entries()){
  cargo.forEach((i,h)=>{
   let mat=ch===1?(stage===2&&n===1?'iron':stage>=3&&h===0&&n!==1?'stone':(n+h)%2?'wood':'bamboo'):
    [finish[ch-1],'wood','bamboo',finish[ch-1],'glass','reinforced'][(n+h+p+stage)%6]
   if(h+offset===0){
    if(ch===1){
     mat=[['bamboo','glacier','stone'],['wood','iron','glacier'],['stone','wood','granite'],
      ['bamboo','granite','glacier','stone'],['glacier','wood','granite'],
      ['wood','glacier','granite','glacier','stone']][stage-1][n]
    }else if(n>0||stage>=4){
     mat=['glacier','granite','iron'][(ch+stage+p+n)%3]
    }
   }else if(h===1&&!offset&&cargo.length>=3&&n!==0){
    mat=(ch+stage+n+p)%2?'glacier':'granite'
   }
   cell(x,600-(h+offset)*74,i,mat,ch===1?stage===1?94:84:82)
  })
 }
 if(bridge){
  for(const x of [956,1114])box(x,526,13,148,'glacier',{static:true})
  box(1035,445,178,14,'reinforced');cell(1035,438,12,'bamboo',178)
  for(const x of [985,1085])box(x,420,28,36,'barrel')
 }
 if(ch>1&&stage===4)box(746,532,19,136,finish[ch-1])
 if(ch>1&&stage===5)objects.push({x:737,y:421,w:114,h:15,mat:'wood',motor:ch%2?1.3:-1.6})
 return {objects,objective:stage===6?'Defeat the guards and the boss':'Clear the guarded rooms'}
}
const names=['Twin Lanterns','Copper Storm','Cut the Strings','Keep the Light','Crosswinds','The Bell Thief']
const village=[[0,1,0],[2,1,0,2],[3,0,1,2,3,1,0],[1,3,2,0,1,3],[2,3,0,1,2,3,1],[2,1,3,0,1,3,2,0,1]]
const hints=[
 'Small guards fall in one hit. Aim above the blue ice to reach the balcony.',
 'Two normal hits or one ultimate. Debris takes 25% and lights one eye blue.',
 'Larger demons take more hits and pay more points. Aim above the granite.',
 'Crack the blue ice or arc over the reinforced base to hit the upper rooms.',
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
 const base=phases.reduce((s,p)=>s+1000+p.objects.reduce((a,o)=>a+(o.reward||0),0),0)
 list.push({...original,id,name:ch===1?names[stage-1]:original.name,stage,chapter:ch,boss:stage===6,sling:[190,455],armor:true,squad,phases,spare:1500,fixed:false,
  hint:ch===1?hints[stage-1]:stage===6?'Each wave draws from one squad. A boss takes two ultimates.':hints[2],
  medals:globalThis.huntRatings?.[id]||[base,base+1000,base+2000]})
}
globalThis.hunts=list
})()
