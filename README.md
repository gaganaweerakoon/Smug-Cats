# Smug Cats — The Thirteen Moons

The dawn bell is missing. The village has missed breakfast. Launch a squad of smug heads into thirteen regions and get the sun back.

![Smug Cats landscape title screen](docs/evidence/mobile-heroes-title.jpg)

[Play on ChatGPT Sites](https://smug-cats-thirteen-moons.bountifulchant16.chatgpt.site) · Access follows the existing Site sharing settings. Use the slot menu to export before switching sites.

Aiming dots stay visible on every pull. Tap **?** beside the camera at the top for a suggested angle and power, plus tips for your current cat. Sound starts automatically where supported and respects saved mute settings.

## Windows PC

[Windows x64 installer](https://github.com/gaganaweerakoon/Smug-Cats/raw/refs/heads/main/windows/Smug-Cats-Setup.exe) · [PC controls](windows/Readme.txt) · [Build instructions](windows/README.md)

The Rust and Tauri app starts in full screen and bundles the game for offline play. It requires Windows 10 or 11 and Microsoft Edge WebView2. The Windows build is unsigned. Press **F1** for controls or **F11** for windowed mode. Use the mouse to drag and release, or aim with WASD and press Enter. Click in flight or press Space to cast.

## Android

[Download the signed APK](https://github.com/gaganaweerakoon/Smug-Cats/raw/refs/heads/main/android/Smug-Cats.apk) · [Android setup and build](android/README.md)

The APK includes the full offline game. Export your browser save from the paw menu and import it into an empty Android slot to carry over progress.

## Play offline

Open **Smug-Cats.html** from the playable download in a modern Chromium browser. No installer, account or network connection is required. The game requires a landscape window. Turn your phone sideways or widen the window to play. A browser that displays HTML as text needs to open it as a web page.

Choose **First flight** and **To sling**. Drag the loaded head left and slightly down. Release to launch. Tap a target in flight to curve the water arc. Aim for the guards inside the towers. Drag back to the cradle to cancel. Open **Pause → Precision aim** for a numeric launch and an optional timed ability.

- **Continue** resumes at the first unfinished stage. **Moon road** shows the route and individual stage records. The Moon road now has six encounters per chapter, ending in a boss fight. Start with Tanjiro and Nezuko. Tap a hopping reserve or its portrait to switch. Clear each room. Watch for blue eyes and the health bar below injured guards. Each unused cat earns 1,500 points on victory. The bar shows the three moon thresholds.
- **Moon requirements** use your campaign total. Clear the preceding level and meet the total on the next card. Chapter starts require 0, 6, 12, 20, 26, 32, 40, 46, 52, 60, 66, 72 and 80 moons. Each subsequent card in a chapter adds one. A clear always pays at least one moon, and replaying can raise a level’s best rating. Moons are never spent. Three-moon clears are optional.
- **Heroes** shows all 13 cats in action. Choose **Replay lesson** to practice at your own pace. The lesson waits at each ring for a tap. **Challenges** leads to trials, duels and score runs. **Challenges → Classic road** keeps all 208 original levels, replays and scores. The shorter campaign tracks progress separately.
- **Options** includes help, trajectory length, separate volume controls and motion settings. The paw at the top left opens saves. The speaker and gear at the top right control sound and options. Export before moving the game, switching browsers or clearing site data. The preview and downloaded game have separate storage.
- The portrait gallery is read-only. Previously saved local portraits are retained. The game uses all 13 supplied portraits, including the corrected Inosuke with two floating swords. Each hero has a distinct sound effect. Each supplied opponent has identical decoded pixels in the lossless WebP build.

This update preserves the save format and origin of the Thirteen Moons Site. To transfer from a different origin such as Moon Road, export a slot there and import into an empty slot here. Choose **Options → Keep offline** on the hosted game for the full download. See [mobile setup](docs/MOBILE.md).

Install Node 24 and npm 11, run `npm ci` and `npm run build`, then open `dist/Smug-Cats.html`. The web build in `dist/site` preloads compressed media during the opening, then decodes it on demand. On Data Saver or 2G it skips the optional downloads. The old recovery archive is excluded from the current distribution.

[Mobile size and performance](docs/MOBILE_SIZE.md) · [Build and tests](docs/BUILD.md) · [Controls](docs/CONTROLS.md) · [Hero guide](docs/HERO_GUIDE.md) · [Game design](docs/GAME_DESIGN.md) · [Coverage](docs/LEVEL_COVERAGE.md) · [QA](docs/TEST_REPORT.md) · [Limitations](docs/KNOWN_ISSUES.md) · [Handoff](HANDOFF.md)
