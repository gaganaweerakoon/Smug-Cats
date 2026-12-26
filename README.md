# Smug Cats — The Thirteen Moons

A heads-only, physics-based slingshot adventure. Launch a smug orange cat (or a boar) into a fortress of extremely annoyed gray heads. Aim for the gold marks, spare cyan wards, and tap in flight to use a unique power.

**Playable development checkpoint.** The checked-in source tree is authoritative. The root archive `Smug-Cats-Development.zip` preserves the earlier interrupted build and master landscape paintings. Do not extract it over the current tree. The archive alone predates runtime integration.

![Current demon selector](docs/duels.jpg)

## Run locally

Use Node.js 24 with npm 11. From a terminal with Git installed, run the following.

```sh
git clone https://github.com/gaganaweerakoon/Smug-Cats.git
cd Smug-Cats
npm ci
npm run build
```

Open **dist/Smug-Cats.html** in a modern desktop Chromium browser. The HTML includes the renderer, Planck, local portraits, scenery, fonts and music. No server or Google account is required to play. To serve the same build locally with Python 3, run `python -m http.server 8080 --bind 127.0.0.1 --directory dist` and open [the game](http://127.0.0.1:8080/Smug-Cats.html). File and HTTP saves use different browser storage.

## Play

- **First flight** starts at the first unfinished stage. **Chapters** permits direct access to all 208 stages during development. **Demon duels** opens 13 boss encounters and two specials. Daki and Gyutaro share a battle. **Mastery** offers 13 solo trials.
- Drag a head left and down to send it up and right. Return it to the sling to cancel. Tap during flight to aim an ability, or use the ability button to fire forward. Dots predict unimpeded gravity only.
- Use Up and Down to set angle, Right and Left to change strength, Shift for fine steps, Enter to fire, Space for an ability, number keys for available squad choices, R to restart, Escape to cancel or pause. Use Tab to move between buttons. Landscape is recommended.
- Use **Portraits** for local transparent PNG overrides. Revert any saved custom head to see the bundled version. These edits stay in the browser. The new 16 left-facing files are under [assets/sprites](assets/sprites). The original hero photo and painter are unchanged.
- Run `npm run gallery` after building for a standalone head viewer at `dist/Smug-Cats-Portraits.html`. Open `tools/editor.html` after installing dependencies for the separate level editor.

## Verify

```sh
npm test
npx playwright install chromium
```

Point CHROMIUM_PATH to an installed Chromium or Chrome executable before running the browser tests. For example, on Linux with the locked development dependencies installed, run the following in Bash.

```sh
export CHROMIUM_PATH="$(node -e "import('@sparticuz/chromium').then(m=>m.default.executablePath()).then(console.log)")"
npm run test:browser
node tests/gallery.cjs dist/Smug-Cats-Portraits.html
node tests/portraits.cjs
ARENA_PORTRAITS=1 node tests/arena.cjs
node tests/profile-browser.cjs
node tests/studio.cjs
node tests/editor.cjs
```

The Linux command uses the bundled Chromium binary, so a separate Playwright browser download is optional. On Windows PowerShell, for example, set `$env:CHROMIUM_PATH = "C:\Program Files\Google\Chrome\Application\chrome.exe"` and run `npm run test:browser`. The tests write their evidence under docs. Use a disposable checkout for regeneration.

See [HANDOFF.md](HANDOFF.md) for gaps and test scope, [AGENTS.md](AGENTS.md) for development constraints, [PRD.md](PRD.md) for the complete original directive and [API.md](API.md) for the physics interface. This public checkpoint was explicitly requested after the original private brief. No store release or hosted deployment is included.
