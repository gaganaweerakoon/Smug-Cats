#!/usr/bin/env bash
# Run npm run build first. Signing material belongs outside this checkout.
set -euo pipefail
cd "$(dirname "$0")/.."
tools=${ANDROID_BUILD_TOOLS:-"${ANDROID_HOME:-}/build-tools/35.0.0"}
platform=${ANDROID_JAR:-"${ANDROID_HOME:-}/platforms/android-35/android.jar"}
: "${SMUG_KEYSTORE:?Supply the path to your private PKCS12 keystore}"
: "${SMUG_PASSWORD_FILE:?Supply the path to its password file}"
mkdir -p dist
work=$(mktemp -d "$PWD/dist/android.XXXXXXXX")
mkdir -p "$work/assets" "$work/classes"
cp -R dist/site/assets "$work/assets/"
node android/package.cjs "$work/assets/index.html"
"$tools/aapt2" compile --dir android/res -o "$work/resources.zip"
"$tools/aapt2" link -I "$platform" --manifest android/AndroidManifest.xml \
  -A "$work/assets" -o "$work/game.apk" "$work/resources.zip"
if [[ -n "${ECJ_JAR:-}" ]]; then
  java -jar "$ECJ_JAR" -1.8 -proc:none -encoding UTF-8 -classpath "$platform" -d "$work/classes" android/src/GameActivity.java
else
  javac --release 8 -encoding UTF-8 -classpath "$platform" -d "$work/classes" android/src/GameActivity.java
fi
"$tools/d8" --min-api 26 --lib "$platform" --output "$work" "$work"/classes/com/gaganaweerakoon/smugcats/*.class
(cd "$work" && zip -q game.apk classes.dex)
"$tools/zipalign" -f 4 "$work/game.apk" "$work/aligned.apk"
"$tools/apksigner" sign --ks "$SMUG_KEYSTORE" --ks-key-alias "${SMUG_ALIAS:-smugcats}" \
  --ks-pass "file:$SMUG_PASSWORD_FILE" --v4-signing-enabled false \
  --out android/Smug-Cats.apk "$work/aligned.apk"
