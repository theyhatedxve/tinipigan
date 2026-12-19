use crate::{
    records::{Folder, ItemType, Note, VaultEntry, VaultRecord},
    storage::Storage,
};

#[test]
fn packaged_storage_refuses_wrong_password() {
    crate::storage_check::verify().unwrap();
}

#[test]
fn authenticated_backup_round_trip_preserves_notes_folders_and_vault() {
    let directory = tempfile::tempdir().unwrap();
    let backup = directory.path().join("test.tiniwin");
    let mut source = Storage::new(directory.path().join("source"));
    let mut target = Storage::new(directory.path().join("target"));
    let master = "test-master-password";
    let password = "test-backup-password";
    source.setup(master).unwrap();
    target.setup(master).unwrap();

    let note_id = uuid::Uuid::new_v4().to_string();
    let folder_id = uuid::Uuid::new_v4().to_string();
    source
        .update(|records| {
            records.notes.push(Note {
                id: note_id.clone(),
                title: "Note".into(),
                body: "Body".into(),
            });
            records.folders.push(Folder {
                id: folder_id.clone(),
                name: "Folder".into(),
            });
            records.vault.push(VaultRecord {
                entry: VaultEntry {
                    id: uuid::Uuid::new_v4().to_string(),
                    title: "Login".into(),
                    username: "Person".into(),
                    notes: String::new(),
                },
                secret: "secret excluded from the renderer view".into(),
            });
            records.move_item(ItemType::Note, note_id.clone(), Some(folder_id.clone()))
        })
        .unwrap();

    assert!(source.export(&backup, password, "incorrect").is_err());
    assert!(!backup.exists());
    assert_eq!(source.export(&backup, password, master).unwrap(), 3);
    assert!(target.restore(&backup, "wrong-password").is_err());
    assert_eq!(target.read().unwrap().count(), 0);
    let view = target.restore(&backup, password).unwrap();
    let json = serde_json::to_string(&view).unwrap();
    assert!(!json.contains("secret excluded from the renderer view"));
    let restored = target.read().unwrap();
    assert_eq!(restored.count(), 3);
    assert_eq!(restored.memberships[0].item_id, note_id);
    assert_eq!(restored.memberships[0].folder_id, folder_id);
    assert!(target.restore(&backup, password).is_err());
    target.lock();
    assert!(target.read().is_err());
}

#[test]
fn task_dates_and_folder_memberships_are_validated() {
    use crate::records::{Records, Task};
    let mut task = Task {
        id: uuid::Uuid::new_v4().to_string(),
        title: "Task".into(),
        due_date: Some("2025-02-29".into()),
        completed: false,
        reminder_at: Some(1),
    };
    assert!(task.validate().is_err());
    task.due_date = Some("2028-02-29".into());
    assert!(task.validate().is_ok());
    let mut records = Records::default();
    assert!(records.move_item(ItemType::Task, task.id, None).is_err());
}
