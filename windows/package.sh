#!/usr/bin/env bash
# Build the current checkout with Rust's Windows GNU target and MinGW-w64.
set -euo pipefail
cd "$(dirname "$0")/.."
target=x86_64-pc-windows-gnu
output=src-tauri/target/$target/release
version=$(node -p 'require("./src-tauri/tauri.conf.json").version')
if [[ ${1:-} != --package-only ]]; then
  npm run build
  cargo build --manifest-path src-tauri/Cargo.toml --locked --target "$target" --release
fi
python3 windows/notices.py
mkdir -p dist
folder=$(mktemp -d "$PWD/dist/portable.XXXXXXXX")
cp "$output/smug-cats.exe" "$folder/Smug Cats.exe"
cp "$output/WebView2Loader.dll" windows/{Notices,Readme}.txt "$folder/"
(cd "$folder" && zip -q -9 portable.zip 'Smug Cats.exe' WebView2Loader.dll Notices.txt Readme.txt)
mv "$folder/portable.zip" "dist/Smug-Cats-$version-Windows-x64.zip"
makensis -V2 "-DVERSION=$version" src-tauri/windows.nsi
sha256sum windows/Smug-Cats-Setup.exe "dist/Smug-Cats-$version-Windows-x64.zip"
