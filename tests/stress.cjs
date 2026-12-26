// Stress harness uses cloned arenas to exercise every ability and phase in isolation.
// This does not constitute a clear. Playthrough verification is in solve.cjs.
'use strict';
const assert=require('node:assert/strict');
globalThis.planck=require('planck');require('../src/levels');require('../src/sim');
const stats={stages:levels.length,phaseStarts:0,activations:0,turns:0,steps:0,breaks:0};
for(const level of [...levels,...trials,...extras]){
  for(let n=0;n<level.phases.length;n++){
    const phase=level.phases[n];
    const index=(stats.phaseStarts++)%13;
    const squad=[index,(index+6)%13,(index+9)%13];
    const s=new Sim({...level,phases:[phase],squad});
    for(let i=0;i<3&&s.status==='ready';i++){
      try{
        assert(s.launch(squad[i],[19,48,5][i],[1,.88,.95][i]));
        stats.turns++;
        let tick=0;
        while(s.status==='flight'){
          if([23,32,38].includes(tick)){
            const target=s.items.find(o=>o.target);
            if(s.activate(target?.x,target?.y))stats.activations++;
          }
          s.step();
          stats.steps++;tick++;
          assert(tick<=224);
          for(const b of s.items){
            assert(!b.dead);assert(Number.isFinite(b.x+b.y+b.angle+b.vx+b.vy));
            assert(b.hp>0||s.status!=='ready'||b.maxHp!==Infinity);
          }
          stats.breaks+=s.events.filter(e=>e.type==='break').length;
          s.events.length=0;
        }
        assert.equal(s.world.getBodyCount(),s.items.length+1);
        if(s.status==='ready')assert(!s.items.some(o=>o.shot));
      }catch(error){
        throw new Error(level.id+' phase '+(n+1)+' turn '+(i+1)+' tick '+s.tick,{cause:error});
      }
    }
  }
}
console.log(JSON.stringify(stats));
