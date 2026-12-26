# Smug Cats for Android

[Download Smug-Cats.apk](https://github.com/gaganaweerakoon/Smug-Cats/raw/refs/heads/main/android/Smug-Cats.apk) · [Launcher icon](res/drawable-nodpi/ic_launcher.png)

Version 1.0 uses package `com.gaganaweerakoon.smugcats` and version code 1. The APK targets Android 15 and declares Android 8.0 as the minimum. Use an up-to-date Android System WebView with AVIF and Web Audio support. This is a directly distributed, signed APK. No device installation or Android gameplay tests have been performed.

The Android app bundles the game and its media. No internet or broad storage permission is requested. It uses landscape orientation, immersive mode and the system file picker for save files and Workshop portraits. Android Back routes to the game during play and backgrounds the app at Home. The vibration permission supports optional haptics.

## Saves

The app stores progress locally. To move progress from the browser, use the paw menu to export each slot as JSON, then import into an empty slot in the Android app. Portrait overrides transfer separately as PNGs. Export your saves before uninstalling. For in-place updates, keep the application ID, local WebView origin and signing key unchanged, and increase the version code.

## Rebuild

Use Node 24, npm 11, JDK 21, Android SDK Platform 35, SDK Build Tools 35.0.0 and zip on Linux. Point ANDROID_HOME to your SDK. Alternatively set ANDROID_BUILD_TOOLS and ANDROID_JAR to the build tools directory and platform jar. Set ECJ_JAR to use Eclipse ECJ instead of javac. The first APK used ECJ 3.41.0.

~~~sh
npm ci
npm run build
# Only needed when regenerating the checked-in launcher images
node tools/android-icon.cjs
export SMUG_KEYSTORE=/private/path/smugcats.p12
export SMUG_PASSWORD_FILE=/private/path/keystore-password.txt
bash android/build.sh
~~~

Keep the private PKCS12 file and its password outside the repository. The signing alias defaults to `smugcats`. The signed output is `android/Smug-Cats.apk`. Temporary build files stay under the ignored dist directory.
