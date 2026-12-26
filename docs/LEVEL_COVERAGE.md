# The Thirteen Moons · encounter coverage

The active armor campaign has 13 chapters of six stages. All 78 levels have verified three-moon routes using 320 launches across 103 phase layouts. See [phase results](evidence/fortress.json), [one- and two-moon routes](evidence/moon-scores.json) and [browser journey](evidence/hunt-journey.json).

## Classic road

The Classic road contains 13 chapters with 15 ordinary encounters and a multi-phase finale in each. The first twelve finales contain three arenas each. First Light contains four. Thirteen solo trials and two special encounters are tracked separately.

| Check | Current result |
| --- | --- |
| Scenarios authored and simulated | 208 Classic, 13 trials and 2 special |
| Initial state checks | 250 phase starts, no objective loss or spontaneous break on deliberately missed vertical shots |
| Geometry comparison | 223 exact layouts, no duplicates after sorting dimensions, shape, locomotion and target flags while dropping position, material and AI |
| Distinct aim, strength and tap sequences | 223 across all scenarios |
| Completion from a fresh state | 223 wins in Node v24.22.3 and offline Chromium 158.0.8127.0 |
| Campaign launch records | 499 launches, 31 single-launch wins, 208 wins with reserve shots |
| Ability onboarding | 13 of 13 first encounters use the newly unlocked ability on launch one |
| Player testing | Scripted UI journey and visual samples in TEST_REPORT.md. No human study |

## Limits

The recorded campaign paths spend 66916 ticks in active simulation at 60 Hz. These recordings exclude aiming, menus, retries, cutscenes and transitions. No human playtime estimate has been validated. Repeated motifs include breakable gates, towers, suspended decks and moving guards. Distinct signatures do not establish subjective variety or balanced difficulty.

Browser replays load the production physics library, level definitions and simulation into a blank offline page. They test launch, activate and step calls. Pointer controls, touchscreens, saves, unlock UI, rendering and packaged app startup need separate checks. The recorded score clears the third threshold in each encounter. We have not demonstrated a distinct exact one- and two-moon outcome on every stage.

## Tolerance

Each test offsets every launch or every tap throughout a recorded solution. No fresh aim, extra attempts or spare shots are used. Timing rows apply only to paths containing taps. A failure means that the altered script did not win, even if a player could adapt with a spare shot.

| Perturbation | Wins | Total tested |
| --- | ---: | ---: |
| −1° | 141 | 208 |
| +1° | 144 | 208 |
| Power −0.02 | 154 | 208 |
| Two ticks early | 109 | 127 |
| Two ticks late | 120 | 127 |

## Evidence and reproduction

From the game directory after npm ci, run the following in order. Set CHROMIUM_PATH to the Chromium executable for the browser pass. Keep the matching browser version for canonical results.

~~~sh
node tests/solve.cjs verify
node tests/browser-replays.cjs
node tests/content.cjs > docs/content-check.json
node tests/tolerance.cjs
node tests/coverage.cjs
~~~

The replay file solutions.json is keyed by stage ID. A move uses a zero-based hero, degrees above horizontal, normalized strength and a list of [flight tick, arena x, arena y] taps before the tick advances. Records include stage seed, score, total active ticks and remaining heads. browser-replays.json, content-check.json and tolerance.json contain the complementary checks.

The simulation uses Planck 1.4.2. These SHA-256 identifiers bind this report to the exact source and inputs.

- src/sim.js · b54386422bdd1b14cc09fa1cfb69aa6547e797e04e9fc750c9a662aaebc6d972
- src/levels.js · 9ab0071d6f093538df9c9d71a1368d3d6de84724fc35594b448068582da0f130
- src/ratings.js · 4ba5a85d7ca3433940fb1b5a719d66a03afed5402c1bee4560e057a858d9d480
- docs/solutions.json · 93664fb146ffec7b9b3bfb9b6a575a84c555bf4f9d8d52853548e386936294a8
- node_modules/planck/dist/planck.min.js · c16edf1b6f0b74526a6da9db3241f8a0cc7b174acbfea058e660a6e270ab693f

## Individual stage results

Each row passed both replay engines. The last column is the required three-moon score.

| Stage | Name | Phases | Targets by phase | Shots | Left | Score | Three moons |
| --- | --- | ---: | --- | ---: | ---: | ---: | ---: |
| 01-01 | First Flight | 1 | 1 | 1 | 2 | 3600 | 3400 |
| 01-02 | Loose Rafters | 1 | 1 | 1 | 2 | 3600 | 3400 |
| 01-03 | Bell Practice | 1 | 1 | 1 | 2 | 3100 | 2900 |
| 01-04 | Two Tollkeepers | 1 | 2 | 2 | 2 | 4400 | 4200 |
| 01-05 | Pink Kindling | 1 | 2 | 1 | 3 | 4200 | 3900 |
| 01-06 | Ember Lane | 1 | 1 | 1 | 2 | 3600 | 3400 |
| 01-07 | Eavesdropper | 1 | 1 | 1 | 2 | 3700 | 3500 |
| 01-08 | A Short Fuse | 1 | 3 | 1 | 4 | 7800 | 7300 |
| 01-09 | Rice Mill | 1 | 2 | 2 | 2 | 3600 | 3400 |
| 01-10 | The Roof Inspector | 1 | 2 | 2 | 2 | 4300 | 4100 |
| 01-11 | Live Wire | 1 | 2 | 1 | 3 | 5200 | 4900 |
| 01-12 | Copper Kettle | 1 | 2 | 2 | 2 | 4100 | 3900 |
| 01-13 | Steep Rent | 1 | 2 | 2 | 2 | 4500 | 4300 |
| 01-14 | Evening Delivery | 1 | 2 | 1 | 3 | 4600 | 4300 |
| 01-15 | Last Windmill | 1 | 3 | 2 | 3 | 6400 | 6000 |
| 01-16 | The Bell Thief | 3 | 1 / 1 / 2 | 3 | 4 | 10700 | 10300 |
| 02-01 | The First Cut | 1 | 2 | 1 | 3 | 4200 | 3900 |
| 02-02 | Loose Ends | 1 | 1 | 1 | 2 | 3600 | 3400 |
| 02-03 | String Theory | 1 | 3 | 2 | 3 | 4400 | 4100 |
| 02-04 | Quiet Clearing | 1 | 2 | 1 | 3 | 6300 | 5900 |
| 02-05 | Moon Knot | 1 | 2 | 2 | 2 | 3400 | 3200 |
| 02-06 | Canopy | 1 | 2 | 1 | 3 | 5400 | 5100 |
| 02-07 | Cross Stitch | 1 | 2 | 2 | 2 | 4500 | 4300 |
| 02-08 | A Still Pool | 1 | 1 | 1 | 2 | 4000 | 3800 |
| 02-09 | Waterline | 1 | 2 | 1 | 3 | 5000 | 4700 |
| 02-10 | Silk Trap | 1 | 2 | 1 | 3 | 4300 | 4000 |
| 02-11 | Thread Tax | 1 | 2 | 2 | 2 | 3500 | 3300 |
| 02-12 | Low Branches | 1 | 2 | 2 | 2 | 4500 | 4300 |
| 02-13 | Knotted Guard | 1 | 3 | 2 | 3 | 6500 | 6100 |
| 02-14 | Widow’s Ladder | 1 | 3 | 2 | 3 | 4300 | 4000 |
| 02-15 | Last Spindle | 1 | 3 | 2 | 3 | 5400 | 5100 |
| 02-16 | The Weaver | 3 | 2 / 1 / 3 | 6 | 3 | 9500 | 9100 |
| 03-01 | Needle Rain | 1 | 2 | 1 | 3 | 5300 | 5000 |
| 03-02 | A Little Venom | 1 | 2 | 2 | 2 | 4700 | 4400 |
| 03-03 | False Lights | 1 | 1 | 1 | 2 | 3600 | 3400 |
| 03-04 | The Long Jetty | 1 | 2 | 2 | 2 | 4100 | 3800 |
| 03-05 | Still Reflection | 1 | 1 | 1 | 2 | 3200 | 3000 |
| 03-06 | Lily Pads | 1 | 3 | 3 | 2 | 4900 | 4700 |
| 03-07 | Tilted Shrine | 1 | 3 | 2 | 3 | 6200 | 5800 |
| 03-08 | Night Ferry | 1 | 2 | 2 | 2 | 4200 | 3900 |
| 03-09 | Flood Gates | 1 | 3 | 2 | 3 | 7100 | 6600 |
| 03-10 | The Other Shore | 1 | 2 | 2 | 2 | 4300 | 4100 |
| 03-11 | Reed Flutes | 1 | 2 | 2 | 2 | 3300 | 3100 |
| 03-12 | The Hollow Lamp | 1 | 2 | 2 | 2 | 5100 | 4800 |
| 03-13 | Fog Patrol | 1 | 3 | 2 | 3 | 6300 | 5900 |
| 03-14 | Sunken Bridge | 1 | 3 | 2 | 3 | 4900 | 4600 |
| 03-15 | A Real Shadow | 1 | 3 | 3 | 2 | 5300 | 5000 |
| 03-16 | The Winking Light | 3 | 1 / 3 / 2 | 5 | 4 | 10200 | 9800 |
| 04-01 | Wildfire | 1 | 2 | 1 | 3 | 6800 | 6300 |
| 04-02 | Brush Clearing | 1 | 3 | 2 | 3 | 5900 | 5500 |
| 04-03 | Crosswind | 1 | 2 | 2 | 2 | 4200 | 4000 |
| 04-04 | The Lookout | 1 | 2 | 2 | 2 | 4000 | 3800 |
| 04-05 | Thread the Gale | 1 | 1 | 1 | 2 | 3200 | 3000 |
| 04-06 | Hanging Hamlet | 1 | 3 | 3 | 2 | 3900 | 3700 |
| 04-07 | Twin Peaks | 1 | 3 | 2 | 3 | 6500 | 6100 |
| 04-08 | Sparks in Flight | 1 | 2 | 2 | 2 | 4300 | 4000 |
| 04-09 | Wind Chimes | 1 | 3 | 2 | 3 | 5000 | 4700 |
| 04-10 | Cutting Air | 1 | 2 | 2 | 2 | 4300 | 4100 |
| 04-11 | The East Anchor | 1 | 2 | 2 | 2 | 3200 | 3000 |
| 04-12 | A Narrow Pass | 1 | 2 | 2 | 2 | 4200 | 4000 |
| 04-13 | Ridge Duel | 1 | 3 | 3 | 2 | 4400 | 4200 |
| 04-14 | Split Rudder | 1 | 3 | 3 | 2 | 3400 | 3200 |
| 04-15 | Storm Front | 1 | 3 | 2 | 3 | 6200 | 5800 |
| 04-16 | The Running Wind | 3 | 2 / 1 / 2 | 5 | 3 | 8300 | 8000 |
| 05-01 | Three Little Bombs | 1 | 3 | 2 | 3 | 5200 | 4900 |
| 05-02 | A Delayed Reply | 1 | 2 | 2 | 2 | 3300 | 3100 |
| 05-03 | Ore Cart | 1 | 2 | 1 | 3 | 5700 | 5300 |
| 05-04 | The Lodestone | 1 | 2 | 2 | 2 | 4300 | 4100 |
| 05-05 | One Loose Stone | 1 | 1 | 1 | 2 | 3900 | 3600 |
| 05-06 | Weight and See | 1 | 3 | 2 | 3 | 5200 | 4900 |
| 05-07 | Iron Choir | 1 | 3 | 2 | 3 | 5400 | 5100 |
| 05-08 | A Hot Seam | 1 | 3 | 2 | 3 | 7200 | 6700 |
| 05-09 | Chain Lift | 1 | 3 | 2 | 3 | 4400 | 4100 |
| 05-10 | Pickaxe Alley | 1 | 2 | 2 | 2 | 4300 | 4000 |
| 05-11 | Stone Soup | 1 | 2 | 2 | 2 | 3300 | 3100 |
| 05-12 | Crush Depth | 1 | 2 | 2 | 2 | 4500 | 4300 |
| 05-13 | The Foreman | 1 | 3 | 3 | 2 | 5200 | 4900 |
| 05-14 | A Calculated Fall | 1 | 3 | 2 | 3 | 5900 | 5500 |
| 05-15 | The Last Vault | 1 | 3 | 2 | 3 | 4900 | 4600 |
| 05-16 | Bloodstone Dominion | 3 | 3 / 1 / 2 | 5 | 4 | 10600 | 10100 |
| 06-01 | Hook and Swing | 1 | 2 | 1 | 3 | 5400 | 5100 |
| 06-02 | Coupling Trouble | 1 | 2 | 2 | 2 | 3200 | 3000 |
| 06-03 | Platform Nine | 1 | 2 | 2 | 2 | 4800 | 4500 |
| 06-04 | The Sleeper | 1 | 3 | 3 | 2 | 5500 | 5200 |
| 06-05 | Mind the Gap | 1 | 2 | 2 | 2 | 3300 | 3100 |
| 06-06 | Boxcar Shuffle | 1 | 2 | 2 | 2 | 3800 | 3600 |
| 06-07 | Night Shift | 1 | 3 | 3 | 2 | 4700 | 4500 |
| 06-08 | All Aboard | 1 | 3 | 2 | 3 | 4800 | 4500 |
| 06-09 | Broken Signals | 1 | 3 | 3 | 2 | 3500 | 3300 |
| 06-10 | Dream Tunnel | 1 | 2 | 2 | 2 | 4300 | 4000 |
| 06-11 | Spare the Mail | 1 | 2 | 2 | 2 | 3900 | 3700 |
| 06-12 | Loose Cargo | 1 | 2 | 2 | 2 | 5200 | 4900 |
| 06-13 | The Conductor | 1 | 3 | 3 | 2 | 4600 | 4400 |
| 06-14 | Shunting Yard | 1 | 3 | 2 | 3 | 6100 | 5700 |
| 06-15 | Last Call | 1 | 3 | 3 | 2 | 3900 | 3700 |
| 06-16 | The Dream Engine | 3 | 3 / 3 / 2 | 7 | 4 | 10100 | 9700 |
| 07-01 | In Plain Mist | 1 | 2 | 2 | 2 | 3800 | 3600 |
| 07-02 | Silk Screen | 1 | 2 | 2 | 2 | 4300 | 4000 |
| 07-03 | Double Bill | 1 | 2 | 2 | 3 | 5500 | 5200 |
| 07-04 | The Red Balcony | 1 | 3 | 2 | 3 | 5500 | 5200 |
| 07-05 | A Thread Apart | 1 | 2 | 1 | 3 | 4300 | 4000 |
| 07-06 | Night Market | 1 | 4 | 2 | 4 | 10900 | 10100 |
| 07-07 | Pair of Aces | 1 | 2 | 2 | 3 | 5200 | 4900 |
| 07-08 | Canal Crossing | 1 | 3 | 3 | 2 | 3900 | 3700 |
| 07-09 | Spinning Sashes | 1 | 2 | 2 | 2 | 3800 | 3600 |
| 07-10 | Venom Alley | 1 | 2 | 1 | 3 | 5300 | 5000 |
| 07-11 | No Refunds | 1 | 3 | 2 | 3 | 6200 | 5800 |
| 07-12 | One Breath | 1 | 2 | 2 | 3 | 5200 | 4900 |
| 07-13 | Neon Guard | 1 | 3 | 3 | 2 | 4700 | 4500 |
| 07-14 | Firework Tax | 1 | 4 | 3 | 3 | 6600 | 6100 |
| 07-15 | Duel at Dusk | 1 | 2 | 2 | 3 | 5300 | 5000 |
| 07-16 | The Broken Bell | 3 | 2 / 2 / 2 | 6 | 3 | 11900 | 11500 |
| 08-01 | A Hard Landing | 1 | 3 | 2 | 3 | 5100 | 4800 |
| 08-02 | Paving Stones | 1 | 3 | 1 | 4 | 8000 | 7500 |
| 08-03 | Clay Post | 1 | 3 | 2 | 3 | 5200 | 4900 |
| 08-04 | The Wandering Jar | 1 | 2 | 2 | 2 | 4300 | 4100 |
| 08-05 | Potter’s Window | 1 | 1 | 1 | 2 | 3200 | 3000 |
| 08-06 | Mill Race | 1 | 2 | 2 | 2 | 4200 | 3900 |
| 08-07 | Wet Glaze | 1 | 3 | 2 | 3 | 5500 | 5200 |
| 08-08 | Kiln Disaster | 1 | 4 | 3 | 3 | 6900 | 6500 |
| 08-09 | Bridge of Bowls | 1 | 3 | 2 | 3 | 5000 | 4700 |
| 08-10 | The Wrong Door | 1 | 2 | 2 | 2 | 3800 | 3600 |
| 08-11 | Safe Parcel | 1 | 2 | 2 | 2 | 3400 | 3200 |
| 08-12 | Glass River | 1 | 2 | 1 | 3 | 6200 | 5800 |
| 08-13 | Pottery Lesson | 1 | 3 | 3 | 2 | 4400 | 4200 |
| 08-14 | Wheel Within | 1 | 2 | 2 | 2 | 4000 | 3800 |
| 08-15 | Water Clock | 1 | 3 | 3 | 2 | 3900 | 3700 |
| 08-16 | The Priceless Collection | 3 | 3 / 1 / 3 | 7 | 3 | 10500 | 10100 |
| 09-01 | Leaf Storm | 1 | 3 | 2 | 2 | 5700 | 5400 |
| 09-02 | Take a Spin | 1 | 3 | 2 | 2 | 5200 | 4900 |
| 09-03 | Thunderheads | 1 | 3 | 3 | 1 | 3800 | 3700 |
| 09-04 | The Drummer | 1 | 3 | 2 | 2 | 4100 | 3900 |
| 09-05 | Interval | 1 | 2 | 2 | 1 | 2800 | 2700 |
| 09-06 | Rain Catchers | 1 | 2 | 2 | 1 | 2200 | 2100 |
| 09-07 | Thunder Road | 1 | 4 | 4 | 1 | 3800 | 3600 |
| 09-08 | A Loud Mistake | 1 | 3 | 2 | 2 | 6100 | 5700 |
| 09-09 | Crossing Sparks | 1 | 2 | 2 | 1 | 2800 | 2700 |
| 09-10 | Weather Vane | 1 | 2 | 2 | 1 | 3300 | 3200 |
| 09-11 | Save the Chime | 1 | 3 | 3 | 1 | 2400 | 2300 |
| 09-12 | Sound Barrier | 1 | 2 | 2 | 1 | 3400 | 3300 |
| 09-13 | Bad Mood | 1 | 3 | 2 | 2 | 4900 | 4700 |
| 09-14 | The Loudest Tile | 1 | 3 | 2 | 2 | 5300 | 5000 |
| 09-15 | Three Bad Omens | 1 | 4 | 4 | 1 | 3800 | 3600 |
| 09-16 | The Real Storm | 3 | 3 / 2 / 1 | 6 | 3 | 11400 | 11000 |
| 10-01 | A Crooked Line | 1 | 1 | 1 | 1 | 2100 | 2000 |
| 10-02 | Serpent Gate | 1 | 2 | 2 | 1 | 2700 | 2600 |
| 10-03 | Compass Rose | 1 | 2 | 2 | 1 | 2300 | 2200 |
| 10-04 | Second Thoughts | 1 | 2 | 2 | 1 | 3900 | 3700 |
| 10-05 | A Blind Corner | 1 | 2 | 2 | 1 | 2800 | 2700 |
| 10-06 | Stone Circle | 1 | 2 | 2 | 1 | 2900 | 2800 |
| 10-07 | Three Points | 1 | 4 | 4 | 1 | 3200 | 3000 |
| 10-08 | Counterweight | 1 | 2 | 2 | 1 | 2900 | 2800 |
| 10-09 | A Distant Knock | 1 | 3 | 3 | 1 | 3300 | 3100 |
| 10-10 | Reverse Course | 1 | 2 | 2 | 1 | 3400 | 3300 |
| 10-11 | The Quiet Tile | 1 | 2 | 2 | 1 | 2400 | 2300 |
| 10-12 | Last Ration | 1 | 3 | 2 | 2 | 4800 | 4600 |
| 10-13 | Echo Chamber | 1 | 3 | 3 | 1 | 3500 | 3400 |
| 10-14 | Falling North | 1 | 3 | 3 | 1 | 2800 | 2700 |
| 10-15 | The Way In | 1 | 3 | 2 | 2 | 3800 | 3600 |
| 10-16 | True North | 3 | 1 / 3 / 3 | 6 | 4 | 10600 | 10100 |
| 11-01 | First Frost | 1 | 3 | 2 | 2 | 5300 | 5000 |
| 11-02 | Thin Ice | 1 | 4 | 3 | 2 | 4500 | 4200 |
| 11-03 | A Hot Bath | 1 | 3 | 3 | 1 | 4600 | 4300 |
| 11-04 | The Ice Sculptor | 1 | 3 | 3 | 1 | 4400 | 4200 |
| 11-05 | Winter Window | 1 | 3 | 3 | 1 | 3700 | 3500 |
| 11-06 | A Long Slide | 1 | 2 | 2 | 1 | 3800 | 3600 |
| 11-07 | Cold Snap | 1 | 4 | 4 | 1 | 3700 | 3500 |
| 11-08 | Palace Pond | 1 | 3 | 3 | 1 | 2900 | 2800 |
| 11-09 | Fogged Glass | 1 | 2 | 2 | 1 | 3000 | 2800 |
| 11-10 | Snow Mill | 1 | 3 | 3 | 1 | 3100 | 2900 |
| 11-11 | Frozen Bell | 1 | 3 | 2 | 2 | 5500 | 5200 |
| 11-12 | Snow Blind | 1 | 2 | 2 | 1 | 2900 | 2800 |
| 11-13 | Black Ice | 1 | 3 | 3 | 1 | 3800 | 3600 |
| 11-14 | The Ice Dam | 1 | 4 | 3 | 2 | 5400 | 5100 |
| 11-15 | The Slow Thaw | 1 | 4 | 3 | 2 | 5800 | 5400 |
| 11-16 | Lotus Heart | 3 | 3 / 2 / 3 | 7 | 4 | 11100 | 10600 |
| 12-01 | Silver Grass | 1 | 2 | 2 | 1 | 3400 | 3300 |
| 12-02 | A Fine Cut | 1 | 2 | 2 | 1 | 2900 | 2800 |
| 12-03 | Crescent Gate | 1 | 2 | 2 | 1 | 2300 | 2200 |
| 12-04 | The Moon Guard | 1 | 3 | 3 | 1 | 3600 | 3400 |
| 12-05 | An Open Eye | 1 | 3 | 3 | 1 | 2300 | 2200 |
| 12-06 | Moving Stair | 1 | 4 | 4 | 1 | 3000 | 2900 |
| 12-07 | Night Patrol | 1 | 3 | 3 | 1 | 3900 | 3800 |
| 12-08 | Sparking Blades | 1 | 3 | 3 | 1 | 4200 | 4000 |
| 12-09 | The Long Fall | 1 | 3 | 2 | 2 | 4300 | 4100 |
| 12-10 | Parry | 1 | 2 | 2 | 2 | 4300 | 4100 |
| 12-11 | An Untouched Moon | 1 | 3 | 3 | 1 | 3100 | 2900 |
| 12-12 | The Final Edge | 1 | 2 | 2 | 1 | 3500 | 3300 |
| 12-13 | Spiral Watch | 1 | 3 | 3 | 1 | 3900 | 3800 |
| 12-14 | Tumbling Spires | 1 | 4 | 3 | 2 | 4900 | 4600 |
| 12-15 | A Narrow Eclipse | 1 | 4 | 3 | 2 | 4600 | 4300 |
| 12-16 | Crescent Siege | 3 | 1 / 3 / 4 | 7 | 4 | 10300 | 9900 |
| 13-01 | Unwelcome Mat | 1 | 3 | 3 | 1 | 3500 | 3400 |
| 13-02 | Moving Walls | 1 | 3 | 3 | 1 | 2300 | 2200 |
| 13-03 | Detour | 1 | 2 | 2 | 1 | 2700 | 2600 |
| 13-04 | Mirror Room | 1 | 4 | 4 | 1 | 3700 | 3500 |
| 13-05 | An Open Door | 1 | 2 | 2 | 1 | 2300 | 2200 |
| 13-06 | Ballroom | 1 | 4 | 4 | 1 | 3000 | 2900 |
| 13-07 | Night Shift Ends | 1 | 2 | 2 | 2 | 4800 | 4500 |
| 13-08 | Falling Rooms | 1 | 3 | 3 | 1 | 3300 | 3100 |
| 13-09 | Missing Floor | 1 | 2 | 2 | 1 | 3200 | 3000 |
| 13-10 | Such Bad Manners | 1 | 3 | 3 | 1 | 3900 | 3800 |
| 13-11 | Last Keepsake | 1 | 3 | 1 | 3 | 4500 | 4200 |
| 13-12 | East Window | 1 | 2 | 2 | 1 | 2800 | 2700 |
| 13-13 | Revolving Door | 1 | 3 | 3 | 1 | 3400 | 3200 |
| 13-14 | Break for Dawn | 1 | 4 | 2 | 3 | 6100 | 5700 |
| 13-15 | The Final Toll | 1 | 4 | 2 | 3 | 5100 | 4800 |
| 13-16 | First Light | 4 | 3 / 3 / 2 / 4 | 12 | 3 | 13100 | 12600 |
| trial-0 | Bend the Brook | 1 | 2 | 2 | 1 | 2300 | 2200 |
| trial-1 | Unholy Bonfire | 1 | 4 | 2 | 3 | 5500 | 5100 |
| trial-2 | A Line of Sparks | 1 | 3 | 2 | 2 | 3300 | 3100 |
| trial-3 | Shear Delight | 1 | 3 | 1 | 3 | 4300 | 4000 |
| trial-4 | The Quiet Tide | 1 | 2 | 2 | 1 | 2800 | 2700 |
| trial-5 | Through the Keyhole | 1 | 2 | 1 | 2 | 4300 | 4100 |
| trial-6 | Smoldering Screens | 1 | 4 | 1 | 4 | 8200 | 7600 |
| trial-7 | A Perfect Cadence | 1 | 4 | 2 | 3 | 6100 | 5700 |
| trial-8 | Grapple Yard | 1 | 3 | 3 | 1 | 2300 | 2200 |
| trial-9 | The Other Side | 1 | 2 | 2 | 1 | 2200 | 2100 |
| trial-10 | Bedrock | 1 | 3 | 2 | 2 | 3700 | 3500 |
| trial-11 | Loose Leaves | 1 | 3 | 1 | 3 | 7300 | 6800 |
| trial-12 | Three Switchbacks | 1 | 2 | 2 | 1 | 2800 | 2700 |
| extra-0 | Lightning Debt | 1 | 3 | 3 | 1 | 3400 | 3300 |
| extra-1 | Room Service | 1 | 2 | 2 | 1 | 2800 | 2700 |
