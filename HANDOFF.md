# Development handoff · 26 December 2026

## First next task

Implement the campaign unlock boundary in src/menu.js and src/play.js. Keep the current open selector as an explicit authoring option. Start a fresh profile at 01-01, verify the hero unlock milestones defined in src/levels.js, prevent locked chapter, duel and trial access during normal play, then verify advancement, replay and recovery from a second browser session. Cover the 01-16 to 02-01 transition, both chapter 7 heads, and 13-16 to the ending. Preserve the recorded physics solutions. Do not restart the project.

## Current implementation

The root checkout builds a self-contained playable HTML. The previous pause left build.cjs referring to missing menu and runtime scripts. This checkpoint supplies those two scripts for direct stage, duel and mastery selection, launch controls, aim, ability activation, pause, restart, options and results. The stage list is deliberately open for QA. An earlier archive is preserved in the initial GitHub commit. Never overwrite the live tree with that older archive.

- src/levels.js and src/ratings.js contain 208 stages, 13 multi-phase finales, 13 solo trials, two optional encounters and four practice builders. The first 12 finales have three phases each and Muzan has four. See docs/LEVEL_AUTHORING.md, docs/LEVEL_COVERAGE.md and docs/solutions.json.
- src/sim.js owns Planck state, materials, enemy decisions, powers, breakage, scoring and turn transitions. src/play.js owns the fixed-step client loop, profile updates and camera. src/arena.js and src/scenery.js render destruction, enemies, a ceremonial launcher, weather and 13 environments. src/audio.js uses four original instrumentals created for this project and local procedural effects. Keep the font license files.
- src/heads.js and assets/hero.jpg are unchanged. src/demons.js routes every non-hero slot to the corresponding supplied transparent PNG. It uses one positive scale on both axes, with no flip, color adjustment or redrawing. Same renderer for gameplay, selector, standalone viewer and workshop. Chapter 7 phases 2 and 3 distinguish both heads by spawn position. See docs/HEADS.md for indices. Sprite sources are recorded by checksum in docs/sprites.sha256.
- src/studio.js supports optional per-device PNG overrides. src/profile.js validates, migrates and recovers local progress. The profile module supports export/import and multiple slots, but those controls have not yet been integrated into this menu. The separate authoring tool is tools/editor.html.

## Checks actually run

Linux x86-64, Node 24.24.0, npm 11.21.3 and headless Chromium 158.0.8127.0. See README.md for commands.

| Check | Observed result |
| --- | --- |
| Physics and profiles | 44 physics fixtures and 9 profile fixtures passed |
| Content checks | 13 chapters, 208 stages, 13 bosses, 250 phase starts including side content, 223 distinct layout and input signatures |
| Solution replay | 223/223 wins in Node and offline Chromium, matching ticks, reserves and scores. Includes 208 campaign stages, 13 mastery and two specials |
| Corrected heads | All 16 PNGs matched by source bytes in selection and world canvas calls, with positive orientation and preserved aspect ratio. The automated test opens the duels and renders their actual phase configurations. It does not complete every duel by pointer |
| Packaged client | Opened file offline, mouse drag, touch ability tap and keyboard launch exercised. Reviewed first flight, chapter and duel selectors and sampled arenas. No page errors in the sprite test |
| Renderer | 250 arena states, all 13 abilities and 3,038 sampled frames from six winning replays. 5.7 ms median and 9.6 ms p95 draw measurements in the headless renderer harness. These are not device frame rates |
| Supporting tools | Gallery navigation at 1366×768, 844×390 and 390×844. Portrait workshop import and revert, editor interaction, local storage recovery and profile import passed in Chromium |

## Remaining limitations

- This checkpoint is not a final release. The PRD includes requirements still pending. No complete player journey, phone hardware, Windows native build, human playtime or multi-day balance study has been verified.
- Chapter story text, unlock ceremonies, victory ending, interactive world map, separate practice controls, daily, boss rush, endless, achievements and cosmetic menus remain incomplete or disconnected. Some state and data exist. Progression balancing and full gamepad or accessibility review remain open.
- User-supplied demon drafts use the gray photograph as a reference. They do not guarantee identical underlying photo pixels. Inspect thin alpha edges at multiple sizes on low-density screens. Existing local workshop overrides supersede bundled art until reverted.
- No pinch gestures or complete manual inspection UI. The game has keyboard aiming, pointer input and camera follow. Small screens use a scaled 1280×720 scene. Extreme aspect ratios, HUD queue sizing and paused or background behavior need more testing.
- docs/solutions.json uses real launches and ability inputs. Solvability under a controlled simulation does not prove that every solution is intuitive or that every lower medal tier is attainable. Some boss behaviors and environmental set pieces are simpler than the PRD.
- The complete original requirements are in PRD.md. The subsequent instruction to checkpoint this repository publicly supersedes the original delivery restriction for this repository only.
