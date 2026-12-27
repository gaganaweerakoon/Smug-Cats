# Smug Cats for Windows x64

[Installer](Smug-Cats-Setup.exe) · [Controls and requirements](Readme.txt)

The Rust host launches a fullscreen Tauri 2 window that loads the game from embedded assets. The original JavaScript simulation, renderer and saves are shared with Android and web. The app uses the installed Microsoft Edge WebView2 runtime. It does not require the GitHub repository, a local server or a running Node process to play.

Setup installs to the current user’s Programs folder and adds a Start menu shortcut. Uninstall through Windows Settings. Export a backup from the paw menu before removing the app or moving to another PC.

## Build from Linux

Install Node.js 24, npm, Rust 1.92 or later, MinGW-w64 for x86_64 including binutils, zip, NSIS 3 and Python 3. Run from the repository root.

```sh
rustup target add x86_64-pc-windows-gnu
npm ci
bash windows/package.sh
```

The script creates the installer under windows and the portable ZIP under dist. Keep the supplied WebView2Loader.dll beside the game when extracting the ZIP. The loader comes from the locked webview2-com-sys crate. The packaging script collects dependency notices from the local Cargo registry. Both Windows builds are unsigned.
