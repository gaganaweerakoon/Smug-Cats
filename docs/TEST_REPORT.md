# Smug Cats · private build test report

## Short campaign

The current offline HTML has SHA-256 `db7378a73ef7f930db5e26052c9cf1d224f2dbb298c47069d4e36ec6cb07c71a`. Node verified all 78 new three-moon records and all 223 legacy, trial and special records. No encounter cleared by repeatedly launching with the default angle and power without casting. A near-vertical miss preserved the targets in every wave. See tests/hunt-balance.cjs.

Chromium 158 completed all 78 encounters in order with 234 moons, 13 trials, two special duels, all 13 rush fights and 18 endless fights using recorded inputs and a virtual frame clock. See evidence/hunt-journey.json and hunts.json. Touch emulation covered all 17 rehearsal taps, swapping at the sling, the live cue and the Classic road. Client tests exercised save-slot recovery, replays, retry and controls. The last boss showed a 23-pixel gap between queue and bonus in the 1280 × 720 test. No physical-device or human difficulty study was conducted.

## Original Classic road report

Base main 84e2bcaf72138f8d4ddad5f7fac81c4f61890445. Linux x86-64, Node 24.22.3, npm 11.19.1, headless Chromium 158.0.8127.0. Playwright used offline contexts and disposable profiles. The delivery HTML is 11,106,228 bytes with SHA-256 `221465a4415e93ac0b6a0c01554f05dbe5a7cacf7585547a04fb60931e90a6bf`.

## Outcome

| Check | Observed | Evidence |
|---|---|---|
| Original checkout | Clean main matched the requested revision. npm ci and build worked. All baseline checks passed before changes. Captured offline scenes and exercised drag, touch and keyboard. | evidence/baseline.txt |
| Automated physics and saves | 44 physics and 9 profile fixtures passed. Stress exercised 580 turns and 83,498 ticks on 250 phase starts. | evidence/node.txt, physics-stress.json |
| Level integrity | 13 × 16 campaign stages, 13 solo trials and 2 specials. 223 distinct layouts and aim sequences. No normalized duplicates, missing targets or locked campaign squads. | content-check.json |
| Solution replays | Node and offline Chromium each reproduced 223/223 wins matching score, ticks and reserves, all meeting the third moon target. | browser-replays.json, solutions.json, LEVEL_COVERAGE.md |
| Full packaged UI | From a blank profile the ordinary DOM controls earned 624 campaign moons, crossed 01-16 into 02-01, reached both twins, cleared 13-16, visited sunrise and credits, won 13 trials and two extras, then retained 223 records. Checked all recruitment milestones, intermediate reloads and final reload. | evidence/journey.json |
| Challenges | 13 successive no-dots boss victories, 18 endless victories including the rotation, star charm persisted. Separate offline daily win and practice setup. | evidence/journey.json, tests/client.cjs |
| Boss tactics | All 40 finale phases visited in order. Nine extra hazard zones exercised and all 13 encounters produced enemy casts. Separate fixtures exercise all 14 enemy archetypes. | evidence/defenses.json, tests/physics.cjs |
| Gameplay and rendering | Paired simulations with and without rendering compared 70,442 ticks, 18,083 sampled draws and all 13 powers. Matched positions, velocities, HP, states, score, status, phase and object counts. | evidence/equivalence.json |
| Ordinary browser input | Blank profile locks, canceled pull, two-finger pinch during drag, wheel, escape, aim form, intentional losses, retry, pointer launch, tap, replay without reward, slot export, import, confirmation, restoration, reset, practice, background blur, daily win and temporary authoring isolation. | tests/client.cjs, evidence/client.json |
| Assets and tools | All 16 supplied enemy file digests match. Positive orientation and aspect verified at selection and in arena draw calls. Photo digests and opaque master pixels passed. Portrait gallery, custom PNG import, reload and revert, corrupt profile recovery and level editor passed. | evidence/browser.txt, sprites.sha256 |
| Visual QA | Inspected rendered title, map, story, roster, squad, options, pause, results, ending, all chapter backdrops, action and ability samples. Reviewed shuffled unlabeled grayscale and low-detail sheets. Fixed clipped gallery, crowded long squads, overlapping effect examples and similar water effects. | evidence/ directory |

The journey uses synthetic DOM clicks, number fields and a virtual requestAnimationFrame clock advancing 80 ms per paint. The app performs each launch, cast, fixed step, reward and save. No earned win was injected. The final journey took about 49 seconds of test-runner wall time. It is separate from manual play and from the real-time Playwright mouse, touch and keyboard checks. Campaign reference shots take 66,916 active ticks, about 18.6 minutes without aiming, menus or failed attempts. This gives no estimate of ordinary player duration. A perturbation of −1° on every launch still cleared 141/208 recorded routes. A +1° perturbation cleared 144/208. See LEVEL_COVERAGE.md for timing sensitivity.

## Performance and screens

- One headless offline load from navigation to the first play control took 1,130 ms. Across 100 repeated final-boss restarts, click through two animation callbacks took 63.1 ms median and 94.7 ms p95. Six sampled JavaScript heap readings ranged from 30.0 MB to 37.9 MB and ended at 33.4 MB. Sampling does not establish total process memory or rule out all leaks.
- The isolated arena renderer measured 6.9 ms median and 13.1 ms p95 over 3,038 frames of six winning routes, with readback. This excludes the complete browser composition and is not an FPS claim. See arena-results.json.
- Scripted viewport checks covered 1280×720, 1366×768, 1536×864, 1920×1080, 2560×1440, 800×360, 844×390, 915×412, 1024×768 and 390×844. The mobile sizes are emulation. The synthetic gamepad test exercised menu selection, aim, launch, cast and pause.
- The screen sweep uses authoring access for locked regions. The named sprite test renders each actual phase in isolation. The action samples use timed launches in the built client. The UI journey uses ordinary progression with no authoring flag. Standalone ability samples in abilities.jpg use the renderer harness and a common practice structure. The comparison sheet is a diagnostic canvas using the production painters. The screenshot set is representative, not every possible frame.
- No human playtest, hardware controller test, independent OS/browser certification, real mobile measurement or subjective audio review occurred. See KNOWN_ISSUES.md and TRACKER.md.
