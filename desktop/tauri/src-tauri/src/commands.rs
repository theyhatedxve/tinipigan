use crate::{
    crypto::AppResult,
    records::{upsert, Folder, ItemType, Note, Task, VaultEntry, VaultRecord, WorkspaceView},
    runtime::Runtime,
    studio::StudioChange,
};
use std::{
    sync::Mutex,
    time::{Duration, Instant},
};
use tauri::{AppHandle, Manager, State};
use tauri_plugin_dialog::DialogExt;
use zeroize::Zeroizing;

pub(crate) type StateHandle<'a> = State<'a, Mutex<Runtime>>;

pub(crate) fn with_runtime<T>(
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

fn now_ms() -> u64 {
    std::time::SystemTime::now()
        .duration_since(std::time::UNIX_EPOCH)
        .map(|duration| duration.as_millis() as u64)
        .unwrap_or(0)
}

#[tauri::command]
pub async fn save_note(state: StateHandle<'_>, mut note: Note) -> AppResult<WorkspaceView> {
    note.validate()?;
    with_runtime(&state, |runtime| {
        runtime.storage.update(|records| {
            let now = now_ms();
            let is_new = note.id.is_empty();
            let existing_created = records
                .notes
                .iter()
                .find(|record| record.id == note.id)
                .and_then(|record| record.created_at);
            note.created_at = existing_created.or(Some(now));
            note.updated_at = Some(now);
            upsert(&mut records.notes, &mut note.id, |record| &record.id)?;
            records.notes.insert(0, note);
            records.studio.record_activity(if is_new {
                "Note created"
            } else {
                "Note updated"
            });
            Ok(())
        })
    })
}

#[tauri::command]
pub async fn delete_note(state: StateHandle<'_>, id: String) -> AppResult<WorkspaceView> {
    with_runtime(&state, |runtime| {
        runtime.storage.update(|records| {
            let index = records
                .notes
                .iter()
                .position(|record| record.id == id)
                .ok_or("This note no longer exists.")?;
            records.notes.remove(index);
            records
                .memberships
                .retain(|member| member.item_type != ItemType::Note || member.item_id != id);
            records.studio.pins.remove(&id);
            records.studio.record_activity("Note deleted");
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
        let count = runtime.storage.export(&path, &password, &master)?;
        let _ = runtime.storage.update(|records| {
            records.studio.record_activity("Encrypted backup exported");
            Ok(())
        });
        Ok(Some(count))
    })
}

#[tauri::command]
pub async fn change_studio(
    state: StateHandle<'_>,
    change: StudioChange,
) -> AppResult<WorkspaceView> {
    with_runtime(&state, |runtime| {
        runtime.storage.update(|records| {
            if let StudioChange::Pin(id) = &change {
                let exists = records.notes.iter().any(|record| &record.id == id)
                    || records.folders.iter().any(|record| &record.id == id)
                    || records.vault.iter().any(|record| &record.entry.id == id);
                if !exists {
                    return Err("This favorite no longer exists.".into());
                }
            }
            records.studio.change(change)
        })
    })
}

#[tauri::command]
pub fn copy_generated(app: AppHandle, state: StateHandle<'_>, value: String) -> AppResult<()> {
    if value.is_empty() || value.len() > 4096 {
        return Err("There is nothing to copy.".into());
    }
    with_runtime(&state, |runtime| {
        if runtime.storage.status() != "unlocked" {
            return Err("Unlock Tinipigan first.".into());
        }
        runtime.copy(&app, Zeroizing::new(value))
    })
}

#[tauri::command]
pub async fn preview_backup(app: AppHandle, password: String) -> AppResult<Option<usize>> {
    let password = Zeroizing::new(password);
    let state = app.state::<Mutex<Runtime>>();
    with_runtime(&state, |runtime| {
        runtime.backup_preview = None;
        if runtime.storage.read()?.count() != 0 {
            return Err("Restore requires an empty workspace.".into());
        }
        Ok(())
    })?;
    let path = app
        .dialog()
        .file()
        .set_title("Preview encrypted Tinipigan backup")
        .add_filter("Tinipigan Windows backup", &["tiniwin"])
        .blocking_pick_file();
    let Some(path) = path else {
        return Ok(None);
    };
    let path = path
        .into_path()
        .map_err(|_| "Choose a local backup file.")?;
    with_runtime(&state, |runtime| {
        if runtime.storage.read()?.count() != 0 {
            return Err("Restore requires an empty workspace.".into());
        }
        let records = crate::storage::Storage::read_backup(&path, &password)?;
        let count = records.count();
        runtime.backup_preview = Some((records, Instant::now() + Duration::from_secs(120)));
        Ok(Some(count))
    })
}

#[tauri::command]
pub async fn resolve_backup_preview(
    state: StateHandle<'_>,
    restore: bool,
) -> AppResult<Option<WorkspaceView>> {
    with_runtime(&state, |runtime| {
        let preview = runtime.backup_preview.take();
        if !restore {
            return Ok(None);
        }
        let (records, _) = preview
            .filter(|(_, expires)| *expires > Instant::now())
            .ok_or("Preview expired. Choose the backup again.")?;
        let view = runtime.storage.restore_records(&records)?;
        runtime.refresh_reminders();
        Ok(Some(view))
    })
}
