# Build and verify

From the root of the extracted source use Node 24 and npm 11. The source installation needs registry access or a populated cache. The built HTML does not. The checked-in WebP art is sufficient. Never unpack the historical recovery archive over this tree.

~~~sh
npm ci
npm run build
npm run gallery
npm test
~~~

Open dist/Smug-Cats.html. The optional viewer is dist/Smug-Cats-Portraits.html. For local HTTP use `python3 -m http.server 3000 --bind 127.0.0.1 --directory dist` and visit http://127.0.0.1:3000/Smug-Cats.html. File, preview and localhost storage can differ.

## Verification

Run in a disposable checkout. Checks regenerate evidence. The Linux dependency supplies Chromium, or set CHROMIUM_PATH to an existing compatible binary. Linux Bash commands follow.

~~~sh
export CHROMIUM_PATH="$(node -e "import('@sparticuz/chromium').then(m=>m.default.executablePath()).then(console.log)")"
sha256sum -c docs/sprites.sha256
npm run test:browser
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

## Development

Open tools/editor.html after npm ci. Append #authoring to the game URL and reload to inspect any stage. A temporary profile keeps authoring progression separate. The workshop uses a separate device-wide store shared across slots, including in authoring. Reopen without the fragment to return to normal play. Run the full verification sequence after physics, content or balance changes. Never package node_modules, personal portraits or player saves.
