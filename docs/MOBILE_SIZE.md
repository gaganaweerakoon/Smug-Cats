# Smug Cats mobile build

The comparison starts at GitHub main `3436d892e65aec389020e9364909b3d2ac584ecb`. Both builds use Node 24.22.3, npm 11.19.1, Planck 1.4.2 and Terser 5.51.4. A second clean install and build reproduced the optimized distribution byte for byte. The target Site is [Smug Cats — The Thirteen Moons](https://smug-cats-thirteen-moons.bountifulchant16.chatgpt.site), previously a single 11,146,822-byte page. The baseline for percentages is the newer GitHub build.

## Footprint

| Measurement | Before, bytes | After, bytes | Reduction |
|---|---:|---:|---:|
| Web build, 43 → 57 files | 8,555,496 | 7,778,867 | 9.08% |
| Offline cache, 42 → 56 response bodies | 8,553,025 | 7,772,167 | 9.13% |
| Standalone Smug-Cats.html | 11,216,749 | 10,181,483 | 9.23% |
| Data Saver startup, 6 → 10 requests | 994,761 | 1,133,665 | 13.96% increase |
| 13 chapter paintings | 2,341,202 | 1,498,425 | 36.0% |
| 16 opponent sprites | 2,438,274 | 1,695,466 | 30.5% |
| Road atlas | 134,262 | 119,360 | 11.1% |
| Hero photo → 13 heroes and 2 swords | 24,118 | 858,168 | 834,050 bytes added |
| Four music tracks | 3,042,185 | 3,042,185 | 0% |
| Three WOFF2 fonts | 64,352 | 64,352 | 0% |
| HTML with game, engine and CSS | 490,821 | 476,400 | 2.94% |
| Manifest and two install icons | 17,811 | 17,811 | 0% |
| Service worker including update checksums | 2,471 | 6,700 | 4,229 bytes added |

The earlier optimized version with the previous art measured 6,956,147 bytes on the web. The final version includes new hero artwork, replacing a shared photo with separate transparent images. The three supplied sheets occupy 6,236,266 bytes in source. Only cropped derivatives ship. Their combined size is 86.2% below the size of the sheets, including savings from removing empty areas and the superseded Inosuke. This comparison does not represent the reduction of the game as a whole.

## Startup and data use

The new moonlit opening shows three heroes, a progress bar and one of ten tips. Its minimum duration is about three seconds from script startup. The clock runs while artwork loads. The bar advances up to the smaller of elapsed reading time and completed jobs, then finishes when the required art and fonts are ready and the optional preload window ends. A slow connection can extend that time if required art is missing. The game offers a retry if required art fails.

On a normal connection the game tries to fetch **all** compressed media during this interval. Four low-priority workers request the remaining 43 files once. The browser retains compressed blobs for the page lifetime. The game decodes individual portraits and paintings when needed. Music still waits for a gesture. After 2.8 seconds, once essentials are ready, the game cancels outstanding speculative requests and keeps the ordinary on-demand paths for missing assets. Partial downloads can require a later retry.

On browsers reporting Data Saver, slow 2G or 2G, the title requests 138,904 more bytes than GitHub main and 89.8% fewer bytes than the previously deployed monolithic Site. An ordinary full preload can transfer 7,754,356 bytes in 53 requests before HTTP compression. This front-loads most of the installation. It reduces later waits at the cost of higher initial data usage. The single-file edition already embeds all game assets. Neither edition shows the full opening again during regular navigation. If combatants or workshop portraits are still loading after 450 ms, the small status message includes a tip.

Sizes count file contents before HTTP compression. The portable and web editions are separate alternatives. Cache measurements sum the actual response bodies read back from Cache Storage in a Chromium loopback fixture. The worker itself, HTTP cache, browser metadata, local saves and operating system allocations are outside that measurement. The later signed Android 1.0 APK is 7,742,042 bytes. There was no baseline APK. Installed device disk usage was not measured.

A 70% reduction would leave 2,566,649 bytes for the whole web build. The soundtrack alone exceeds that budget. Four distinct 112 kb/s stereo MP3s already use perceptual compression. A second lossy encode risks audible artifacts, stereo changes or loop gaps. The four MP3s and three fonts pass byte equality checks. Synthesized effects add no sample downloads.

## Assets and dependencies

- The original 42 asset files remain alongside three new PNGs. Production uses 16 opponents, 13 chapter backdrops, a road sheet, 15 transparent hero components, four MP3s and three fonts. Legacy photos, three license files and the three new sheets stay in source. No duplicate content hashes were found in either web build.
- The extraction step identifies the opaque components of each supplied head, associates detached details by name and preserves soft transparent edges. The old boar on the Main Slayers sheet is excluded. The corrected Inosuke and both independently animated swords come from the separate PNG. Each hero component uses full-size 4:4:4 AVIF at quality 80. Peak signal-to-noise ratios measured over black and white backgrounds range from 37.39 to 45.93 dB. [View the per-image measurements](evidence/production-art.json).
- The build uses full-resolution AVIF at quality 72 with 4:4:4 chroma. RGB peak signal-to-noise ratio ranges from 34.70 to 38.10 dB against the decoded WebPs across the paintings and atlas. This is a lossy encoding. The metric measures reconstruction error and cannot establish perceptual equivalence on every screen. Each sprite is encoded as lossless WebP with exact transparent color retention. The build rejects any change to dimensions or decoded sprite RGBA bytes.
- Planck is the only runtime package. The testbed, peer renderer, Chromium, Playwright, Terser, Sharp, Lightning CSS and their transitive dependencies are absent from deployment. npm audit found no known vulnerabilities in the lockfile. The optional gallery, recovery ZIP, QA evidence, source files and authoring tools remain outside both production outputs.
- Terser keeps shared names, physics arithmetic and license notices. Lightning CSS minifies the stylesheets and inline style rules. The shell is compacted before scripts and embedded media are injected.
- Hosted startup preloads the title painting and initial cast, keeps music gesture-gated and decodes opponents by scene. In the standalone file all portraits load at startup for offline access. Chapter and music data stay in inert HTML blocks until read. Hiding the game releases unused map artwork and hosted title-screen opponent images. A new track waits for the previous decode or crossfade, avoiding simultaneous full-track decoders.
- Keep offline verifies the SHA-256 of cached media from an earlier game installation before reusing it. A stale or missing entry is downloaded. Installation failure discards the incomplete copy. The old cache remains available until successful activation.
- Save keys, schema v2, workshop storage, the fixed 60 Hz simulation, level data and recorded inputs are unchanged from main. The previous Site used the same profile keys. Existing profiles without haptics use the migration already in main. Earlier Site replays recorded against older level layouts can diverge.

## Sound design

The old vocal calls are replaced by 13 short synthesized motifs tied to abilities. Water Arc uses rising droplets, Thunder Dash a descending electric crack, Beast Spiral paired blade strikes and Mountain Breaker low stone impacts. Selection previews two notes. The first eligible heavy collision reverses the motif. Defeat, unlock and loss have separate non-vocal cues. The music, volume controls, ability cues and material responses retain their roles.

## Browser timing recorded before Android packaging

The [hosted measurements](evidence/mobile-hosted-benchmark.json) used five fresh contexts per build in Chromium 158 at 844 × 390 with touch emulation. Local request interception excluded public network latency. Median time to the menu rose from 656 ms to 3,750 ms with the requested opening, new artwork and media preload. Median time from navigation to the first arena including two automated taps rose from 4,332 to 6,836 ms. The final To sling tap to ready controls took 94 ms before and 73 ms after. Hosted menu times varied significantly on the shared host, from 0.25–1.45 seconds before and 3.27–14.62 seconds after. Three of five new runs requested all 53 files. These are browser measurements only. The additional standalone frame benchmark was not completed.

## Verification

The [build guide](BUILD.md) lists the commands. Tests ran on Linux using Chromium 158.0.8127.0 for local file tests and a tab-capable system Chromium for split audio and effects capture. Emulated touch and virtual clocks cover behavior. Shared-host timings vary. The results do not measure phone GPU memory, speakers, battery use, iOS storage policies or the authenticated production network. The managed preview relay timed out. The hosted tests used the exact production files locally.

- The Node suite passed 44 physics fixtures, ten profile fixtures, 78 graded hunt replays and 223 Classic, trial and duel records. The stress sweep covered 83,498 steps. The browser replay test reproduced the 223 records. The rendered simulation agreed with the bare simulation over 70,442 ticks and 18,083 renders using all 13 heroes.
- The [offline journey](evidence/mobile-journey.json) finished 78 encounters, 234 moons and 93 saved records including 13 trials and two additional duels. It also checked Rush, Endless, reloads and unlocks. Browser save checks covered corruption recovery and cross-slot import.
- The [landscape sweep](evidence/mobile-heroes-landscape.json) checked 1,302 controls at seven sizes. Hero demos won with all 13 heroes. All 17 tutorial prompts, the 16 opponent mappings in selection and arena views, the editor, gallery, gamepad and road previews passed. The legacy portrait tests still exercise the original drawing tools.
- Split-build navigation tolerated delayed art and a failed request without bringing back the startup screen. The PWA test interrupted installation, checked reuse of unchanged audio, replaced a stale response and verified an offline reload, input, duels and music.
- The first batch included the unchanged simulation and source tooling. The final art pass repeated production, client, rendering, gallery, touch, save, audio and offline checks. Some concurrent browser runs hit timeouts. The title test now waits for the menu to mount behind the rotation overlay. The preview test now checks visible queue bounds and touch targets in the current HUD.
- With the supplied roster, the real-time touch test reached all 78 encounters, launched and cast with every hero, retried and compared the initial state. There were zero faults. This sweep used the first wave of each encounter and preceded the loading-screen request. After adding the opening, the clean Node suite, production checks, gamepad, portrait and landscape title, preview, Data Saver navigation, split audio and offline installation tests passed. The loading check observed a single startup mount, three painted heroes and monotonic progress through 100%. Several browser timeouts cleared on isolated reruns.

The standalone SHA-256 is `afc1cfd627aef4a3479a47aff8997a6e603c30dd481c2c99b236d0090d76e139`. The Site archive for version 7 contains the 57 web files and the existing hosting configuration. The production web files match the second build byte for byte.
