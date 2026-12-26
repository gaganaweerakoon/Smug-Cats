# Working on Smug Cats

Continue the files at repository root. Read HANDOFF.md first and then PRD.md. The public repository checkpoint and supplied demon replacements supersede the earlier private-only delivery and gray face compositing instructions for this checkpoint. Keep all other creative requirements. Do not publish a release or spend money without direction.

## Boundaries

- Every actor is a floating head. No anatomy below the head. Keep the 12 orange photographic heroes and Inosuke's boar head with two independently floating swords. Do not change assets/hero.jpg or the hero branch of src/heads.js without an explicit art request.
- Use the unmodified left-facing PNGs in assets/sprites, keyed by name via src/cast.js. The simulation order differs from the atlas. Daki is slot 6, Gyutaro is 13, Kaigaku 14 and Nakime 15. Never mirror, stretch, generate or reinterpret the faces. The supplied assets are local. Studio overrides are optional and device specific.
- Maintain the 13 × 6 armor campaign and separate 13 × 16 Classic scorebook, from Lower Moon Six through Lower Moon One, Upper Moon Six through Upper Moon One and Muzan. Keep 13 distinct abilities and active, telegraphed defenses. Do not count phases, mastery trials or optional duels as campaign stages.
- Planck runs at 60 fixed steps per second. Keep renderer effects outside the physics state. Preserve legitimate solution records and test new ones in Node and Chromium. Never manufacture scores or force a pass. Document untested paths and failing checks.
- No secrets, personal data, sign-in state, private sound continuation files, protected music, downloaded commercial game assets or unrelated reference sheets. Keep dependencies locked and the game offline after building.
- The old ZIP is for recovery. Never restore it over the source tree. Do not commit node_modules or dist. Run npm ci, npm run build, npm test and the offline browser checks in README.md. Review both selection canvases and real arena rendering when changing art. Keep HANDOFF.md current.
