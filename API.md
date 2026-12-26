# Simulation contract

Load Planck UMD, src/sim.js. For Node use globalThis.planck=require('planck');require('./src/sim.js').
World 1280 × 720, y+ down. Ground starts at 600, launcher centered at (190,455). Gravity 680px/s², full speed 1000px/s. Sim frozen between turns. Each step = 1/60 s.

Level = {id,chapter:1..13,stage:1..6 (armor) or 1..16 (Classic),name,boss:boolean,squad:number[0..12],phases:[{objects:[...],linked?:true,objective:'text'}],fixed?:true,sling?:[190,455]}.
Objects = {x,y,w,h,angle?:radians,mat:'wood'|'bamboo'|'reinforced'|'paper'|'clay'|'glass'|'ice'|'stone'|'iron'|'glacier'|'granite'|'steel'|'crystal'|'barrel'|'flesh'|'mirror'|'seal'|'ground'|'enemy', r?:radius for circle, static?:true, rope?:[anchorX,anchorY],target?:true, protect?:true, ai?:'fear'|'thread'|'wind'|'shield'|'regen'|'teleport'|'drum'|'mirror'|'frost'|'summon'|'magnet'|'bomb'|'counter'|'poison',boss?:true, motor?:angularSpeed,move?:[dx,dy,periodSeconds],invincible?:true}. Default r=22 enemy r=32 boss. Explicit static:true supports floating enemies, destructible objects etc. Ground always indestructible. All objects marked target:true required, defaults to all enemies if none marked. protect:true means instant failure on destruction. linked:true sets 6 seconds of live physics to kill all marked targets after first kill.

- new Sim(level). sim.launch(heroIndex,angleDegreesAboveHorizontal,power0to1) => true if succeeds. Angles -55..89. sim.activate(worldX,worldY) => boolean (omit both coords to use forward direction). sim.step() per tick. sim.preview(heroIndex,angle,power) => [{x,y},...] every 4 ticks up to 2 seconds. sim.sling=[x,y].
- sim.items array of alive {kind:'hero'|'enemy'|'boss'|'block'|'needle'|'charge'|'shot',id,x,y,vx,vy,w,h,r,angle radians,mat,hp,maxHp,target,rope?,ai?,state,...}. r falsy = rectangle. vx/vy px per second. rope is [x,y] or null, line to center. Charge has fuse in ticks. state = 'idle'|'alert'|'active'|'recover'|'stagger'. During 'alert' show enemy warning, during 'active' show ai effect, particularly if .shield true. Enemy .destination = [x,y] if teleport imminent. .burn, .poison and .shield status. .link stores other object for drawn thread. .spawnX and .spawnY. mat = kind for projectiles.
- sim.hero or null. sim.hero.index is hero ID. r=22. sim.hero.active = ticks remaining; sim.hero.uses = activations left. sim.hero.link = attached object if ribbon. sim.hero.ghost = phasing. sim.hero.radiusFX for ability area. sim.phase (1 based), sim.tick (flight ticks elapsed this turn), sim.time (total elapsed simulation ticks), sim.linkedTimer (0 or ticks left), sim.status 'ready'|'flight'|'won'|'lost', sim.score, sim.squad remaining zero-based hero IDs. sim.reason failure text.
- sim.events drain with splice(0), entries {type,x,y,mat,index?,...} where type = 'launch'|'ability'|'impact'|'break'|'blast'|'cut'|'alert'|'cast'|'phase'|'won'|'lost'|'chain'|'pulse'. impact includes power 0..1, blast + pulse include radius, chain has tx and ty endpoint. index is hero ID on hero events.
- Classic score awards 100 per structural destruction, 600 enemy, 1000 boss, 1000 per phase, 1000 per remaining shot on victory.

Portal pairs use {mat:'portal', r:30,x,y} in insertion order. AI bomb detonates on destruction. Preview assumes unobstructed flight under gravity. See docs/PHYSICS.md for the editor, fixed-step behavior and test commands.

## Armor campaign

Load levels, hunt-ratings, hunts, keeps and sim in build.cjs order. `hunts` has 78 A records. Enemies use `tier` 1–4, `reward` 400/800/1200/2000, `hp` 100, a supplied portrait index and optional helmet. Block pins are zero-based indices in the same phase. Post feet use welds and lintels pivot on supporting posts. Hardened ice uses glacier and reinforced steel uses steel.

The armor road uses `sim.volley(guard)` to describe the upcoming bolt spread in radians. `sim.settleDebris()` advances rigid bodies only after victory in an isolated lesson. It never awards points, applies new hits or advances a campaign.

A wound event carries object, tier, r, kind, hurt, hp and armorBreak. An enemy break carries tier, r and boss. A points event carries the defeated object's ID and payout. No structure or wave points are added in armor levels. Victory grants 1,500 per unused head. The three thresholds are in level.medals.
