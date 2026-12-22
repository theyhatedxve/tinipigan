use crate::{
    crypto::{self, AppResult},
    records::{Records, WorkspaceView},
};
use rusqlite::{Connection, OpenFlags};
use std::{
    fs,
    io::{Read, Write},
    path::{Path, PathBuf},
};
use zeroize::Zeroizing;

const KEY_FORMAT: &[u8] = b"TINIPIGAN-KEY-1";
const BACKUP_V1: &[u8] = b"TINIPIGAN-WINDOWS-BACKUP-1";
const BACKUP_FORMAT: &[u8] = b"TINIPIGAN-WINDOWS-BACKUP-2";
const MAX_RECORD_BYTES: usize = 64 * 1024 * 1024;
pub const MAX_BACKUP_BYTES: usize = MAX_RECORD_BYTES + 128;

pub struct Storage {
    path: PathBuf,
    unlocked: Option<Unlocked>,
}

struct Unlocked {
    database: Connection,
    key_envelope: Vec<u8>,
}

fn read_bounded(path: &Path, max: usize) -> AppResult<Vec<u8>> {
    let file = fs::File::open(path).map_err(|_| "Tinipigan could not open this file.")?;
    let mut data = Vec::new();
    file.take(max as u64 + 1)
        .read_to_end(&mut data)
        .map_err(|_| "Tinipigan could not read this file.")?;
    if data.len() > max {
        return Err("This Tinipigan file is too large.".into());
    }
    Ok(data)
}

fn open_database(path: &Path, key: &[u8], creating: bool) -> AppResult<Connection> {
    if key.len() != 32 {
        return Err("Invalid workspace key.".into());
    }
    let mut flags = OpenFlags::SQLITE_OPEN_READ_WRITE | OpenFlags::SQLITE_OPEN_NO_MUTEX;
    if creating {
        flags |= OpenFlags::SQLITE_OPEN_CREATE;
    }
    let database = Connection::open_with_flags(path, flags)
        .map_err(|_| "Could not open the workspace database.")?;
    let cipher = database
        .query_row("PRAGMA cipher_version", [], |row| row.get::<_, String>(0))
        .map_err(|_| "SQLCipher is unavailable.")?;
    if cipher.is_empty() {
        return Err("SQLCipher is unavailable.".into());
    }
    let sql = Zeroizing::new(format!("PRAGMA key = \"x'{}'\";", hex::encode(key)));
    database
        .execute_batch(sql.as_str())
        .map_err(|_| "Could not configure encrypted storage.")?;
    Ok(database)
}

impl Storage {
    pub fn new(path: PathBuf) -> Self {
        Self {
            path,
            unlocked: None,
        }
    }

    pub fn status(&self) -> &'static str {
        if self.unlocked.is_some() {
            "unlocked"
        } else if self.path.exists() {
            "locked"
        } else {
            "setup"
        }
    }

    pub fn lock(&mut self) {
        self.unlocked = None;
    }

    pub fn setup(&mut self, password: &str) -> AppResult<WorkspaceView> {
        if self.status() != "setup" {
            return Err("Tinipigan is already set up.".into());
        }
        crypto::validate_password(password, 8)?;
        let parent = self.path.parent().ok_or("Invalid workspace location.")?;
        fs::create_dir_all(parent).map_err(|_| "Could not create the workspace location.")?;
        let staging =
            tempfile::tempdir_in(parent).map_err(|_| "Could not prepare the workspace.")?;
        let key = Zeroizing::new(crypto::random_bytes::<32>()?);
        let envelope = crypto::seal(password, KEY_FORMAT, key.as_ref())?;
        fs::File::create(staging.path().join("key.tini"))
            .and_then(|mut file| file.write_all(&envelope).and_then(|()| file.sync_all()))
            .map_err(|_| "Could not save the workspace key.")?;
        {
            let db = open_database(&staging.path().join("workspace.db"), key.as_ref(), true)?;
            db.execute_batch("CREATE TABLE workspace (id INTEGER PRIMARY KEY CHECK (id = 1), records TEXT NOT NULL);")
                .map_err(|_| "Could not initialize the workspace.")?;
            let json = serialize(&Records::default())?;
            db.execute("INSERT INTO workspace VALUES (1, ?1)", [json.as_str()])
                .map_err(|_| "Could not save the workspace.")?;
        }
        fs::rename(staging.path(), &self.path)
            .map_err(|_| "Could not activate the new workspace.")?;
        self.unlock(password)
    }

    pub fn unlock(&mut self, password: &str) -> AppResult<WorkspaceView> {
        self.lock();
        let key_envelope = read_bounded(&self.path.join("key.tini"), 256)?;
        let key = crypto::open(password, KEY_FORMAT, &key_envelope)?;
        let database = open_database(&self.path.join("workspace.db"), &key, false)?;
        let view = load(&database)?.view();
        self.unlocked = Some(Unlocked {
            database,
            key_envelope,
        });
        Ok(view)
    }

    pub fn verify(&self, password: &str) -> AppResult<()> {
        let session = self.session()?;
        crypto::open(password, KEY_FORMAT, &session.key_envelope)
            .map(|_| ())
            .map_err(|_| "Incorrect master password.".into())
    }

    fn session(&self) -> AppResult<&Unlocked> {
        self.unlocked
            .as_ref()
            .ok_or("Unlock Tinipigan first.".into())
    }

    pub fn read(&self) -> AppResult<Records> {
        load(&self.session()?.database)
    }

    pub fn update(
        &self,
        change: impl FnOnce(&mut Records) -> AppResult<()>,
    ) -> AppResult<WorkspaceView> {
        let mut records = self.read()?;
        change(&mut records)?;
        self.write(&records)?;
        Ok(records.view())
    }

    pub fn write(&self, records: &Records) -> AppResult<()> {
        let json = serialize(records)?;
        self.session()?
            .database
            .execute(
                "UPDATE workspace SET records = ?1 WHERE id = 1",
                [json.as_str()],
            )
            .map_err(|_| "Could not save workspace changes.")?;
        Ok(())
    }

    pub fn export(&self, path: &Path, password: &str, master: &str) -> AppResult<usize> {
        self.verify(master)?;
        let records = self.read()?;
        let json = serialize(&records)?;
        let bytes = crypto::seal(password, BACKUP_FORMAT, json.as_bytes())?;
        let parent = path.parent().ok_or("Invalid backup location.")?;
        let mut file =
            tempfile::NamedTempFile::new_in(parent).map_err(|_| "Could not create the backup.")?;
        file.write_all(&bytes)
            .and_then(|()| file.as_file().sync_all())
            .map_err(|_| "Could not write the backup.")?;
        file.persist_noclobber(path)
            .map_err(|_| "Could not save backup. Choose a new filename.")?;
        Ok(records.count())
    }

    #[cfg(test)]
    pub fn restore(&self, path: &Path, password: &str) -> AppResult<WorkspaceView> {
        self.restore_records(&Self::read_backup(path, password)?)
    }

    pub fn read_backup(path: &Path, password: &str) -> AppResult<Records> {
        let bytes = read_bounded(path, MAX_BACKUP_BYTES)?;
        let format = if bytes.starts_with(BACKUP_V1) {
            BACKUP_V1
        } else {
            BACKUP_FORMAT
        };
        let decoded = crypto::open(password, format, &bytes)?;
        let restored: Records =
            serde_json::from_slice(&decoded).map_err(|_| "Invalid backup data.")?;
        restored.validate_backup()?;
        Ok(restored)
    }

    pub fn restore_records(&self, restored: &Records) -> AppResult<WorkspaceView> {
        if self.read()?.count() != 0 {
            return Err("Restore requires an empty workspace.".into());
        }
        self.write(restored)?;
        Ok(restored.view())
    }
}

fn serialize(records: &Records) -> AppResult<Zeroizing<String>> {
    let json = Zeroizing::new(
        serde_json::to_string(records).map_err(|_| "Could not serialize workspace data.")?,
    );
    if json.len() > MAX_RECORD_BYTES {
        return Err("The workspace reached its storage limit.".into());
    }
    Ok(json)
}

fn load(database: &Connection) -> AppResult<Records> {
    let json = Zeroizing::new(
        database
            .query_row("SELECT records FROM workspace WHERE id = 1", [], |row| {
                row.get::<_, String>(0)
            })
            .map_err(|_| "Could not read encrypted workspace data.")?,
    );
    serde_json::from_str(&json).map_err(|_| "Could not read workspace records.".into())
}
