//! SHINOBI Desktop native shell.
//!
//! The application itself is the web front end in `../src` (React + Vite),
//! which shares its data, rules and stores with the mobile app. The shell
//! adds only what a desktop window needs: remembering the window's size,
//! position and maximised state between launches, and opening web sources
//! in the system browser (http and https only, see capabilities); native
//! capabilities (file export, notifications, deep links) are added here as
//! features need them, each behind an explicit capability.

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_window_state::Builder::default().build())
        .plugin(tauri_plugin_opener::init())
        .run(tauri::generate_context!())
        .expect("SHINOBI Desktop failed to start");
}
