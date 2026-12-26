// Try ordinary off-target launches at each possible break in a winning path.
// Replay every result from a new arena, with no changes to HP or squad.
const {replay}=require('./solve.cjs')
require('../src/hunt-ratings.js')
require('../src/hunts.js')
require('../src/keeps.js')
const runs=require('../docs/hunts.json'),assert=require('node:assert/strict')
const rows=[]
for(const l of hunts){
 const r=runs[l.id],win=replay(l,r.moves),row={id:l.id}
 assert.equal(win.score,l.medals[2])
 for(let moon=1;moon<=2;moon++){
  const score=l.medals[moon-1]
  const spent=(win.score-score)/l.spare
  assert(Number.isInteger(spent)&&spent<=win.squad.length)
  // An extra miss changes the frost field's timing in Frozen Bell. Use
  // a separately solved three-shot path for its middle threshold.
  if(l.id==='A11-04'&&moon===2){
   const moves=[
    {hero:1,angle:18.2,power:.99,taps:[[61,1215,526]]},
    {hero:3,angle:18.6,power:1,taps:[[49,1195,503]]},
    {hero:4,angle:34.3,power:.83,taps:[[62,1242,542]]}
   ]
   const result=replay(l,moves)
   assert.equal(result.status,'won')
   assert.equal(result.score,score)
   row[moon]={score,moves}
   continue
  }
  outer: for(const power of [.2,.08,.45,.6,.75,.9,1]){
   const miss=win.squad.slice(0,spent).map(hero=>({hero,angle:89,power,taps:[]}))
   for(let k=r.moves.length-1;k>=0;k--){
    const moves=[...r.moves.slice(0,k),...miss,...r.moves.slice(k)]
    let result
    try{result=replay(l,moves)}catch(e){if(!/^Invalid (tap|launch)/.test(e.message))throw e;continue}
    if(result.status==='won'&&result.score===score){
     row[moon]={score,at:k,power,heroes:miss.map(m=>m.hero)}
     break outer
    }
   }
  }
  if(!row[moon])console.error(l.id,moon,'not reproduced with extra misses')
 }
 rows.push(row)
}
console.log(JSON.stringify(rows,null,1))
assert(rows.every(r=>r[1]&&r[2]))
