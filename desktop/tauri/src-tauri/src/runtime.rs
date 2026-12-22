use crate::{crypto::AppResult, records::Records, storage::Storage};
use std::{
    path::PathBuf,
    sync::Mutex,
    time::{Duration, Instant, SystemTime, UNIX_EPOCH},
};
use tauri::{AppHandle, Manager};
use tauri_plugin_clipboard_manager::ClipboardExt;
use tauri_plugin_notification::NotificationExt;
use zeroize::Zeroizing;

pub struct Runtime {
    pub storage: Storage,
    pub backup_preview: Option<(Records, Instant)>,
    copied: Option<(Zeroizing<String>, Instant)>,
    next_reminder: Option<u64>,
}

impl Runtime {
    pub fn new(path: PathBuf) -> Self {
        Self {
            storage: Storage::new(path),
            backup_preview: None,
            copied: None,
            next_reminder: None,
        }
    }

    pub fn lock(&mut self, app: &AppHandle) {
        self.storage.lock();
        self.backup_preview = None;
        self.next_reminder = None;
        self.clear_clipboard(app);
    }

    pub fn secret(&self, id: &str, password: &str) -> AppResult<String> {
        self.storage.verify(password)?;
        self.storage
            .read()?
            .vault
            .into_iter()
            .find(|record| record.entry.id == id)
            .map(|mut record| std::mem::take(&mut record.secret))
            .ok_or("This Vault entry no longer exists.".into())
    }

    pub fn copy(&mut self, app: &AppHandle, secret: Zeroizing<String>) -> AppResult<()> {
        app.clipboard()
            .write_text(secret.as_str())
            .map_err(|_| "Could not copy the Vault secret.")?;
        self.copied = Some((secret, Instant::now() + Duration::from_secs(30)));
        Ok(())
    }

    fn clear_clipboard(&mut self, app: &AppHandle) {
        if let Some((last, _)) = self.copied.take() {
            let clipboard = app.clipboard();
            if clipboard
                .read_text()
                .is_ok_and(|current| Zeroizing::new(current).as_str() == last.as_str())
            {
                let _ = clipboard.clear();
            }
        }
    }

    pub fn refresh_reminders(&mut self) {
        self.next_reminder = Some(0);
    }

    fn send_reminders(&mut self, app: &AppHandle, now: u64) -> AppResult<()> {
        let mut records = self.storage.read()?;
        let mut next = None;
        let mut delivered = false;
        for task in &records.tasks {
            let Some(time) = task.reminder_at else {
                continue;
            };
            if task.completed || records.delivered_reminders.contains(&task.id) {
                continue;
            }
            if time <= now {
                if app
                    .notification()
                    .builder()
                    .title("Tinipigan")
                    .body("A task reminder is due.")
                    .show()
                    .is_ok()
                {
                    records.delivered_reminders.insert(task.id.clone());
                    delivered = true;
                } else {
                    let retry = now.saturating_add(60000);
                    next = Some(next.map_or(retry, |previous: u64| previous.min(retry)));
                }
            } else {
                next = Some(next.map_or(time, |previous: u64| previous.min(time)));
            }
        }
        if delivered {
            self.storage.write(&records)?;
        }
        self.next_reminder = next;
        Ok(())
    }

    fn tick(&mut self, app: &AppHandle) {
        if self
            .backup_preview
            .as_ref()
            .is_some_and(|(_, expires)| Instant::now() >= *expires)
        {
            self.backup_preview = None;
        }
        if self
            .copied
            .as_ref()
            .is_some_and(|(_, expires)| Instant::now() >= *expires)
        {
            self.clear_clipboard(app);
        }
        let now = SystemTime::now()
            .duration_since(UNIX_EPOCH)
            .unwrap_or_default()
            .as_millis() as u64;
        if self.next_reminder.is_some_and(|due| due <= now)
            && self.send_reminders(app, now).is_err()
        {
            self.next_reminder = Some(now.saturating_add(60000));
        }
    }
}

pub fn start(app: AppHandle) {
    std::thread::spawn(move || loop {
        std::thread::sleep(Duration::from_secs(1));
        let state = app.state::<Mutex<Runtime>>();
        if let Ok(mut runtime) = state.try_lock() {
            runtime.tick(&app);
        };
    });
}
