# Building the route

The authoring source is src/levels.js. It contains a scorebook of 13 chapters, each with 16 named rows. Each row expands to ordinary data. One row can contain several distinct arena arrangements separated by a slash. Phase transitions retain the available squad. See API.md for expanded geometry and docs/PHYSICS.md for the separate editor.

## Reading a row

In First Flight, the code eT1b hA2w* jR2c places a low bamboo tower on column e, a wooden two-storey gate on h with a marked guard and a clay stockpile on j. The barrel inside the gate gives the player a second approach beneath the guard.

A leading > raises the sling by 105 pixels. An & within a phase links its marked actors to the same six-second window. Place portals in pairs. A target must exist in every phase.

| Field, left to right | Key |
| --- | --- |
| Column | a through k from left to right |
| Structure | T timber tower, B tapered structure on glass, A arch with barrel, E cantilever, L stone steps, I narrow wall, G permanent cliff |
| Other structures | U bunker, C kiln, N canopy, S balance column, F shelf, H hanging deck, V pendulum, P elevator, M carriage, W rotor |
| Other devices | D domino row, J tied boulder on slope, R stockpile, O portal, Q floating actor |
| Height | 1 to 4 storeys, usually 91 pixels each |
| Material | w wood, b bamboo, r reinforced, p paper, c clay, g glass, i ice, s stone, h iron, q crystal, x barrel, f flesh, m mirror, l seal |
| Optional occupant | * required guard, ! required boss, % distracting guard, $ seal, + crystal, ^ barrel, ? protected seal, # marked structural piece |
| Optional AI | 0 fear, 1 thread, 2 mirror, 3 wind, 4 magnet, 5 regeneration, 6 poison, 7 teleport, 8 drum, 9 counter, a frost, b shield, c summon, d bomb |

A target marker refers to the occupant unless the # suffix marks the supporting structure. Avoid placing a portal or an indestructible cliff as a required target. Aiming is unconstrained by the draft solver and a hand-played route may take a different approach.

## Preparing changes

Edit a row or use the separate editor for a custom fixture. Preserve stage IDs and verify the chapter signature hero is available at that point. The recruitment schedule uses zero-based offsets into the flattened campaign.

To search one changed stage in a disposable copy, run the following commands.

~~~sh
TRY=24 RUN=1 node tests/solve.cjs search 05-11
node tests/solve.cjs rate
node tests/solve.cjs verify
~~~

Search uses ballistic estimates, target movement prediction and alternate timings. Every candidate is evaluated from the beginning in the same simulation using only launcher inputs. Search failure leaves prior records untouched. Inspect the output before regenerating the ratings. Repeat with another RUN seed or author a legal input sequence directly if a changed layout needs different tactics. The current thresholds use a guaranteed completion floor and a three-moon target based on a verified score above the mandatory target points. Replay validation catches unreachable thresholds and score drift.

Run all the checks in LEVEL_COVERAGE.md after changing the simulation or content. Keep edited solutions, ratings and evidence together. Compare screenshots and play the result through the client before distribution.
