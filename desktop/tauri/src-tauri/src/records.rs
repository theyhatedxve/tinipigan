use crate::{crypto::AppResult, studio::Studio};
use serde::{Deserialize, Serialize};
use std::collections::HashSet;
use time::{macros::format_description, Date};
use uuid::Uuid;
use zeroize::Zeroize;

#[derive(Clone, Deserialize, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct Note {
    pub id: String,
    pub title: String,
    pub body: String,
    #[serde(default)]
    pub is_pinned: bool,
    #[serde(default)]
    pub created_at: Option<u64>,
    #[serde(default)]
    pub updated_at: Option<u64>,
}

#[derive(Clone, Deserialize, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct Task {
    pub id: String,
    pub title: String,
    pub due_date: Option<String>,
    pub completed: bool,
    pub reminder_at: Option<u64>,
    #[serde(default, skip_serializing_if = "String::is_empty")]
    pub description: String,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub priority: Option<Priority>,
    #[serde(default)]
    pub in_progress: bool,
}

#[derive(Clone, Deserialize, Serialize)]
#[serde(rename_all = "lowercase")]
pub enum Priority {
    Low,
    Medium,
    High,
}

#[derive(Clone, Deserialize, Serialize)]
pub struct Folder {
    pub id: String,
    pub name: String,
    #[serde(default)]
    pub color: Option<u8>,
}

#[derive(Clone, Copy, Deserialize, Eq, Hash, PartialEq, Serialize)]
#[serde(rename_all = "lowercase")]
pub enum ItemType {
    Note,
    Task,
    Vault,
}

#[derive(Clone, Deserialize, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct Membership {
    #[serde(rename = "type")]
    pub item_type: ItemType,
    pub item_id: String,
    pub folder_id: String,
}

#[derive(Clone, Deserialize, Serialize)]
pub struct VaultEntry {
    pub id: String,
    pub title: String,
    pub username: String,
    pub notes: String,
    #[serde(default)]
    pub website: String,
    #[serde(default)]
    pub tag: String,
}

#[derive(Deserialize, Serialize)]
pub struct VaultRecord {
    pub entry: VaultEntry,
    pub secret: String,
}

impl Drop for VaultRecord {
    fn drop(&mut self) {
        self.secret.zeroize();
    }
}

#[derive(Default, Deserialize, Serialize)]
pub struct Records {
    pub notes: Vec<Note>,
    pub tasks: Vec<Task>,
    pub folders: Vec<Folder>,
    pub memberships: Vec<Membership>,
    pub vault: Vec<VaultRecord>,
    pub delivered_reminders: HashSet<String>,
    #[serde(default)]
    pub studio: Studio,
}

#[derive(Serialize)]
pub struct WorkspaceView {
    notes: Vec<Note>,
    tasks: Vec<Task>,
    folders: Vec<Folder>,
    memberships: Vec<Membership>,
    vault: Vec<VaultEntry>,
    studio: Studio,
}

pub fn bounded(value: &str, limit: usize, required: bool) -> bool {
    value.encode_utf16().count() <= limit && (!required || !value.trim().is_empty())
}

pub fn valid_date(date: &str) -> bool {
    date.len() == 10
        && matches!(Date::parse(date, format_description!("[year]-[month]-[day]")), Ok(value) if value.year() >= 1)
}

impl Note {
    pub fn validate(&self) -> AppResult<()> {
        if !bounded(&self.title, 300, true) || !bounded(&self.body, 200000, false) {
            return Err("Enter a valid note title and body.".into());
        }
        Ok(())
    }
}

impl Task {
    pub fn validate(&self) -> AppResult<()> {
        let due_valid = self.due_date.as_deref().is_none_or(valid_date);
        let reminder_valid = self
            .reminder_at
            .is_none_or(|time| (1..=253402214399999).contains(&time));
        if !bounded(&self.title, 300, true)
            || !bounded(&self.description, 2000, false)
            || !due_valid
            || !reminder_valid
        {
            return Err("Enter a valid task title, due date, and reminder.".into());
        }
        Ok(())
    }
}

impl Folder {
    pub fn validate(&self) -> AppResult<()> {
        if !bounded(&self.name, 120, true) || self.color.is_some_and(|color| color >= 24) {
            return Err("Enter a valid folder name.".into());
        }
        Ok(())
    }
}

impl VaultRecord {
    pub fn validate(&self) -> AppResult<()> {
        let entry = &self.entry;
        if !bounded(&entry.title, 120, true)
            || !bounded(&entry.username, 200, false)
            || !bounded(&entry.notes, 2000, false)
            || !bounded(&entry.website, 500, false)
            || !bounded(&entry.tag, 40, false)
            || !bounded(&self.secret, 2000, true)
        {
            return Err("Enter a valid Vault title and secret.".into());
        }
        Ok(())
    }
}

pub fn upsert<T>(
    records: &mut Vec<T>,
    id: &mut String,
    find_id: impl Fn(&T) -> &str,
) -> AppResult<()> {
    if id.is_empty() {
        *id = Uuid::new_v4().to_string();
    } else {
        let index = records
            .iter()
            .position(|record| find_id(record) == id)
            .ok_or("This record no longer exists.")?;
        records.remove(index);
    }
    Ok(())
}

pub fn unique_ids<'a>(ids: impl Iterator<Item = &'a str>) -> AppResult<HashSet<&'a str>> {
    let mut unique = HashSet::new();
    for id in ids {
        if Uuid::parse_str(id).is_err() || !unique.insert(id) {
            return Err("Backup contains an invalid or duplicate record ID.".into());
        }
    }
    Ok(unique)
}

impl Records {
    pub fn count(&self) -> usize {
        self.notes.len()
            + self.tasks.len()
            + self.folders.len()
            + self.vault.len()
            + self.studio.count()
    }

    pub fn view(&self) -> WorkspaceView {
        WorkspaceView {
            notes: self.notes.clone(),
            tasks: self.tasks.clone(),
            folders: self.folders.clone(),
            memberships: self.memberships.clone(),
            studio: self.studio.clone(),
            vault: self
                .vault
                .iter()
                .map(|record| record.entry.clone())
                .collect(),
        }
    }

    pub fn move_item(
        &mut self,
        item_type: ItemType,
        item_id: String,
        folder_id: Option<String>,
    ) -> AppResult<()> {
        let exists = match item_type {
            ItemType::Note => self.notes.iter().any(|note| note.id == item_id),
            ItemType::Task => self.tasks.iter().any(|task| task.id == item_id),
            ItemType::Vault => self.vault.iter().any(|record| record.entry.id == item_id),
        };
        if !exists
            || folder_id
                .as_ref()
                .is_some_and(|id| !self.folders.iter().any(|folder| &folder.id == id))
        {
            return Err("The item or folder no longer exists.".into());
        }
        self.memberships
            .retain(|entry| entry.item_type != item_type || entry.item_id != item_id);
        if let Some(folder_id) = folder_id {
            self.memberships.push(Membership {
                item_type,
                item_id,
                folder_id,
            });
        }
        Ok(())
    }

    pub fn validate_backup(&self) -> AppResult<()> {
        let notes = unique_ids(self.notes.iter().map(|record| record.id.as_str()))?;
        let tasks = unique_ids(self.tasks.iter().map(|record| record.id.as_str()))?;
        let folders = unique_ids(self.folders.iter().map(|record| record.id.as_str()))?;
        let vault = unique_ids(self.vault.iter().map(|record| record.entry.id.as_str()))?;
        self.studio.validate()?;
        if self.studio.pins.iter().any(|id| {
            !notes.contains(id.as_str())
                && !folders.contains(id.as_str())
                && !vault.contains(id.as_str())
        }) {
            return Err("Backup contains a favorite that no longer exists.".into());
        }
        for record in &self.notes {
            record.validate()?;
        }
        for record in &self.tasks {
            record.validate()?;
        }
        for record in &self.folders {
            record.validate()?;
        }
        for record in &self.vault {
            record.validate()?;
        }
        let mut assigned = HashSet::new();
        for member in &self.memberships {
            let ids = match member.item_type {
                ItemType::Note => &notes,
                ItemType::Task => &tasks,
                ItemType::Vault => &vault,
            };
            if !ids.contains(member.item_id.as_str())
                || !folders.contains(member.folder_id.as_str())
                || !assigned.insert((member.item_type, &member.item_id))
            {
                return Err("Backup contains an invalid folder membership.".into());
            }
        }
        if self.delivered_reminders.iter().any(|id| {
            !self
                .tasks
                .iter()
                .any(|task| &task.id == id && task.reminder_at.is_some())
        }) {
            return Err("Backup contains an invalid reminder.".into());
        }
        Ok(())
    }
}
