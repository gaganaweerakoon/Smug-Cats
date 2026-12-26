> **Current demon art.** The supplied 16 left-facing files in assets/sprites supersede the gray painter described below. The slot table remains authoritative. The original painter and JPEG tests document the earlier layers only. See src/demons.js and tests/sprites.cjs for production behavior.

# Head artwork and checks

The two JPEG files under `assets/` are unchanged copies of the two photographs in the supplied folder. Their SHA-256 digests are pinned by `tests/portraits.cjs`.

| Kind | File | Drive source ID | Pixels | Portrait origin in image pixels | Units per source pixel |
| --- | --- | --- | --- | --- | --- |
| Hero | hero.jpg | 1ZSl8rpuQEOWtvjsdyawKeOBhgufKijkO | 635 × 635 | 295, 292 | 0.337 |
| Demon | demon.jpg | 13SmVb_kH74QW7Egap8TWR1CKCcNRHL3x | 384 × 384 | 199, 186 | 0.526 |

These photos already have clipped edges and the orange photo has soft focus. Both are retained. Silhouettes, including selected whiskers, are manually traced canvas clipping paths. Very fine hair beyond these masks is omitted. The transparent PNG masters in this folder are inspection copies at original resolution. The game uses the exact same clipping routine against the local JPEGs.

`src/heads.js` contains the editable rear accessories, silhouettes, photo layer, bangs, markings and independent animated ornaments. The head is centered at local (0,0) with nominal radius 100. A rim helps separate the photograph from dark scenery. Rear layers, face and fixed accessories share an 800 × 800 cache per design. Dynamic layers render in canvas coordinates with (t) supplied in seconds. Hair, earrings and the two boar blades can extend outside the nominal circle. The boar is a hand-drawn mask based on the supplied Inosuke reference. Its swords orbit in opposite directions.

## Visual references

The supplied archive's doodle portraits informed the simple strokes. The two ensemble sheets and the individual references informed hairstyles, symbols, markings and colours. The combined RuiKamanue sheet was used for both heads individually. No whole ensemble frame is drawn. The eyes beneath Kokushibo's additional markings remain those of the gray photograph. Nakime's hair parts to leave both eyes visible. Nezuko wears the bamboo below the mouth. All costume geometry was authored in JavaScript. No replacement face generation or facial reconstruction was used.

| Index | Hero | Demon |
| --- | --- | --- |
| 0 | Tanjiro | Kamanue |
| 1 | Nezuko | Rui |
| 2 | Zenitsu | Mukago |
| 3 | Inosuke | Wakuraba |
| 4 | Giyu | Rokuro |
| 5 | Shinobu | Enmu |
| 6 | Rengoku | Daki |
| 7 | Tengen | Gyokko |
| 8 | Mitsuri | Hantengu |
| 9 | Muichiro | Akaza |
| 10 | Gyomei | Doma |
| 11 | Sanemi | Kokushibo |
| 12 | Obanai | Muzan |
| 13 | | Gyutaro |
| 14 | | Kaigaku |
| 15 | | Nakime |

## Reproduce the inspection

Run `node tests/portraits.cjs` in the source folder after installing locked dependencies. On Linux this uses the included development dependency for Chromium. Set `CHROMIUM_PATH` for a different local Chromium executable.

- Compares the original JPEG digests against the supplied sources.
- Compares every fully opaque master pixel to the decoded source in the same browser.
- Checks RGB differences within two oriented eye regions for each of the 28 photographic portraits against the uncostumed base. Tests use a tolerance of 6 channel values and sample at 0.38, 1 and 1.5 seconds. These samples do not cover the entire animation.
- Exports both transparent masters and two contact sheets at portrait and small sprite scale. The sheets and individual source images were inspected for head-only silhouettes and legibility. The illustrated boar uses visual inspection in lieu of a photographic comparison.

All automated checks above passed in headless Chromium. Reviews of the game simulation, collision geometry and player interaction are separate.
