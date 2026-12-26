# Build and verify

From the root of the extracted source use Node 24 and npm 11. The source installation needs registry access or a populated cache. The built HTML does not. Install optional platform packages from the lockfile for the Sharp and Lightning CSS build tools. The checked-in art is sufficient. Both outputs target modern browsers with AVIF support. Never unpack the historical recovery archive over this tree.

~~~sh
npm ci
npm run build
npm run gallery
node tests/production.cjs
npm test
~~~

Open dist/Smug-Cats.html. The optional viewer is dist/Smug-Cats-Portraits.html. For local HTTP use `python3 -m http.server 3000 --bind 127.0.0.1 --directory dist` and visit http://127.0.0.1:3000/Smug-Cats.html. File, preview and localhost storage can differ.

## Verification

Run in a disposable checkout. Checks regenerate evidence. The Linux dependency supplies Chromium, or set CHROMIUM_PATH to an existing compatible binary. Linux Bash commands follow.

~~~sh
export CHROMIUM_PATH="$(node -e "import('@sparticuz/chromium').then(m=>m.default.executablePath()).then(console.log)")"
sha256sum -c docs/sprites.sha256
npm run test:browser
node tests/title.cjs
node tests/road-menu.cjs
node tests/showcase.cjs
node tests/meows.cjs
npm run test:hunts
node tests/gallery.cjs dist/Smug-Cats-Portraits.html
node tests/portraits.cjs
ARENA_PORTRAITS=1 node tests/arena.cjs
node tests/profile-browser.cjs
node tests/studio.cjs
node tests/editor.cjs
node tests/content.cjs > docs/content-check.json
node tests/stress.cjs > docs/physics-stress.json
node tests/tolerance.cjs
node tests/coverage.cjs
node tests/defenses.cjs
node tests/effects.cjs
node tests/equivalence.cjs
node tests/screens.cjs
node tests/action.cjs
node tests/client.cjs
node tests/journey.cjs
~~~

The last two tests optionally accept a path to a separate copy of the offline file. The journey advances the browser frame clock and uses DOM controls. The client check uses normal timing. Rebuild the optional asset inventory with `node tools/manifest.cjs` and ImageMagick 7. The documented scenario and save schemas are in API.md, PHYSICS.md, LEVEL_AUTHORING.md and SAVE_FORMAT.md.

The small menu texture is checked in. After changing chapter paintings or enemy sprites, regenerate it with `node tools/road-atlas.cjs` using CHROMIUM_PATH and rebuild.

## Development

Open tools/editor.html after npm ci and npm run build. The editor and gallery read the generated portraits from dist/site/assets/heroes. Append #authoring to the game URL and reload to inspect any stage. A temporary profile keeps authoring progression separate. The workshop uses a separate device-wide store shared across slots, including in authoring. Reopen without the fragment to return to normal play. Run the full verification sequence after physics, content or balance changes. Never package node_modules, personal portraits or player saves.

## Mobile armor builds and verification

The build also emits dist/site/index.html and relative assets. Copy the complete dist/site directory to static hosting. Only the standalone file embeds its own artwork and score. Do not put the repository, evidence, recovery archive or dependencies in the hosted directory.

Run these commands from the root after setting CHROMIUM_PATH as above. Use a separate output file for new searches so a stale high score cannot hide a changed route. The example searches only Chapter 1. Verify and merge the chosen records into docs/hunts.json before grading.

~~~sh
RUNS=dist/candidates.json node tests/hunts.cjs search 0 6 3 16
node tests/grade-hunts.cjs
npm run build
npm test
node tests/fortress.cjs > docs/evidence/fortress.json
node tests/moon-scores.cjs > docs/evidence/moon-scores.json
npm run test:hunts
node tests/village.cjs
node tests/loading.cjs dist/loading.png
node tests/site-mobile.cjs
node tests/road-touch.cjs
node tests/sound-check.cjs > docs/evidence/audio-offline.json
CHROMIUM_PATH=/usr/bin/chromium node tests/sound-check.cjs dist/site/index.html > docs/evidence/audio-site.json
~~~

Use an installed Chromium with tab support for the last command. Tests of split files intercept requests and read the local files. village.cjs writes JPEG captures under dist/village. The fortress and score sweeps complement the browser journey. See TEST_REPORT.md for limits.

## Phase 3 release checks

Use the Chromium path above for standalone file checks. The installed system Chromium in this environment blocks file URLs. Use it for the intercepted HTTPS audio test and real tab switching.

~~~sh
node tests/landscape.cjs dist/phone-captures
node tests/pwa.cjs
node tests/material-feedback.cjs dist/materials.png
CHROMIUM_PATH=/usr/bin/chromium node tests/listen.cjs dist/effects.wav > dist/effects.json
node tests/mobile-benchmark.cjs /absolute/path/to/baseline/Smug-Cats.html dist/Smug-Cats.html
~~~

The PWA test uses a temporary loopback fixture. The benchmark alternates the provided standalone files across five fresh browser contexts each. npm test now includes guard-response and keep-loads. The build minifies the HTML shell, CSS, service worker and game scripts while retaining shared names and license comments. The three font binaries are already tracked. No font packages are needed. A build fails on unexpected files in dist/site to keep old payloads out of the worker and distribution. Use a fresh build directory if that check fires.

The hero encoder extracts full-size artwork from assets/heroes. It preserves the source PNGs. If the sheets change, check the component mapping in tools/hero-crops.cjs and inspect the gallery. The old Inosuke in slayers.png is intentionally skipped. The corrected face and both blades come from inosuke.png.

The release encoder reads the original sprites by cast name, checks every decoded RGBA byte, and renders full-dimension AVIF derivatives of the chapter paintings and road sheet. It keeps the original encoding if smaller. The cache in node_modules/.cache/smug-art is keyed by source bytes, encoder settings and library versions. A clean npm ci also clears the cache. No image encoder or CSS compiler ships to players.

Run node tests/hosted-benchmark.cjs /absolute/path/to/baseline/site dist/site to measure both split builds through local request interception. Pass a baseline directory to node tests/pwa.cjs to measure the earlier cache payload. Run it without arguments to test the new build including upgrade reuse.

Keep source assets, license files, QA data and the original history. Exclude the historical recovery ZIP, node_modules and generated output from a fresh source export. The full-history bundle still carries the historical archive.
