# Smug Cats · Mobile armor handoff

Moon Road uses a small texture for its map and six fortress previews per chapter. Chapter entry checks in src/play.js use cumulative campaign moons and preserve previous first-stage visits and clears. Heroes demonstrations in src/showcase.js run a separate simulation. Only interactive lessons wait for player input. Menu artwork loads asynchronously on the hosted build. Recheck navigation, slot erasure, restart cancellation, audio, and gate boundaries with the commands in docs/BUILD.md.

The landscape title update follows 45e3922. It keeps the same save keys and 16:9 arena. The title adapts to wider phones, with the save paw at top left, sound and settings at top right, and five destinations below. Portrait blocks the stage and pauses active play until the player returns to landscape and taps Resume. Run `node tests/title.cjs` with CHROMIUM_PATH set to check the menu and rotation. The base gameplay measurements in docs/TEST_REPORT.md predate the title update.

The active campaign is the A scorebook, 13 chapters of six encounters. H and Classic scores remain in the version 2 profile. The GitHub starting point was aee734c0641f4e94dc8db98ca3a5f9144cadec6a. Keep the original photographs, left-facing sprites and masked boar head. Never unpack the recovery ZIP into this checkout.

Build with Node 24 and npm 11 using `npm ci` and `npm run build`. Use dist/Smug-Cats.html offline or deploy only dist/site with its assets. The [new private Site](https://smug-cats-thirteen-moons-armor.bountifulchant16.chatgpt.site) uses the latter. Export a slot from the previous origin and import into an empty slot here. Scores, Classic and H records, unlocks and coaching survive. An old A replay can diverge if its squad or structure changed.

[Build and test commands](docs/BUILD.md) · [Observed results](docs/TEST_REPORT.md) · [Coverage](docs/LEVEL_COVERAGE.md)

- src/keeps.js contains the six village layouts, all later bay and wave plans, guard size and payout, squadrons and chapter hazards. src/sim.js owns fixed-step damage and joints. src/arena.js and src/audio.js consume events. The campaign uses no fly-in monsters.
- src/play.js, src/coach.js, src/runtime.js and src/hud.js handle admission, progression, aim, flight and touch. src/menu.js and src/modes.js cover roster rehearsals, challenges, options and saves.
- When changing physics or rosters, generate fresh launch paths into a new RUNS file. Merge only verified paths into docs/hunts.json. Run node tests/grade-hunts.cjs and rebuild. Run the campaign tests again. The grader refuses incomplete or inconsistent solutions.
- Next playtest on a Windows laptop and mid-range Android phone using landscape, normal and half speed. Start with an empty slot and no route sheet. Record time to first launch, missed taps, perceived material differences, retries, audio recovery after phone lock and sustained frame pacing. Include the first boss, twin fight, frost bridge and final wave. Check the measured long frames on real hardware.

If GitHub needs a manual fast-forward, clone the supplied bundle into a new directory with `git clone -b main Smug-Cats-Redesign.bundle Smug-Cats`. Change origin to https://github.com/gaganaweerakoon/Smug-Cats.git, fetch main and check `git merge-base --is-ancestor origin/main main`. Push with `git push origin main:main` only if that check succeeds and the tests pass. If GitHub advanced independently, integrate and retest first. Never force-push.
