// Replay first. No partial rating file if any record has drifted.
const {replay}=require('./solve.cjs')
const assert=require('node:assert/strict')
require('../src/hunts.js')
require('../src/keeps.js')
const runs=require('../docs/hunts.json'),ratings={}
const limit=Number(process.env.LIMIT||hunts.length)
for(const l of hunts.slice(0,limit)){
 const min=l.medals[0],r=runs[l.id]
 const s=replay(l,r.moves)
 assert.deepEqual([s.status,s.score,s.time,s.squad.length],['won',r.score,r.ticks,r.remaining],l.id)
 assert.equal(r.score,min+l.spare*r.remaining,l.id)
 assert(r.remaining>=2,l.id+' needs two reserve cats for distinct medals')
 // A win, halfway to the reference reserve, and the reference reserve.
 // Every score is attainable by spending extra cats on vertical misses.
 ratings[l.id]=[min,min+l.spare*Math.floor(r.remaining/2),r.score]
}
const file='src/hunt-ratings.js'
if(limit<hunts.length){
 require('../'+file)
 Object.assign(ratings,Object.fromEntries(Object.entries(huntRatings).slice(limit)))
}
require('fs').writeFileSync(file,'globalThis.huntRatings='+JSON.stringify(ratings,null,1)+';\n')
console.log(limit,'replayed and graded')
