use crate::{crypto::AppResult, records::Note, storage::Storage};
use std::fs;

pub fn verify() -> AppResult<()> {
    let directory =
        tempfile::tempdir().map_err(|_| "Could not create a temporary test workspace.")?;
    let path = directory.path().join("workspace");
    let mut storage = Storage::new(path.clone());
    let password = "tinipigan-storage-check";
    storage.setup(password)?;
    storage.update(|records| {
        records.notes.push(Note {
            id: uuid::Uuid::new_v4().to_string(),
            title: "Storage check".into(),
            body: "Packaged SQLCipher check".into(),
            is_pinned: false,
            created_at: None,
            updated_at: None,
        });
        Ok(())
    })?;
    storage.lock();
    let bytes =
        fs::read(path.join("workspace.db")).map_err(|_| "Could not inspect test workspace.")?;
    if bytes.starts_with(b"SQLite format 3\0") || storage.unlock("wrong-password").is_ok() {
        return Err("Storage encryption check failed.".into());
    }
    storage.unlock(password)?;
    let records = storage.read()?;
    if records.notes.len() != 1 || records.notes[0].body != "Packaged SQLCipher check" {
        return Err("Packaged storage did not restore its test record.".into());
    }
    Ok(())
}
