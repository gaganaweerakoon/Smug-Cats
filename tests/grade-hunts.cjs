require('../src/levels.js')
require('../src/hunts.js')
require('../src/keeps.js')
const runs=require('../docs/hunts.json'),ratings={}
for(const l of hunts){
 const min=l.medals[0],r=runs[l.id]
 if(!r||r.score<min+200){console.log(l.id,'needs more points',min,r?.score);continue}
 const high=Math.max(min+200,Math.round((r.score-.10*(r.score-min))/100)*100)
 ratings[l.id]=[min,Math.floor((min+high)/200)*100,high]
}
require('fs').writeFileSync('src/hunt-ratings.js','globalThis.huntRatings='+JSON.stringify(ratings,null,1)+';\n')
