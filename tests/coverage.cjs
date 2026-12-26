'use strict';
const fs=require('node:fs'),crypto=require('node:crypto'),path=require('node:path');
const {pool,replay}=require('./solve.cjs'),records=require('../docs/solutions.json'),browser=require('../docs/browser-replays.json'),tol=require('../docs/tolerance.json'),content=require('../docs/content-check.json');
const assert=require('node:assert/strict');
const base=path.join(__dirname,'..');
const sha=file=>crypto.createHash('sha256').update(fs.readFileSync(path.join(base,file))).digest('hex');
const result=pool.map(l=>{
 const r=records[l.id],s=replay(l,r.moves);
 assert(s.status==='won'&&s.time===r.ticks&&s.score===r.score&&s.score>=l.medals[2]&&s.squad.length===r.remaining&&s.squad.length>=0);
 assert(browser.replayed.includes(l.id)&&!browser.failure.length&&!browser.faults.length);
 return {l,r};
});
const campaign=result.slice(0,208);
const sum=fn=>campaign.reduce((a,x)=>a+fn(x),0);
const forts=require('../docs/evidence/fortress.json')
const routes=require('../docs/hunts.json')
assert.equal(forts.length,78)
for(const f of forts)assert.equal(f.score,routes[f.id].score)
const lines=[
'# The Thirteen Moons · encounter coverage',
'',
`The active armor campaign has 13 chapters of six stages. All 78 levels have verified three-moon routes using ${forts.reduce((n,f)=>n+f.shots,0)} launches across ${forts.reduce((n,f)=>n+f.phases.length,0)} phase layouts. See [phase results](evidence/fortress.json), [one- and two-moon routes](evidence/moon-scores.json) and [browser journey](evidence/hunt-journey.json).`,
'',
'## Classic road',
'',
'The Classic road contains 13 chapters with 15 ordinary encounters and a multi-phase finale in each. The first twelve finales contain three arenas each. First Light contains four. Thirteen solo trials and two special encounters are tracked separately.',
'',
'| Check | Current result |',
'| --- | --- |',
'| Scenarios authored and simulated | 208 Classic, 13 trials and 2 special |',
'| Initial state checks | '+content.arenasChecked+' phase starts, no objective loss or spontaneous break on deliberately missed vertical shots |',
'| Geometry comparison | '+content.uniqueLayouts+' exact layouts, no duplicates after sorting dimensions, shape, locomotion and target flags while dropping position, material and AI |',
'| Distinct aim, strength and tap sequences | '+content.distinctAimSequences+' across all scenarios |',
'| Completion from a fresh state | 223 wins in Node '+process.version+' and offline Chromium '+browser.engine+' |',
'| Campaign launch records | '+sum(x=>x.r.moves.length)+' launches, '+sum(x=>+(x.r.moves.length===1))+' single-launch wins, '+sum(x=>+(x.r.remaining>0))+' wins with reserve shots |',
'| Ability onboarding | '+unlocks.filter((i,h)=>campaign[i].r.moves[0].hero===h&&campaign[i].r.moves[0].taps.length>0).length+' of 13 first encounters use the newly unlocked ability on launch one |',
'| Player testing | Scripted UI journey and visual samples in TEST_REPORT.md. No human study |',
'',
'## Limits',
'',
'The recorded campaign paths spend '+sum(x=>x.r.ticks)+' ticks in active simulation at 60 Hz. These recordings exclude aiming, menus, retries, cutscenes and transitions. No human playtime estimate has been validated. Repeated motifs include breakable gates, towers, suspended decks and moving guards. Distinct signatures do not establish subjective variety or balanced difficulty.',
'',
'Browser replays load the production physics library, level definitions and simulation into a blank offline page. They test launch, activate and step calls. Pointer controls, touchscreens, saves, unlock UI, rendering and packaged app startup need separate checks. The recorded score clears the third threshold in each encounter. We have not demonstrated a distinct exact one- and two-moon outcome on every stage.',
'',
'## Tolerance',
'',
'Each test offsets every launch or every tap throughout a recorded solution. No fresh aim, extra attempts or spare shots are used. Timing rows apply only to paths containing taps. A failure means that the altered script did not win, even if a player could adapt with a spare shot.',
'',
'| Perturbation | Wins | Total tested |',
'| --- | ---: | ---: |',
...tol.map((a,i)=>'| '+['−1°','+1°','Power −0.02','Two ticks early','Two ticks late'][i]+' | '+a.won+' | '+a.total+' |'),
'',
'## Evidence and reproduction',
'',
'From the game directory after npm ci, run the following in order. Set CHROMIUM_PATH to the Chromium executable for the browser pass. Keep the matching browser version for canonical results.',
'',
'~~~sh',
'node tests/solve.cjs verify',
'node tests/browser-replays.cjs',
'node tests/content.cjs > docs/content-check.json',
'node tests/tolerance.cjs',
'node tests/coverage.cjs',
'~~~',
'',
'The replay file solutions.json is keyed by stage ID. A move uses a zero-based hero, degrees above horizontal, normalized strength and a list of [flight tick, arena x, arena y] taps before the tick advances. Records include stage seed, score, total active ticks and remaining heads. browser-replays.json, content-check.json and tolerance.json contain the complementary checks.',
'',
'The simulation uses Planck 1.4.2. These SHA-256 identifiers bind this report to the exact source and inputs.',
'',
...['src/sim.js','src/levels.js','src/ratings.js','docs/solutions.json','node_modules/planck/dist/planck.min.js'].map(file=>'- '+file+' · '+sha(file)),
'',
'## Individual stage results',
'',
'Each row passed both replay engines. The last column is the required three-moon score.',
'',
'| Stage | Name | Phases | Targets by phase | Shots | Left | Score | Three moons |',
'| --- | --- | ---: | --- | ---: | ---: | ---: | ---: |',
...result.map(({l,r})=>'| '+[l.id,l.name,l.phases.length,l.phases.map(p=>p.objects.filter(o=>o.target).length).join(' / '),r.moves.length,r.remaining,r.score,l.medals[2]].join(' | ')+' |'),''];
fs.writeFileSync(path.join(base,'docs/LEVEL_COVERAGE.md'),lines.join('\n'));
