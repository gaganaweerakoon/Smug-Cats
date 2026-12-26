# Smug Cats · The Thirteen Moons
## Armor campaign verification

This report covers the mobile build based on GitHub main at `aee734c0641f4e94dc8db98ca3a5f9144cadec6a`. The offline file is 11,121,645 bytes. Its SHA-256 is `6152a2c03d940b1806a43303d08618a1a639e94aabc5ea90278dade87501bd4a`. The split build is published to the [private Site](https://smug-cats-thirteen-moons-armor.bountifulchant16.chatgpt.site). Site publication succeeded. The shared browser failed to open, so hosted behavior was tested with the exact split files served by a local Playwright request handler. Published-session sign-in, caching and network latency remain unverified.

### Baseline and fixes

- GitHub reported only main and an exact match to the supplied checkpoint, ten commits after 84e2bcaf. A fresh single-branch clone retained history. No recovery archive was unpacked. The Drive folder returned no entries. The checked-in originals and all 16 left-facing sprite checksums were verified.
- Linux, Node 24.22.3, npm 11.19.1, Planck 1.4.2. Baseline npm ci and build passed. Baseline npm test stopped at tests/armor.cjs line 60. The A01-01 replay left the simulation ready for another launch. Running tests/hunts.cjs independently confirmed it. The baseline miss/default-shot check passed.
- An early prototype allowed a single ricochet to clear the first encounter. A third occupied room and revised launch budget now reward two accurate attacks. During later QA a guard rolled 8.43 pixels on an expansion gap. The upper bays were moved five pixels off the seam and the affected paths replayed or solved again. A11-01 differed by two ticks between Node and Chromium. A different dive angle reproduced the win and tick count in both without relaxing comparisons.

### Gameplay and stability

| Test | Observed result |
|---|---|
| Live input | An agent played A01-01 in a real-time Chromium 158 session, dragging with the mouse and tapping during flight. The first water arc defeated two guards. A high second cast missed. A third, lower arc earned 2,700 and two moons with one reserve. This was separate from the record runner. |
| Structure checks | 103 phase starts survived a near-vertical miss without losing a target or piece. The largest measured displacement was 5.11 world pixels. |
| Ordinary launches | Eight full-power angles per fresh phase, 824 trials in all. No single trial cleared a phase or killed a fresh tier 2–4 guard. Remaining posts and beams averaged 96.5% by piece count, with a minimum of 52%. These are surviving pieces, not a measure of intact floor area. |
| Local failure | Fixture tests cut both posts under one roof, left the next bay standing, and removed a deck under upper posts. A controlled three-barrel fixture ignited two close barrels and left a distant barrel untouched. |
| Damage | Direct hit counts, ultimate combinations, repeated debris caps, the blue eye, helmet loss, matched material counters and kill-only rewards passed. The same throw can upgrade a hit to the strongest contact. |
| Scoring | All 78 reference paths won with 307 launches using all 13 heroes across the set. The shortest used two launches and the longest used 16. A separate Node replay reached the exact one- and two-moon scores for every level. Most lower routes deliberately spent extra heads on misses. Frozen Bell used a separate three-launch middle route. The routes establish reachability, not optimality. |
| Progress | The new offline journey advanced from an empty profile through all 78 wins and 234 moons, 13 trials, both duels, 13 rush wins and 18 endless wins. It used DOM controls, precision shots and a virtual frame clock. It checked reloads, unlocks, records, badges and the ending. |
| Compatibility | 223 Classic, trial and special paths matched in Node and Chromium. All 16 supplied PNGs rendered with positive transforms and original proportions. The separate legacy render-equivalence pass compared 70,442 ticks with 18,083 paints. |
| Controls and saves | All 13 tutorials and 17 practice taps passed. Client tests covered aim cancellation, pinch, pause, keyboard, a loss, replays, import/export, recovery and isolation of authoring mode. Nine profile fixtures passed. 100 client restarts measured 80.5 ms median and 145.6 ms p95 including the two-frame observation window. |
| Mobile | The packaged file passed an 844 × 390, DPR 2 Chromium 158 sweep. Each of 78 first waves received a queue switch, touch drag, release, cast and retry. The restored state matched its starting state. All 13 heroes were cast. All three audio buses had signal on each stage. |
| Frame pacing | 4,551 animation intervals measured from release to about tick 48. Median 16.7 ms, p95 33.4 ms, maximum 550 ms, 91 above 50 ms. Other tasks shared the Linux host. These are short samples and include visible stalls. |
| Load size | The split title requested 1,078,583 bytes across six files before input, with no enemy PNGs or MP3s. The standalone copy embeds every chapter and cue. A failed portrait request recovered on retry. Full hosted assets occupy about 8.2 MiB. |
| Audio | Both builds produced nonzero Web Audio results for four original tracks and 50 cues, with mouse and emulated touch. Independent gain, mute and resume checks passed. Chromium 156 switched tabs with real blur/focus events on the split files. The offline headless shell needed synthetic focus after audio suspension. No physical listener or speaker check was performed. |

### Evidence and limits

See [fortress trials](evidence/fortress.json), [launch records](hunts.json), [lower scores](evidence/moon-scores.json), [new journey](evidence/hunt-journey.json), [touch measurements](evidence/road-touch.json), [client](evidence/client.json), [offline audio](evidence/audio-offline.json) and [split audio](evidence/audio-site.json). For a lower score, insert the listed heroes as vertical 89° throws at the zero-based move index using the listed power, or use the full alternate move list. The Chapter 1 captures came from the offline client on a controlled clock, using the real level and effect renderers. Older evidence outside these named results may describe prior versions.

The automated journey uses precise known inputs. The touch sweep samples opening flights, not entire fights. Each stage was exercised, but there was no full independent human playthrough, physical Windows or Android session, iOS test, extended thermal or battery test, accessibility study, controller hardware test or blinded difficulty study. The mobile frame spikes and small targets warrant a mid-range phone pass. Save data is local to each browser and origin. Older armor replays may diverge after layout changes. Saved totals and unlocks are retained. Export a backup before changing sites.
