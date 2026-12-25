//! SHINOBI Desktop native shell.
//!
//! The application itself is the web front end in `../src` (React + Vite),
//! which shares its data, rules and stores with the mobile app. The shell
//! adds only what a desktop window needs: remembering the window's size,
//! position and maximised state between launches, opening web sources in
//! the system browser (http and https only, see capabilities), and updating
//! itself through Tauri's signed updater; native capabilities are added here
//! as features need them, each behind an explicit capability.
//!
//! Updates (docs/UPDATE_SYSTEM.md): the updater only installs packages whose
//! minisign signature matches the public key built into the app
//! (`plugins.updater.pubkey`, injected into release builds by
//! `scripts/updater-release.ts config`). Signature checking cannot be turned
//! off from the front end. A build without that release configuration has no
//! update endpoints, so it never downloads anything.

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    use tauri::Manager;
    tauri::Builder::default()
        .plugin(tauri_plugin_single_instance::init(|app, _, _| {
            if let Some(window) = app.get_webview_window("main") {
                let _ = window.show();
                let _ = window.unminimize();
                let _ = window.set_focus();
            }
        }))
        .plugin(tauri_plugin_deep_link::init())
        .plugin(tauri_plugin_window_state::Builder::default().build())
        .plugin(tauri_plugin_opener::init())
        // Relaunch after an update has been installed (macOS/Linux; on Windows the installer reopens the app).
        .plugin(tauri_plugin_process::init())
        .plugin(tauri_plugin_notification::init())
        .setup(|app| {
            #[cfg(desktop)]
            app.handle().plugin(tauri_plugin_updater::Builder::new().build())?;
            Ok(())
        })
        .run(tauri::generate_context!())
        .expect("SHINOBI Desktop failed to start");
}
