use crate::{
    crypto::AppResult,
    records::{bounded, unique_ids, valid_date},
};
use serde::{Deserialize, Serialize};
use std::collections::HashSet;
use uuid::Uuid;

#[derive(Clone, Default, Deserialize, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct Finance {
    wallets: Vec<Wallet>,
    ledger: Vec<Entry>,
    envelopes: Vec<Envelope>,
    goals: Vec<Goal>,
    bills: Vec<Bill>,
}

#[derive(Clone, Deserialize, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct Wallet {
    id: String,
    name: String,
    kind: String,
    opening_cents: i64,
}

#[derive(Clone, Copy, Deserialize, Serialize)]
#[serde(rename_all = "lowercase")]
enum EntryKind {
    Income,
    Expense,
    Transfer,
}

#[derive(Clone, Deserialize, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct Entry {
    id: String,
    title: String,
    date: String,
    wallet_id: String,
    target_id: Option<String>,
    kind: EntryKind,
    cents: i64,
    category: String,
}

#[derive(Clone, Deserialize, Serialize)]
pub struct Envelope {
    id: String,
    name: String,
    cents: i64,
}

#[derive(Clone, Deserialize, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct Goal {
    id: String,
    name: String,
    target_cents: i64,
    saved_cents: i64,
}

#[derive(Clone, Deserialize, Serialize)]
pub struct Bill {
    id: String,
    name: String,
    cents: i64,
    date: String,
}

#[derive(Deserialize)]
#[serde(tag = "type", content = "value", rename_all = "camelCase")]
pub enum FinanceChange {
    Wallet(Wallet),
    Entry(Entry),
    Envelope(Envelope),
    Goal(Goal),
    Bill(Bill),
}

const LIMIT: i64 = 10_000_000_000;
fn positive(value: i64) -> bool {
    (1..=LIMIT).contains(&value)
}
fn name(value: &str) -> bool {
    bounded(value, 120, true)
}

fn save<T>(records: &mut Vec<T>, value: T, id: &str, get_id: impl Fn(&T) -> &str) -> AppResult<()> {
    if let Some(index) = records.iter().position(|item| get_id(item) == id) {
        records[index] = value;
    } else {
        records.push(value);
    }
    Ok(())
}

fn resolve_id(id: &mut String, exists: bool) -> AppResult<()> {
    if id.is_empty() {
        *id = Uuid::new_v4().to_string();
    } else if !exists {
        return Err("This finance record no longer exists.".into());
    }
    Ok(())
}

impl Finance {
    pub fn count(&self) -> usize {
        self.wallets.len()
            + self.ledger.len()
            + self.envelopes.len()
            + self.goals.len()
            + self.bills.len()
    }

    pub fn change(&mut self, change: FinanceChange) -> AppResult<()> {
        match change {
            FinanceChange::Wallet(mut value) => {
                let exists = self.wallets.iter().any(|item| item.id == value.id);
                resolve_id(&mut value.id, exists)?;
                let id = value.id.clone();
                save(&mut self.wallets, value, &id, |item| &item.id)?;
            }
            FinanceChange::Entry(mut value) => {
                let exists = self.ledger.iter().any(|item| item.id == value.id);
                resolve_id(&mut value.id, exists)?;
                let id = value.id.clone();
                save(&mut self.ledger, value, &id, |item| &item.id)?;
            }
            FinanceChange::Envelope(mut value) => {
                let exists = self.envelopes.iter().any(|item| item.id == value.id);
                resolve_id(&mut value.id, exists)?;
                let id = value.id.clone();
                save(&mut self.envelopes, value, &id, |item| &item.id)?;
            }
            FinanceChange::Goal(mut value) => {
                let exists = self.goals.iter().any(|item| item.id == value.id);
                resolve_id(&mut value.id, exists)?;
                let id = value.id.clone();
                save(&mut self.goals, value, &id, |item| &item.id)?;
            }
            FinanceChange::Bill(mut value) => {
                let exists = self.bills.iter().any(|item| item.id == value.id);
                resolve_id(&mut value.id, exists)?;
                let id = value.id.clone();
                save(&mut self.bills, value, &id, |item| &item.id)?;
            }
        }
        self.validate()
    }

    pub fn validate(&self) -> AppResult<()> {
        let wallets = unique_ids(self.wallets.iter().map(|item| item.id.as_str()))?;
        let categories = self
            .envelopes
            .iter()
            .map(|item| item.name.trim().to_lowercase())
            .collect::<HashSet<_>>();
        unique_ids(self.ledger.iter().map(|item| item.id.as_str()))?;
        unique_ids(self.envelopes.iter().map(|item| item.id.as_str()))?;
        unique_ids(self.goals.iter().map(|item| item.id.as_str()))?;
        unique_ids(self.bills.iter().map(|item| item.id.as_str()))?;
        if self.wallets.iter().any(|item| {
            !name(&item.name)
                || !bounded(&item.kind, 80, false)
                || !(-LIMIT..=LIMIT).contains(&item.opening_cents)
        }) {
            return Err("Enter a wallet name and a valid opening balance.".into());
        }
        if self.ledger.iter().any(|item| {
            !name(&item.title)
                || !positive(item.cents)
                || !valid_date(&item.date)
                || !bounded(&item.category, 120, false)
                || !wallets.contains(item.wallet_id.as_str())
                || match item.kind {
                    EntryKind::Transfer => item
                        .target_id
                        .as_ref()
                        .is_none_or(|id| id == &item.wallet_id || !wallets.contains(id.as_str())),
                    _ => item.target_id.is_some(),
                }
        }) {
            return Err(
                "Enter a valid transaction. Transfers require two different wallets.".into(),
            );
        }
        if categories.len() != self.envelopes.len()
            || self
                .envelopes
                .iter()
                .any(|item| !name(&item.name) || !positive(item.cents))
        {
            return Err("Enter a unique envelope name and valid allocation.".into());
        }
        if self.goals.iter().any(|item| {
            !name(&item.name)
                || !positive(item.target_cents)
                || !(0..=LIMIT).contains(&item.saved_cents)
        }) || self
            .bills
            .iter()
            .any(|item| !name(&item.name) || !positive(item.cents) || !valid_date(&item.date))
        {
            return Err("Enter a valid goal or bill amount and date.".into());
        }
        Ok(())
    }
}
