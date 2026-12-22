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
                is_pinned: false,
                created_at: None,
                updated_at: None,
            });
            records.folders.push(Folder {
                id: folder_id.clone(),
                name: "Folder".into(),
                color: None,
            });
            records.vault.push(VaultRecord {
                entry: VaultEntry {
                    id: uuid::Uuid::new_v4().to_string(),
                    title: "Login".into(),
                    username: "Person".into(),
                    notes: String::new(),
                    website: String::new(),
                    tag: String::new(),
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
        description: String::new(),
        priority: None,
        in_progress: false,
    };
    assert!(task.validate().is_err());
    task.due_date = Some("2028-02-29".into());
    assert!(task.validate().is_ok());
    let mut records = Records::default();
    assert!(records.move_item(ItemType::Task, task.id, None).is_err());
}

#[test]
fn desktop_studios_persist_in_encrypted_backup_and_reject_invalid_updates() {
    use crate::studio::StudioChange;
    use serde_json::{json, Value};
    let directory = tempfile::tempdir().unwrap();
    let file = directory.path().join("studio.tiniwin");
    let mut source = Storage::new(directory.path().join("studio"));
    let mut target = Storage::new(directory.path().join("restored-studio"));
    let password = "workspace-test-password";
    source.setup(password).unwrap();
    target.setup(password).unwrap();
    let apply = |value: Value| {
        source.update(|records| {
            records
                .studio
                .change(serde_json::from_value::<StudioChange>(value).unwrap())
        })
    };
    apply(json!({"type":"finance","value":{"type":"wallet","value":{
        "id":"","name":"Cash","kind":"On hand","openingCents":10000
    }}}))
    .unwrap();
    let data = serde_json::to_value(source.read().unwrap().view()).unwrap();
    let wallet = data["studio"]["finance"]["wallets"][0]["id"]
        .as_str()
        .unwrap();
    let invalid_transfer = json!({"type":"finance","value":{"type":"entry","value":{
        "id":"","title":"Transfer","date":"2026-12-19","walletId":wallet,"targetId":wallet,"kind":"transfer","cents":1000,"category":""
    }}});
    assert!(apply(invalid_transfer).is_err());
    assert_eq!(source.read().unwrap().count(), 1);
    apply(json!({"type":"finance","value":{"type":"entry","value":{
        "id":"","title":"Groceries","date":"2026-12-19","walletId":wallet,"targetId":null,"kind":"expense","cents":1500,"category":"Food"
    }}})).unwrap();
    apply(json!({"type":"medication","value":{
        "id":"","name":"Test inventory","instructions":"","unit":"units","stock":5,"lowStock":2,"perDose":1,"times":["09:00"]
    }})).unwrap();
    let data = serde_json::to_value(source.read().unwrap().view()).unwrap();
    let medication = data["studio"]["medicines"][0]["id"].as_str().unwrap();
    let dose = json!({"type":"dose","value":{"medicationId":medication,"date":"2026-12-19","time":"09:00"}});
    apply(dose.clone()).unwrap();
    assert!(apply(dose).is_err());
    apply(json!({"type":"event","value":{"id":"","title":"Test appointment","date":"2026-12-20","time":"10:00","notes":""}})).unwrap();
    assert_eq!(source.export(&file, password, password).unwrap(), 5);
    let restored = serde_json::to_value(target.restore(&file, password).unwrap()).unwrap();
    assert_eq!(restored["studio"]["finance"]["ledger"][0]["cents"], 1500);
    assert_eq!(restored["studio"]["medicines"][0]["stock"], 4);
    assert_eq!(restored["studio"]["doses"].as_array().unwrap().len(), 1);
    assert_eq!(restored["studio"]["events"][0]["title"], "Test appointment");
}

#[test]
fn first_desktop_backup_restores_with_empty_studios() {
    let directory = tempfile::tempdir().unwrap();
    let file = directory.path().join("original.tiniwin");
    let password = "test-backup-password";
    let original = serde_json::json!({
        "notes": [{"id": uuid::Uuid::new_v4().to_string(), "title": "Original note", "body": "Keep this"}],
        "tasks": [], "folders": [], "memberships": [], "vault": [], "delivered_reminders": []
    });
    let encrypted = crate::crypto::seal(
        password,
        b"TINIPIGAN-WINDOWS-BACKUP-1",
        original.to_string().as_bytes(),
    )
    .unwrap();
    std::fs::write(&file, encrypted).unwrap();
    let mut storage = Storage::new(directory.path().join("restored"));
    storage.setup(password).unwrap();
    storage.restore(&file, password).unwrap();
    let records = storage.read().unwrap();
    assert_eq!(records.notes[0].body, "Keep this");
    assert_eq!(records.studio.count(), 0);
}
