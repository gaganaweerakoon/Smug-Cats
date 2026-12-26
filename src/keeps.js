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
// One plan per encounter or boss wave. Space separates independent bays,
// '/' seats a lintel room across two adjacent piles of equal height.
// s,m,l,e = guard size, G = cargo, X = fuse, B and D = the two boss slots.
const plans=[
 // Cedar web, with suspended screens and a cable bridge
 ['Xm m Gl','G/X/m Xl m','mG Xs Gm l','m Gm/XG/l s','Xm mX Gl Xm','m/X/B Gl','Xs GB m','l G/X/B m'],
 // Marsh, mirrored shutters guarding low water and raised islands
 ['m Gl Xm','X/G/m l Gm','Gm m GXl','ms XG/Gl/m','l s/X/m Gm','GB m Xs','Xl Gm B','mG/GX/B l'],
 // Ridge, gusts split the approach into high and low lanes
 ['Gs m GXl','m Gl mX','G/X/l Xm Gm','Xl m sG Gm','m Xm/GG/l Xs','l B Gs','Gm XB m','s/G/l XGB'],
 // Quarry, narrow trenches under granite
 ['mG Gl Xm','Xs G/X/l m','l Xm Gm s','XG/Gm/l Xm','Gm l Xl Gs','X/B/l Gm','mG Gl XB','l Gm X/B/m'],
 // Train cars, a dream ward in the middle carriage
 ['m m Xl Gs','Xm Gm/Xs/l','Gm/Xl/s mG','m/X/s GGl Xm','mG l Gm Xl','m X B Gm','Gl mX GB','m/X/B Gl s'],
 // Lantern street, paired gates and a two-guardian finale
 ['m/G/m Xl s','l Gs Xm Gm','Xm XG/Gl/m','Gm l Xs Xm','Gm/Xs/l mXl','Xs GB l','m G/X/B l','GD m XB'],
 // Porcelain, paired portal shortcuts
 ['Gl Xs m Xm','s/G/l mX Gm','m Gm XGl m','Xs mX/GG/l Gm','m l mX GXl','Gm XB l','X/G/m B Gl','mG/Xs/B Gm'],
 // Tempest, wind tunnels and the first ordinary elite
 ['Gs m Xe m','mX l Gm Xm','Xm/Gs/l Gl','l GXe m Xs','m Gm lX Xl','Xl m B','B Xs Gl m','m/G/B Xl Gs'],
 // Compass, heavy counterweights guarding the lower passages
 ['m Xl Gm e','Gm Xs mXl','Xs/Gm/e Gl','l mG Gm Xl','Ge l Xm Xs','m Gs BX l','GB l Xm','X/G/l Gm B'],
 // Frost lattice, thaw the loaded joints
 ['mX Gm Xl m','Gl/Xm/m Xs','Xs e Gl Gm','m Gm/Xl/e','Gm Xl mX l','Gm l XB','Gl G/B/m','B Xl Gm s'],
 // Sword hall, interlocked armored decks
 ['Xl Gs e Xm','mG/Gl/m Xl','Xs Xl Gm e','l mX Gs Ge','Gm/Xl/l Xm s','GB Xs m l','Xe Gm B','mG/Xl/B Gs'],
 // Dawn, four separate seals in the final siege
 ['e Gs Xm Gl','Xm l Gm/Xe/G','Gm/Xs/e l Xl','ml XG/Gm/e','Gm Xl e mXl','Gm Xl B s','Xe m GB','B Gm Xl m','Xs/Gm/B Ge l']
]
const masonry=['wood','reinforced','mirror','wood','granite','iron','reinforced','clay','glacier','steel','glacier','iron','steel']
const chapterHints=[
 '', 'Cut the suspended screen or slip under the web.', 'Use the mirror to bank a shot into the next bay.',
 'Watch the arrows. A dash can cross the gust.', 'Strike the light posts above the granite.',
 'Break the dream crystal to stop the walls healing.', 'Break the paper screen to silence the sash.',
 'Send a shot into the lower portal to skip the gate.', 'Cross on the downbeat or dash through the wind.',
 'Watch for the counter. Iron weights conduct lightning.', 'Flame melts the blue joints. Cross the frost on a dash.',
 'Chain lightning through the iron. Leave a clean line for the second shot.', 'Break the seal before the eclipse returns.'
]
function towers(ch,stage,phase){
 if(ch===1)return blueprints[stage-1]
 const plan=plans[ch-2][stage-1+phase].split(' ')
 const count=plan.reduce((n,s)=>n+(s.includes('/')?2:1),0)
 const width=count===5?82:count===4?86:96
 const span=count*width+(count-plan.length)*2, gap=(432-span)/(plan.length-1)
 let x=810+width/2
 const bays=[]
 for(const token of plan){
  const [left,right,cap]=token.split('/')
  bays.push([x,[...left],0,null,width])
  if(right){
   if(left.length!==right.length||!cap)throw Error('Uneven arch '+token)
   x+=width+2
   // Seat the upper guard just right of the expansion gap so it cannot roll along the seam.
   bays.push([x,[...right],0,null,width],[x-width/2-1+5,[...cap],left.length,null,width])
  }
  x+=width+gap
 }
 return bays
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
   if(b!==600&&below<0)throw Error('Unsupported post at '+[ch,stage,p,seat,b])
   posts.push(box(seat,b-30,hard?13:12,60,mat,{static:b===600,pins:below>=0?[below]:[]}))
  }
  // The marsh reflects plunges off broad horizontal surfaces, while a
  // brittle roof can release both walls of the room resting on it.
  const lid=hard||['ice','reinforced','stone','mirror'].includes(mat)?mat:'wood'
  box(x,b-67,w,14,lid,{pins:posts})
  if(i==='X')box(x,b-18,30,36,'barrel')
  else if(i==='G'){
   // Short quarry blocks and iron ballast roll or drop with their deck.
   if(ch===5||ch===10)box(x,b-17,38,34,ch===5?'stone':'iron')
   else{
    const cargo=ch===11?'ice':'glass'
    for(const d of [-1,1])box(x+d*12,b-12,24,24,cargo)
    box(x,b-36,24,24,cargo)
   }
  }
  else{
   const boss=i==='B'||i==='D'
   const size=ch===1?villageRanks[stage-1][count]:boss?4:({s:1,m:2,l:3,e:4})[i]
   const r=radii[size],{tier,reward}=guardRank(r)
   const index=boss?(i==='D'?13:ch-1):ch===1?i:(ch+count*5+stage+p)%13
   const ai=boss?guards[ch-1]:ch===1?['fear','shield','poison'][(stage+count)%3]:[guards[ch-1],'wind','poison','shield'][count%4]
   objects.push({x,y:b-r,r,w:r*2,h:r*2,mat:'enemy',hp:100,tier,reward,boss,index,ai,target:true,helmet:tier>1&&(tier===4||count%2===0)})
   count++
  }
 }
 for(const [n,[x,cargo,offset=0,schedule,width=84]] of towers(ch,stage,p).entries()){
  cargo.forEach((i,h)=>{
   if(schedule)return cell(x,600-(h+offset)*74,i,schedule[h],width)
   const foot=h+offset===0
   const mat=foot?(n===0&&i==='X'?'bamboo':n%2?masonry[ch-1]:ch<5?'stone':ch<10?'iron':'granite'):
    i==='X'?'wood':i==='B'||i==='e'?masonry[ch-1]:['reinforced',finish[ch-1],'ice','wood'][(h+n+p+stage)%4]
   // The crystal keeps the carriage walls alive. In the Mirror Room,
   // bank a shot off the outer shutters to reach the stepped rear deck.
   const wall=ch===6&&!foot&&i!=='B'?'flesh':ch===13&&stage===2&&!foot?'mirror':mat
   cell(x,600-(h+offset)*74,i,wall,width)
  })
 }
 if(bridge){
  const pins=[955,1115].map(x=>box(x,526,13,148,'glacier',{static:true}))
  box(1035,445,178,14,'ice',{pins});cell(1035,438,12,'bamboo',178)
  for(const x of [985,1085])box(x,420,28,36,'barrel')
 }
 if(ch>1){
  const screen=(mat,y=412)=>box(738,y,18,124,mat,{rope:[738,156]})
  if(ch===2&&[2,4,6].includes(stage))box(702,390,146,15,'wood',{rope:[702,156]})
  else if(ch===2||stage===4&&![6,7,8,13].includes(ch))screen(ch===2?'wood':finish[ch-1])
  if(ch===4&&[2,3,6].includes(stage)){
   for(const [x,y] of [[658,318],[758,428]])box(x,y,15,82,'bamboo',{rope:[x,156]})
  }
  if(ch===10&&[1,3,6].includes(stage))box(729,445,38,48,'iron',{rope:[729,154]})
  if(ch===6)screen('crystal',452)
  if(ch===7)screen('paper',415)
  if(ch===13)screen('seal',385)
  if(ch===8)for(const [x,y] of [[651,490],stage%2?[961,268]:[1088,309]])objects.push({x,y,r:31,mat:'portal'})
  if(stage===5&&![2,6,7,8,13].includes(ch))box(710,405,112,15,'reinforced',{motor:ch%2?1.45:-1.7})
 }
 return {objects,objective:stage===6?'Defeat the guards and the boss':'Clear the guarded rooms'}
}
const names=['Twin Lanterns','Copper Storm','The Ice Bridge','Split Gate','The Copper Steps','The Bell Thief']
const village=[[0,1,0,1],[2,1,0,2,1],[3,0,1,2,3,1],[1,3,2,0,1,3],[2,3,0,1,2,3,1],[2,1,3,0,1,3,2,0,1]]
const hints=[
 'Small guards fall in one hit. Break the bamboo, then arc over to the balcony.',
 'One ultimate or two hits. Dash into the iron to conduct lightning.',
 'Shatter the blue bridge between the barrels. The largest guard is on the right.',
 'Cut the bamboo by the barrel to tilt the gatehouse.',
 'Catch multiple guards in a single spin. Save a dash for the back tower.',
 'Break the helmet with an ultimate. Finish the boss with a second one.'
]
// Each row is a chapter. Hex digits select a specific available hero.
// Duplicate picks are intentional. Leave room for recovery after a miss.
const squads=[
 ["4132","3120","312031","132401","31243","31240312411"],
 ["5132","5132","513241","513241","513240","5132405132401"],
 ["61320","6140","61324","513240","6132503","6132540613251"],
 ["7130","1321","21341","2134","41321","71325640713250"],
 ["81320","61324","2130","31278","813240","81324675081"],
 ["913287","913248","9132","4136","91325","913284567013"],
 ["a1326","1320","413a","81340","a13260","a13286947513"],
 ["b132","31256","91326","71340","b1327a","b1326a794801"],
 ["c13247","b1326","41320","c13260","413204","c13298b457013"],
 ["a139","5132","51324","2134","613a90","61324c870613"],
 ["51320","21386","213785","213801","81320","2138ab457018a"],
 ["1324a0","3129a","b1324a","713260","13241","13297c685ab40132968"]
]
// Use the physical layout to choose advice. Keep the boss reminder visible
// across waves where the cargo and countermeasures may change.
function tactic(ch,stage,objects){
 if(ch===1)return hints[stage-1]
 if(stage===6)return 'Each boss takes two ultimates. '+chapterHints[ch-1]
 if(ch===2&&objects.some(o=>o.rope&&o.w>o.h))return 'Cut the long deck free or skim beneath it.'
 if(ch===4&&objects.some(o=>o.rope&&o.mat==='bamboo'))return 'Cut the hanging bamboo or dash below the chimes.'
 if(ch===5&&objects.some(o=>o.mat==='stone'&&o.w===38&&o.y<526))return 'Crack the deck under the stone cargo and let it fall.'
 if(ch===8&&stage%2===0)return 'The low portal opens over the rear rooms. Aim for the far roof.'
 if(ch===10&&objects.some(o=>o.rope&&o.mat==='iron'))return 'Cut the iron weight free to clear the lower lane.'
 if(ch===13&&stage===2)return 'The high roofs reflect shots. Strike low or bank off a mirror.'
 return chapterHints[ch-1]
}
const list=[]
for(let ch=1;ch<=13;ch++)for(let stage=1;stage<=6;stage++){
 const n=list.length,original=levels[(ch-1)*16+(ch===1?stage:routes[ch-2][stage-1])-1]
 const id='A'+String(ch).padStart(2,'0')+'-0'+stage
 const phases=Array.from({length:ch>1&&stage===6?(ch===13?4:3):1},(_,p)=>phaseFor(ch,stage,p))
 const squad=ch===1?village[stage-1]:[...squads[ch-2][stage-1]].map(i=>parseInt(i,16))
 const base=phases.reduce((s,p)=>s+p.objects.reduce((a,o)=>a+(o.reward||0),0),0)
 list.push({...original,id,name:ch===1?names[stage-1]:original.name,stage,chapter:ch,boss:stage===6,sling:[190,455],armor:true,squad,phases,spare:1500,fixed:false,
  hint:tactic(ch,stage,phases[0].objects),
  medals:globalThis.huntRatings?.[id]||[base,base+1000,base+2000]})
}
globalThis.hunts=list
})()
