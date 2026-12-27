#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

use tauri::{webview::NewWindowResponse, WebviewWindowBuilder};

fn main() {
    tauri::Builder::default()
        .setup(|app| {
            let config = &app.config().app.windows[0];
            // Keep this window on the bundled game. Save exports use local blobs.
            WebviewWindowBuilder::from_config(app, config)?
                .on_navigation(|url| {
                    matches!(
                        (url.scheme(), url.host_str()),
                        ("http" | "https", Some("tauri.localhost")) | ("tauri", Some("localhost"))
                    ) || url.scheme() == "blob"
                })
                .on_new_window(|_, _| NewWindowResponse::Deny)
                .build()?;
            Ok(())
        })
        .run(tauri::generate_context!())
        .expect("Could not start Smug Cats");
}
