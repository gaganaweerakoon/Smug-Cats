# Asset record

- The 16 unmodified, left-facing PNGs in assets/sprites are from the sprites directory of the owner-supplied Smug Cats – Demon Heads archive. The filenames determine assignment, independent of atlas position. See sprites.sha256. The atlas itself is a preview, never a required remote dependency.
- The photographic masters are from the supplied public reference folder identified in PRD.md. The hero compositor is unchanged. Only heads, ornaments and detached weapons are used. The game does not load the original full-body reference sheets.
- The title and 12 other chapter backgrounds use original GPT Images landscape artwork. The four high-resolution concept sheets are preserved in the concepts directory of the root recovery archive. To repack them, extract **only** concepts from that ZIP and use bash tools/pack-art.sh with ImageMagick 6. Ready-to-use WebP assets are already included.
- Music consists of four original instrumental game cues made with Sound for this project and encoded locally as MP3. No commercial soundtrack or voice clips were used. Web Audio generates short effects. The private audio-generation state is excluded.
- Local fonts are Permanent Marker, Alegreya and Nunito Sans, distributed with the three license files under assets. The Planck distribution and other npm dependency notices are installed via the lockfile.
- No license to redistribute unrelated third-party references is implied. The main checkpoint is for continued development.

## Current private build

The supplied replacements and hero files are unchanged. Signature motifs are original hand-authored Canvas paths in src/signatures.js. The material, halo, field, weather and portrait caches contain only derived runtime images. The map uses local chapter paintings clipped into route destinations. Audio motifs are synthesized with Web Audio. ASSET_MANIFEST.json indexes the production files and actor renderers. tools/manifest.cjs recreates it. The original concept sheets remain in the historical GitHub checkpoint only. The delivery excludes the recovery ZIP. This build is for the creator's private use.
