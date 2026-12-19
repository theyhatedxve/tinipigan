use crate::{
    crypto::AppResult,
    records::{upsert, Folder, ItemType, Note, Task, VaultEntry, VaultRecord, WorkspaceView},
    runtime::Runtime,
};
use std::sync::Mutex;
use tauri::{AppHandle, Manager, State};
use tauri_plugin_dialog::DialogExt;
use zeroize::Zeroizing;

type StateHandle<'a> = State<'a, Mutex<Runtime>>;

fn with_runtime<T>(
    state: &StateHandle<'_>,
    action: impl FnOnce(&mut Runtime) -> AppResult<T>,
) -> AppResult<T> {
    let mut runtime = state
        .lock()
        .map_err(|_| "Tinipigan could not access the workspace.")?;
    action(&mut runtime)
}

#[tauri::command]
pub fn workspace_status(state: StateHandle<'_>) -> AppResult<&'static str> {
    with_runtime(&state, |runtime| Ok(runtime.storage.status()))
}

#[tauri::command]
pub async fn open_workspace(
    state: StateHandle<'_>,
    password: String,
    setup: bool,
) -> AppResult<WorkspaceView> {
    let password = Zeroizing::new(password);
    with_runtime(&state, |runtime| {
        let view = if setup {
            runtime.storage.setup(&password)?
        } else {
            runtime.storage.unlock(&password)?
        };
        runtime.refresh_reminders();
        Ok(view)
    })
}

#[tauri::command]
pub fn lock_workspace(app: AppHandle, state: StateHandle<'_>) -> AppResult<()> {
    with_runtime(&state, |runtime| {
        runtime.lock(&app);
        Ok(())
    })
}

#[tauri::command]
pub async fn save_note(state: StateHandle<'_>, mut note: Note) -> AppResult<WorkspaceView> {
    note.validate()?;
    with_runtime(&state, |runtime| {
        runtime.storage.update(|records| {
            upsert(&mut records.notes, &mut note.id, |record| &record.id)?;
            records.notes.insert(0, note);
            Ok(())
        })
    })
}

#[tauri::command]
pub async fn save_task(state: StateHandle<'_>, mut task: Task) -> AppResult<WorkspaceView> {
    task.validate()?;
    with_runtime(&state, |runtime| {
        let view = runtime.storage.update(|records| {
            let previous = records.tasks.iter().find(|record| record.id == task.id);
            if previous.is_some_and(|previous| previous.reminder_at != task.reminder_at) {
                records.delivered_reminders.remove(&task.id);
            }
            upsert(&mut records.tasks, &mut task.id, |record| &record.id)?;
            records.tasks.insert(0, task);
            Ok(())
        })?;
        runtime.refresh_reminders();
        Ok(view)
    })
}

#[tauri::command]
pub async fn save_folder(state: StateHandle<'_>, mut folder: Folder) -> AppResult<WorkspaceView> {
    folder.validate()?;
    with_runtime(&state, |runtime| {
        runtime.storage.update(|records| {
            upsert(&mut records.folders, &mut folder.id, |record| &record.id)?;
            records.folders.insert(0, folder);
            Ok(())
        })
    })
}

#[tauri::command]
pub async fn move_item(
    state: StateHandle<'_>,
    item_type: ItemType,
    item_id: String,
    folder_id: Option<String>,
) -> AppResult<WorkspaceView> {
    with_runtime(&state, |runtime| {
        runtime
            .storage
            .update(|records| records.move_item(item_type, item_id, folder_id))
    })
}

#[tauri::command]
pub async fn save_vault(
    state: StateHandle<'_>,
    mut entry: VaultEntry,
    secret: Option<String>,
) -> AppResult<WorkspaceView> {
    with_runtime(&state, |runtime| {
        runtime.storage.update(|records| {
            let secret = secret
                .or_else(|| {
                    records
                        .vault
                        .iter()
                        .find(|record| record.entry.id == entry.id)
                        .map(|record| record.secret.clone())
                })
                .ok_or("Enter a Vault secret.")?;
            upsert(&mut records.vault, &mut entry.id, |record| &record.entry.id)?;
            let record = VaultRecord { entry, secret };
            record.validate()?;
            records.vault.insert(0, record);
            Ok(())
        })
    })
}

#[tauri::command]
pub async fn reveal_secret(
    state: StateHandle<'_>,
    id: String,
    password: String,
) -> AppResult<String> {
    let password = Zeroizing::new(password);
    with_runtime(&state, |runtime| runtime.secret(&id, &password))
}

#[tauri::command]
pub async fn copy_secret(
    app: AppHandle,
    state: StateHandle<'_>,
    id: String,
    password: String,
) -> AppResult<()> {
    let password = Zeroizing::new(password);
    with_runtime(&state, |runtime| {
        let secret = Zeroizing::new(runtime.secret(&id, &password)?);
        runtime.copy(&app, secret)
    })
}

#[tauri::command]
pub async fn export_backup(
    app: AppHandle,
    password: String,
    master_password: String,
) -> AppResult<Option<usize>> {
    let password = Zeroizing::new(password);
    let master = Zeroizing::new(master_password);
    let path = app
        .dialog()
        .file()
        .set_title("Save encrypted Tinipigan backup")
        .add_filter("Tinipigan Windows backup", &["tiniwin"])
        .set_file_name("Tinipigan-backup.tiniwin")
        .blocking_save_file();
    let Some(path) = path else {
        return Ok(None);
    };
    let path = path
        .into_path()
        .map_err(|_| "Choose a local backup file.")?;
    with_runtime(&app.state::<Mutex<Runtime>>(), |runtime| {
        runtime.storage.export(&path, &password, &master).map(Some)
    })
}

#[tauri::command]
pub async fn restore_backup(app: AppHandle, password: String) -> AppResult<Option<WorkspaceView>> {
    let password = Zeroizing::new(password);
    let path = app
        .dialog()
        .file()
        .set_title("Open encrypted Tinipigan backup")
        .add_filter("Tinipigan Windows backup", &["tiniwin"])
        .blocking_pick_file();
    let Some(path) = path else {
        return Ok(None);
    };
    let path = path
        .into_path()
        .map_err(|_| "Choose a local backup file.")?;
    with_runtime(&app.state::<Mutex<Runtime>>(), |runtime| {
        let view = runtime.storage.restore(&path, &password)?;
        runtime.refresh_reminders();
        Ok(Some(view))
    })
}
