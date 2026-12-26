# Edit a portrait

1. Open **Portrait workshop** in the game's settings. Select Heroes or Demons, then choose the character. The code below the selector is the suggested PNG filename.
2. Choose **Save PNG** to download a transparent 768 × 768 image of the current portrait. Make a copy before drawing. Keep the face centered and preserve the empty background around the head.
3. Edit the copy in a transparent PNG editor. Keep the original expression visible and draw accessories on separate layers if your editor supports them. Leave room for ears, hair and floating decorations. Export a single transparent PNG. Each dimension may be up to 2,048 pixels. Keep the file under 6 MiB.
4. Choose **Choose PNG** and select your edited image. The gold guide represents the physical projectile circle. Use Scale until the face fits the guide. Check that ears and accessories fit the square. **Cancel** leaves the previous image unchanged.
5. Choose **Use portrait**. The current device saves a normalized 768 × 768 copy. **Revert** removes your local replacement for this character. A bundled replacement appears again if one exists. Otherwise you see the original.

Tab moves between controls and Escape closes the workshop. On small screens, landscape orientation gives more room. Portraits are cosmetic. The same collision shape, skill, timing and campaign record apply. A custom PNG is a single flat illustration. It rotates with its physical body. Details painted inside it, including accessories, are stationary relative to the portrait.

## Storage

The workshop works locally. It uses IndexedDB named smug-cats.portraits, store heads, shared across the game's local profiles on the same browser origin. No source image is uploaded. Changing location, clearing website data or using a different browser may hide the replacements. Export portraits separately if you want to transfer them. A progress JSON file excludes portrait data. When the database cannot open, the workshop warns that changes are temporary. If a database write fails, the prior image stays in place.

## Source overrides

For an installation-level change, use the matching filename in assets/overrides and rebuild the game. See HEADS.md for the index list. Hero files run from hero0.png through hero12.png and demon files run from boss0.png through boss15.png. Use a square transparent PNG and the same placement as the downloaded starter. The build supplies these as data URLs in globalThis.replacements before src/studio.js loads. Local selections take precedence. Reverting an embedded replacement permanently requires removing its PNG from the source folder and rebuilding.

The studio wraps the existing drawHead painter after heads.js. It exports openStudio(), a portraitsReady promise and a portraitschange event for refreshing cached views. Canvas snapshots require origin-clean photos, which the self-contained build provides through embedded data URLs.

## Regression check

Run CHROMIUM_PATH=/path/to/chromium node tests/studio.cjs from the source root after npm ci. The test uses a temporary offline browser context, exercises all 29 selector entries, checks transparent PNG export and bad file rejection, installs a replacement, reloads and reverts it. It also opens landscape and portrait sizes and closes with Escape. This standalone fixture provides its own embedded photo sources and an isolated dialog. It does not exercise the game's settings route.
