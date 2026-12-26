# Landscape and installation

Open the hosted build on a secure origin in a modern browser with AVIF, WebP and Web Audio support. Serve .avif as image/avif and .webp as image/webp. Use the browser's install command if offered. On iOS use Share → Add to Home Screen. The manifest requests standalone landscape. The rotation overlay and paused simulation remain necessary because a browser can ignore an orientation lock. Options → Full screen requests browser fullscreen from a gesture and attempts a landscape lock where available.

## Taking a copy offline

Choose **Options → Keep offline** while connected. Wait for confirmation before disconnecting. Installation and persistent offline caching are separate. The loading screen can preload media into the current page. This does not guarantee an offline reload. The worker is installed only on request. During an update it checks the SHA-256 digest of each previously cached media file before reusing it. Missing and changed files download again. Keep enough space for both versions until activation. It caches the static allowlist with three concurrent fetches, removes incomplete versions and waits for old tabs to close before taking over. The version depends on the payload bytes and worker implementation. A failed new install leaves the older active worker intact. To pick up a new build, return online and reopen after closing older tabs. If the browser clears site data, download again. Browser policies or the host can prevent registration.

A fresh visit shows a roughly three-second opening with a progress bar and gameplay tip. The game tries to warm all compressed media during that time. On connections identified as Data Saver or 2G it only fetches title assets and loads the rest as needed. A slow arena load shows a tip without repeating the opening. If you previously saved a custom portrait in the workshop, it continues to take precedence over the new artwork until you choose to revert it.

The single HTML file embeds the assets and has no worker dependency. File URLs, the old Site, this Site, installed apps and WebViews may have separate storage. **Export each slot on the old origin first.** On the new origin, choose an empty slot and import its JSON. A confirmed import replaces the selected slot. Portrait workshop images are device-local and separate from save files.

## Android app

[Download the APK and read the build notes](../android/README.md). This edition uses a native Android WebView and the packaged game files. It does not require Capacitor. The browser and the APK store their saves separately.

## Earlier Capacitor integration plan

1. Build from the repository root with Node 24, npm 11, `npm ci` and `npm run build`. Keep the entire `dist/site` folder together. The web build has no network dependency for packaged assets.
2. In a packaging branch or disposable checkout, copy `mobile/capacitor.config.example.json` to `capacitor.config.json` at the repository root. Replace the placeholder identifier with the owner's registered application ID before generating platforms. Choose a compatible, pinned Capacitor release for core, CLI and both platforms. Keep native SDKs out of the web build.
3. Add Android and iOS with the Capacitor CLI. Run `npx cap sync` after every web build. Set landscape or sensor landscape in the Android activity, and both landscape orientations for iPhone and iPad in Xcode. Verify safe areas against actual cutouts and system bars. Retain the CSS rotation fallback.
4. When adding the App plugin, route Back to `backInGame()` while away from Home. At Home allow normal platform exit. Use one Back route per event. Avoid calling the native hook and WebView history simultaneously. For a native build hide the optional web download control and skip browser history guards when the native bridge handles them. On suspension call `suspendGame()`. Keep the manual Resume action. Check interruption recovery and replay the first user gesture after audio focus changes.
5. Preserve the profile keys and WebView origin between versions. Test export, cold start, site-data eviction, restore and upgrades in the release build. Add native haptics behind the existing opt-in only where browser vibration is unavailable. Treat cancellation, device lock, focus loss and rotation as separate tests.

The earlier Capacitor plan does not supply a native SDK or iOS provisioning profile. Installation prompts, physical haptics, device memory pressure, phone speakers, iOS Safari, Android WebView, Windows and storefront readiness remain unverified.
