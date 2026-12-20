#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

mod commands;
mod crypto;
mod finance;
mod records;
mod runtime;
mod storage;
mod storage_check;
mod studio;
#[cfg(test)]
mod tests;
mod vault_tools;

use runtime::Runtime;
use std::sync::Mutex;
use tauri::{webview::PageLoadEvent, Emitter, Manager, WebviewWindowBuilder};
use tauri_plugin_notification::NotificationExt;

fn focus_main(app: &tauri::AppHandle) {
    if let Some(window) = app.get_webview_window("main") {
        let _ = window.unminimize();
        let _ = window.set_focus();
    }
}

fn main() {
    if std::env::args_os().any(|argument| argument == "--verify-storage") {
        std::process::exit(if storage_check::verify().is_ok() {
            0
        } else {
            1
        });
    }
    tauri::Builder::default()
        .plugin(tauri_plugin_single_instance::init(|app, _, _| {
            focus_main(app);
        }))
        .plugin(tauri_plugin_clipboard_manager::init())
        .plugin(tauri_plugin_dialog::init())
        .plugin(tauri_plugin_notification::init())
        .on_page_load(|webview, payload| {
            if matches!(payload.event(), PageLoadEvent::Started) {
                if let Some(state) = webview.try_state::<Mutex<Runtime>>() {
                    if let Ok(mut runtime) = state.lock() {
                        runtime.lock(webview.app_handle());
                    }
                }
            }
        })
        .setup(|app| {
            let path = app.path().app_local_data_dir()?.join("workspace-v1");
            app.manage(Mutex::new(Runtime::new(path)));
            let handle = app.handle().clone();
            app.notification().on_action(move |_| {
                focus_main(&handle);
                let _ = handle.emit_to("main", "open-tasks", ());
            })?;
            runtime::start(app.handle().clone());
            let window = app
                .config()
                .app
                .windows
                .first()
                .ok_or("Missing main window configuration.")?;
            WebviewWindowBuilder::from_config(app.handle(), window)?.build()?;
            Ok(())
        })
        .invoke_handler(tauri::generate_handler![
            commands::workspace_status,
            commands::open_workspace,
            commands::lock_workspace,
            commands::save_note,
            commands::delete_note,
            commands::save_task,
            commands::save_folder,
            commands::move_item,
            commands::save_vault,
            commands::reveal_secret,
            commands::copy_secret,
            commands::export_backup,
            commands::change_studio,
            commands::copy_generated,
            commands::preview_backup,
            commands::resolve_backup_preview,
            vault_tools::export_vault_csv,
            vault_tools::clear_workspace,
        ])
        .build(tauri::generate_context!())
        .expect("Could not initialize Tinipigan")
        .run(|app, event| {
            if matches!(event, tauri::RunEvent::Exit) {
                if let Ok(mut runtime) = app.state::<Mutex<Runtime>>().lock() {
                    runtime.lock(app);
                }
            }
        });
}
