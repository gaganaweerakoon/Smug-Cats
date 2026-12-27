# Smug Cats · Mobile optimization

Continue from GitHub main. This build starts at 3436d89 and keeps its Planck code, level definitions, replay inputs, profile schema and all source assets. The current deployment target is [The Thirteen Moons](https://smug-cats-thirteen-moons.bountifulchant16.chatgpt.site). Earlier Moon Road links below identify a different origin.

Read the [mobile report](docs/MOBILE_SIZE.md) and [build guide](docs/BUILD.md). The three PNGs in assets/heroes are the full-resolution source sheets. The corrected Inosuke and both animated blades come exclusively from inosuke.png. The game now uses src/hero-art.js. Keep the legacy painter and original photos for comparison and tests. Production art is derived by tools/production-art.cjs, tools/hero-crops.cjs and tools/hero-art.cjs. Do not replace originals with the encodes. The four MP3s are unchanged. The launch, selection and impact effects now use elemental sound motifs in src/audio.js. Tests retain the historical filename tests/meows.cjs. The opening in src/loading.js uses the title assets, a three-second reading interval and low-priority media fetches with a Data Saver fallback. Test both paths when changing startup. Retest the mix and installation on real phones.

The [Android APK](android/README.md) is committed under android alongside the native wrapper and adaptive launcher artwork. Rebuild it separately after future game changes. Keep the signing key private. Android installation and gameplay remain unverified for version 1.0.

## Windows and Android 1.1.3

The 78 level cards and 13 chapter seals show cumulative Moon Road requirements. Each new stage within a chapter adds one moon. Preserve the four existing milestones and grandfathered chapter visits. The Classic scorebook remains independent.

Use [the Windows guide](windows/README.md) for Tauri and [the Android guide](android/README.md) for version code 5. Desktop controls use the Tauri window API, while browser and Android players retain their touch controls. No runtime or gameplay tests were requested for this release. Windows setup and Android installation still need device validation.

## Android 1.1.2

Version code 4 lowers the chapter requirements to 20, 40, 60 and 80 campaign moons. The HUD, map, briefing and results use the current save to show the next goal. Existing chapter visits and best ratings still count. The regression suite was skipped at the owner’s request.

## Android 1.1.1

Version code 3 decouples trajectory dots from tutorial history. Keep the user’s aim preference, Practice override and No dots challenge. The top-right question mark gives a shot hint without changing the aim. The separate assist controls are gone. No gameplay tests were run for this patch at the owner’s request.

## Android 1.1

Version code 2 adds gameplay Aim assist and Hero Help, edge-to-edge artwork, startup audio and a read-only gallery. Keep the same key and package for updates. This revision was built without running the regression suite at the owner’s request.

## Previous Phase 3 handoff


The game in [GitHub main](https://github.com/gaganaweerakoon/Smug-Cats) continues from `c8a6f14`. Commit `f4a3c49` contains the game and build scripts for [private Site version 2](https://smug-cats-moon-road.bountifulchant16.chatgpt.site). The source on Sites contains the production web files. See the [release report](docs/TEST_REPORT.md) for the build hashes, Site source commit, Chromium results and verification limits. Never unpack the old recovery ZIP over this checkout.

## Resume development

Use Node 24 and npm 11. Run `npm ci`, `npm run build` and `npm test`. Set CHROMIUM_PATH as in [Build](docs/BUILD.md) before running `npm run test:browser`, `npm run test:hunts` and the focused browser checks. Use dist/Smug-Cats.html offline or deploy only dist/site with its assets. A new origin starts with separate browser storage. Export each slot from the old origin before importing into an empty slot. Older A replays can diverge after changes to structures or squads.

The A campaign contains 13 chapters of six encounters and 234 moons. Keep H and Classic records in the version 2 profile. Prior chapter visits bypass later gate increases. The [campaign notes](docs/PHASE3.md) cover the village playtest and gate arithmetic. Keep the original photographs, left-facing sprites and masked boar head. All hero demonstrations run in separate simulations in src/showcase.js.

- src/keeps.js contains the six village layouts, all later bay and wave plans, guard size and payout, squadrons and chapter hazards. src/sim.js owns fixed-step damage and joints. src/arena.js and src/audio.js consume events. The campaign uses no fly-in monsters.
- src/play.js, src/coach.js, src/runtime.js and src/hud.js handle admission, progression, aim, flight and touch. src/menu.js and src/modes.js cover roster rehearsals, challenges, options and saves.
- When changing physics or rosters, generate fresh launch paths into a new RUNS file. Merge only verified paths into docs/hunts.json. Run node tests/grade-hunts.cjs and rebuild. Run the campaign tests again. The grader refuses incomplete or inconsistent solutions.

## Next checks

1. Play a fresh slot on a mid-range Android phone, iOS Safari and Windows. Time the first launch and record missed taps, retry counts and slow collapses through the first boss, twin fight, frost bridge and finale. Test the 568 × 320 Duels control and check both flight speeds.
2. Check signed-in Site playback, Back, rotation, screen lock, audio recovery and cache updates on physical hardware. Test the 13 calls on phone speakers using the [listening notes](docs/LISTENING.md).
3. Follow the [mobile packaging guide](docs/MOBILE.md) before creating native projects. The example identifier must be replaced. No SDKs, signing keys or native builds are included.
