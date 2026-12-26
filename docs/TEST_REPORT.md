# Phase 3 verification

The starting point was GitHub main at `c8a6f14`. The tested game and build scripts are at `f4a3c4950244849f1f2b9fab1f273384cfeaa447`. Subsequent evidence and documentation changes leave the game files unchanged. See [build instructions](BUILD.md) for the individual commands and [limitations](KNOWN_ISSUES.md) for outstanding checks.

## Environment and build

Linux, Node 24.22.3, npm 11.19.1 and Planck 1.4.2. The baseline passed `npm ci`, `npm test`, `npm run build`, `npm run test:browser` and `npm run test:hunts`. The release passed these checks too. The installed browser blocked local file URLs, so the standalone tests used the documented Chromium 158.0.8127.0 path. The split audio test used Chromium 156.0.8078.79 with tab support.

[Site version 2](https://smug-cats-moon-road.bountifulchant16.chatgpt.site) was published privately from Sites commit `24f1ee43bd720e6be615ec3532b4bc6d3b3f4a47`. The 43 files in its static directory matched a fresh build byte for byte. Sites reported the deployment active. The shared browser failed to open the private URL. Tests of the split build used local request interception or a loopback server. Signed-in playback, latency and caching on the deployed origin remain unverified.

| SHA-256 | File |
|---|---|
| `a819856cdd60307ae758e92e42d4d4c923cf1cea87f0158cf620e02630f2e185` | dist/Smug-Cats.html |
| `e73440e3f93165c672fb74e29a0bd6f1007c159e071b2325b4e480a3c0b18e28` | dist/site/index.html |

## Gameplay and controls

- **Chapter 1** · Hand-chosen shots in Chromium covered [all six encounters](PHASE3.md) using touch input and direct authoring access. The [captures](evidence/village/) show missed and successful attacks, local destruction and boss survival. These were individual attempts. Full clears used recorded launches.
- **Campaign** · [78 verified routes](hunts.json) used 320 launches across 103 phases. Regrading and [lower score checks](evidence/moon-scores.json) confirmed all three medal outcomes in every encounter. The [offline journey](evidence/hunt-journey.json) used a virtual frame clock and precision inputs, earned 234 moons, reached 93 scored records and passed the ending, 13 rush wins and 18 endless wins. Replays establish reachability. Difficulty for new players still needs study.
- **Structures** · [824 ordinary full-power launches](evidence/fortress.json) across 103 phases cleared zero phases in one shot. At least 52% of posts and beams survived by count. Maximum drift on misses was 5.11 world pixels. Repeated default shots won 0 of 78. Tests checked 1,993 supported members, local collapse, blast isolation, crystal interruption, the four hit tiers, repeated debris limits and counterattack warnings.
- **Classic** · All 223 Classic, trial and special records matched. All 16 supplied opponent sprites passed integrity checks. A separate render comparison covered 70,442 ticks with 18,083 paints. A stress run covered 83,498 simulation steps.
- **Heroes and saves** · Autoplay, pause, replay, save isolation, 13 simulated wins, 13 tutorials and 17 casting prompts passed. Ten profile fixtures and browser checks covered migration, prior visits, all four gate boundaries, slot isolation, import, reload, corruption and recovery. Restart, erase and cancel paths passed.
- **Layout** · [24 states at seven sizes](evidence/landscape.json) passed 1,302 enabled-control checks including bounds and center hits. Sizes were 568 × 320, 800 × 360, 844 × 390, 915 × 412, 1024 × 768, 1280 × 720 and 1920 × 1080. The smallest control dimension was 37.3 CSS pixels for Duels at 568, 42 at 800 and at least 44.8 on larger screens. Portrait rotation during a shot blocked play and paused the attempt.
- **Offline and lifecycle** · A local worker test interrupted a download, retried it, cached 42 game files and reloaded offline. Back, cancellation, settings and launch checks passed. See [mobile setup](MOBILE.md) for the install flow and remaining device work.
- **Sound** · [Standalone](evidence/audio-offline.json) and [split](evidence/audio-site.json) checks measured four tracks and 50 cues with mouse and emulated touch. Split files passed real tab switching. The headless shell used synthetic focus. The [effects review](LISTENING.md) covers 13 launch calls and 17 material profiles. The dense effects sequence peaked at 1.243 before changes and 0.565 afterward. These levels describe the effects bus alone.

## Size and performance

| Metric | c8a6f14 | Phase 3 |
|---|---:|---:|
| Standalone HTML, bytes | 11,328,444 | 11,216,749 |
| Split build, bytes | 8,646,812 | 8,555,496 |
| Split files | 39 | 43 |
| Web index, bytes | 602,419 | 490,821 |
| Six startup files, bytes | 1,106,359 | 994,761 |
| Menu available, ms | 519.4 | 461.7 |
| Animation callbacks per second | 55.30 | 53.65 |
| 95th percentile interval, ms | 33.3 | 33.3 |
| Median of worst intervals, ms | 66.7 | 100.0 |
| JS heap sample, bytes | 30,187,090 | 29,237,461 |

The startup figures use uncompressed file sizes. The baseline uses the same five art and font files plus its original index. Minification cut these bytes by 10.1%. The split package shrank by 91,316 bytes and the standalone by 111,695. The original paintings, sprites, fonts and four MP3s are unchanged. No byte-identical duplicates were found in the split build. Five font dependencies were removed. Terser runs at build time. Planck remains the only runtime dependency. The 21,451,413-byte recovery archive, optional gallery, test evidence and dependencies stay outside the published game.

[Five interleaved runs per build](evidence/mobile-benchmark.json) used fresh offline browser contexts at 844 × 390. Menu timing ends when its control appears. The three-second frame sample follows navigation into play. The table gives medians. Startup improved while frame callbacks dipped and worst intervals increased. Heap snapshots are sensitive to collection timing. A separate [100-retry check](evidence/client.json) improved from 96.7 to 77.6 ms median and 241.5 to 196.3 ms at p95. The single launch in that check took 1,634 ms versus 1,161 ms at baseline under different host loads.

The [real-time touch sweep](evidence/road-touch.json) switched heroes, dragged, launched, cast and compared reset state in all 78 opening waves at 844 × 390 and DPR 2. All heroes were used. All three audio buses registered signal. Of 4,356 frame intervals, 49 exceeded 50 ms. Median was 16.7 ms, p95 was 33.4 ms and maximum was 166.7 ms. [Concurrent testing](evidence/road-touch-concurrent.json) raised those times to 33.3, 66.7 and 366.6 ms. These short Linux samples cannot establish sustained phone performance.

## Issues found and fixed during development

The taller hero demonstration blocked Obanai's route. Adjusting the layout and retesting all 13 casts restored the demonstrations. The narrow trial view needed a smaller line height. A first offline install could report an update, so the message now checks for an active worker. A test environment lost access to the haptic feedback helper, which now lives in the shared play code. Older evidence outside the checks above may describe earlier builds.
