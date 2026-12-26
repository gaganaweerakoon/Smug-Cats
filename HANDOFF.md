# Smug Cats · private playable handoff

## Current state

This is a local continuation of gaganaweerakoon/Smug-Cats main at 84e2bcaf72138f8d4ddad5f7fac81c4f61890445. No changes were pushed. Keep the current tree. Do not extract the historical recovery archive over it. The source package excludes that obsolete ZIP.

Build with Node 24 and npm 11 using `npm ci` and `npm run build`. Open dist/Smug-Cats.html. Use docs/BUILD.md for the complete verification sequence and details on the isolated #authoring selector. Save via the title slot menu before moving the file.

- src/menu.js owns story, world and portraits. src/modes.js owns challenge setup, save management, recovery, honors and options. src/hud.js owns HUD, results, numeric shot controls and action dispatch. src/play.js owns admission, scoring, progression, camera and fixed steps. src/runtime.js owns browser input, visual time and lazy scenery.
- src/signatures.js, src/arena.js and src/audio.js own the cast motifs, combat effects and original cues. The 12 orange heads and boar painter remain intact in src/heads.js. Supplied PNGs are keyed by name. Daki and Gyutaro appear together, with Kaigaku and Nakime outside the main road.
- src/levels.js, src/ratings.js and src/sim.js define content, thresholds, defense fields and simulation. Seven levels changed. Historical inputs are preserved separately. Regenerate related evidence if changing physics. See docs/CHANGELOG.md and docs/LEVEL_COVERAGE.md.
- tests/journey.cjs takes an empty profile to credits, earns all 624 moons, clears all 13 trials and two special fights and tests no-dots rush, endless rotation and persistence. tests/client.cjs covers normal browser input, loss, recovery and restarts. tests/equivalence.cjs compares simulated worlds. The full test report and limitations live in docs.

## Next concrete task

Run a physical-device playtest on a Windows laptop and a mid-range Android phone. Use a fresh profile, no solution sheet, and log time to first launch, attempts, confusion, comfort and frame pace. Include 01-16 into 02-01, 07-16, 11-05, 12-10 and the final encounter. Ask players to match hidden-name cue samples before revealing the labeled sheet. Use those measurements to prioritize level tuning, mobile hit areas, gamepad and accessibility work. No 12–20 hour duration, platform-wide performance or player recognition claim has been verified.
