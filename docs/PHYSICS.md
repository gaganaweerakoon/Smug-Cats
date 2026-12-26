# Physics, authoring and reproducibility

## Armor rules

The active campaign uses src/keeps.js. Ground posts stay fixed until destroyed. Upper posts weld to a supporting deck. Each beam pivots at its two supporting joints. Removing either body removes its joints. Barrels use an 89-pixel blast with distance and mass falloff. Glass does not broadcast shatter damage to other panes on this road. The 28-tick rest check also considers moving guards. Frost and summon guards fire at the approaching hero. Wounded guards interrupt their current action on a stronger hit. A new launch gives a surviving guard a fresh telegraph. The renderer reads the same volley angles as the firing logic. Chapter 6 flesh panels recover near a surviving crystal, but armor health never regenerates. See CONTROLS.md for tier caps. Classic-specific examples below use the earlier rules.

## Runtime

Planck.js 1.4.2 provides continuous collision detection on bullet bodies, rigid-body stacks, sleep, adjustable friction and restitution, and joints for load-bearing ropes and springs. The browser and Node harness run the same code in src/sim.js. The editor loads the UMD build installed by npm ci. The deterministic input unit is one simulation tick at 60 Hz, with 8 velocity and 4 position iterations. Coordinates use pixels in a 1280 × 720 arena, y down, and 40 pixels per Planck metre. Gravity is 680 px/s². The ground surface is at y = 600.

Power multiplies 1000 px/s. Positive angles rise above horizontal. The preview uses semi-implicit Euler integration, so after n steps the vertical displacement is n × vy / 60 + 680 × n × (n + 1) / 7200. The line predicts gravity-only flight. Powers, barriers, enemy actions and collisions change the shot. For timing comparisons, the simulation freezes between shots. The quiet rule is 22 consecutive ticks without a moving dynamic body over 48 px/s or a pending bomb or needle. A turn ends after at most 224 steps. A phase change rebuilds the arena with score, elapsed time and remaining inventory preserved. Enemy cooldowns, movement and linked timers use live simulation time only.

The contact listener caches relative normal velocity at the actual contact point and combines it with Planck's normal impulse, which depends on effective masses, rotation and restitution. Sub-threshold contacts cannot erode a resting stack. Penetrating dashes can bypass light material collision response and apply a separate cutting strike. Per-material constants live in Sim.materials. Damaged crystal generators release shields. Flesh regeneration depends on an intact crystal. Fire and poison interrupt defense. Explosion and glass chains act on existing bodies. Decorative fragments belong to the renderer. Dropping a support leaves the upper storeys fully dynamic.

Rope anchors connect world coordinates to body centers using a maximum-length joint. Suspended broad decks add torsion and damping while attached, so a round load can remain balanced. Rope cuts release this support. The Planck version only initializes the direction used by getReactionForce when a joint is first solved, so load testing waits for it. Mitsuri uses a spring distance joint with damping. Portal entries are paired by order and have an 18-tick recursion guard.

## Powers and counterplay

Hero ids follow the order in src/cast.js. A flight input may include a target point. Without it a directional skill follows the current heading. Tengen and Muichiro allow a second input to trigger early detonation or materialization. Obanai has three bends spaced at least four ticks apart. A failed ribbon attachment does not consume the activation. Mist checks for clear space before returning to solid form. The remaining skills each have one activation. Individual outcomes include a curved dash, burning chain, conduction, cutting arc, damped field, poison needles, flame rush, three timed sticky projectiles, spring grapple, temporary phasing, a heavy vertical strike, a mass-sensitive vortex and targeted bends.

Enemy reactions begin when a head comes within 520 pixels. A 22-tick warning precedes a 29-tick active window. Close counters can shorten the window. Recovery is 90 ticks. Damage can stagger enemies and poison can interrupt reactions. Frost and summon can create one temporary defense per guard. Boss mechanics combine authored arenas and objective changes in src/levels.js with chapter-specific active responses in Sim.bossAction. Some phases use target structures in place of a visible boss. These powers are original game interpretations. A linked objective restores defeated marks if six seconds of live physics pass before the final target falls. Breaking a protected body takes priority over clearing the phase.

## Arena workshop

Run npm ci at the project root. Open tools/editor.html locally in a modern desktop browser. Keep the relative directory layout intact. This is a developer utility and does not share saves with the player.

1. Choose a campaign stage, trial or extra and use **Open copy**. Choose an individual phase to edit. **+ Phase** makes a new copy of the current arrangement.
2. Click a body to select it, drag to position it, and nudge with arrow keys. Shift moves ten pixels. Drag the launcher or the amber anchor of a suspended body. Use the inspector to resize, rotate, assign powers and materials, edit movement, configure a rope, mark targets or designate protected objects.
3. Set the squad with numeric hero IDs from 0 to 12. Use **Fixed order** for a prescribed sequence. Keep objective text consistent with the marks. **Check drift** runs an isolated near-vertical missed shot and reports breakage and surviving targets. Some deliberately moving structures travel during this check.
4. Use **Playtest** to start from the first phase. Pull from the launcher or set angle and power. Click in flight to target abilities. **Pause** allows single-tick stepping. Read the event log, target health, speed, enemy states and score. **Restart** rebuilds the working copy.
5. **Save level** exports the expanded level as JSON. **Save attempt** exports the copy, launch commands, tick-indexed taps, current result and score. An unfinished run is only a candidate. **Import JSON** opens the level from either file. Closing the tab discards unsaved changes.

The editor is designed for trusted project files. It validates common body, target, squad and pairing errors. Run the campaign validator and solution verifier before promoting edits. Edited levels keep their original ID, so give any new campaign entry its own ID and recalibrate its medals during integration.

## Automated checks

Run from the project root after npm ci.

- node tests/physics.cjs exercises trajectory agreement, render scheduling, collision thresholds, penetration, structural failure, rope behavior, explosions, all thirteen activation budgets, resets, enemy states, protected marks, linked recovery, phase transitions and campaign stability under a near-vertical miss.
- node tests/stress.cjs runs cloned phase arenas with test squads and synthetic commands. It checks finite body states, cleanup, bounded turns and world body counts.
- CHROMIUM_PATH=/path/to/chromium node tests/editor.cjs opens the actual workshop, edits a stage, tests a launch, applies a power, exports a record, and imports it back.

The stress harness varies the squad and isolates individual phases. Its counts measure physics execution only. See the separate campaign solution records for legitimate wins. A deterministic replay in one runtime does not guarantee identical floating-point behavior in every browser. These tests cannot establish human difficulty, readability or playtime.

## Boss field update

Sim.fields() describes the current geometry, direction, warning and active flags for nine zones in seven boss phases. Sim.crossFields applies effects to the flying head before Planck advances. The renderer reads the same rectangles. Motion and flash toggles never disable danger. See GAME_DESIGN.md for phase cues. tests/defenses.cjs checks entry, warning, activation and restart. tests/equivalence.cjs runs paired worlds, one painted every fourth tick and at turn boundaries, one without a renderer. Position, velocity, health, enemy state, body count, score, phase and status are compared on every tick.
