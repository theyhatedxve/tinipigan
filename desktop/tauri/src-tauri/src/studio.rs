use crate::{
    crypto::AppResult,
    finance::{Finance, FinanceChange},
    records::{bounded, unique_ids, valid_date},
};
use serde::{Deserialize, Serialize};
use std::collections::HashSet;

#[derive(Clone, Default, Deserialize, Serialize)]
#[serde(default, rename_all = "camelCase")]
pub struct Studio {
    pub finance: Finance,
    pub medicines: Vec<Medication>,
    pub doses: Vec<Dose>,
    pub events: Vec<Event>,
    pub pins: HashSet<String>,
    pub activity: Vec<Activity>,
}

#[derive(Clone, Deserialize, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct Medication {
    id: String,
    name: String,
    instructions: String,
    unit: String,
    stock: u32,
    low_stock: u32,
    per_dose: u32,
    times: Vec<String>,
}

#[derive(Clone, Deserialize, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct Dose {
    medication_id: String,
    date: String,
    time: String,
    logged_at: u64,
}

#[derive(Clone, Deserialize, Serialize)]
pub struct Event {
    id: String,
    title: String,
    date: String,
    time: String,
    notes: String,
}

#[derive(Clone, Deserialize, Serialize)]
pub struct Activity {
    label: String,
    at: u64,
}

#[derive(Deserialize)]
#[serde(tag = "type", content = "value", rename_all = "camelCase")]
pub enum StudioChange {
    Finance(FinanceChange),
    Medication(Medication),
    Dose(DoseSlot),
    Restock(Restock),
    Event(Event),
    DeleteEvent(String),
    Pin(String),
}

#[derive(Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct DoseSlot {
    medication_id: String,
    date: String,
    time: String,
}

#[derive(Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct Restock {
    medication_id: String,
    quantity: u32,
}

fn now() -> u64 {
    std::time::SystemTime::now()
        .duration_since(std::time::UNIX_EPOCH)
        .unwrap_or_default()
        .as_millis() as u64
}

fn clock(value: &str) -> bool {
    let Some((hour, minute)) = value.split_once(':') else {
        return false;
    };
    hour.len() == 2
        && minute.len() == 2
        && value
            .bytes()
            .filter(|ch| *ch != b':')
            .all(|ch| ch.is_ascii_digit())
        && hour.parse::<u8>().is_ok_and(|v| v < 24)
        && minute.parse::<u8>().is_ok_and(|v| v < 60)
}

impl Studio {
    pub fn count(&self) -> usize {
        self.finance.count() + self.medicines.len() + self.doses.len() + self.events.len()
    }

    pub fn record_activity(&mut self, label: &str) {
        self.activity.insert(
            0,
            Activity {
                label: label.into(),
                at: now(),
            },
        );
        self.activity.truncate(40);
    }

    pub fn change(&mut self, change: StudioChange) -> AppResult<()> {
        let label = match change {
            StudioChange::Finance(change) => {
                self.finance.change(change)?;
                "Budget updated"
            }
            StudioChange::Medication(mut med) => {
                crate::records::upsert(&mut self.medicines, &mut med.id, |record| &record.id)?;
                med.times.sort();
                self.medicines.insert(0, med);
                "Medication saved"
            }
            StudioChange::Dose(slot) => {
                let record = self
                    .medicines
                    .iter_mut()
                    .find(|med| med.id == slot.medication_id)
                    .ok_or("Medication was not found.")?;
                if !valid_date(&slot.date) || !record.times.contains(&slot.time) {
                    return Err("Choose a dose from the medication schedule.".into());
                }
                if self.doses.iter().any(|dose| {
                    dose.medication_id == slot.medication_id
                        && dose.date == slot.date
                        && dose.time == slot.time
                }) {
                    return Err("This scheduled dose was already logged.".into());
                }
                record.stock = record
                    .stock
                    .checked_sub(record.per_dose)
                    .ok_or("Record a restock before logging this dose.")?;
                self.doses.insert(
                    0,
                    Dose {
                        medication_id: slot.medication_id,
                        date: slot.date,
                        time: slot.time,
                        logged_at: now(),
                    },
                );
                "Dose logged"
            }
            StudioChange::Restock(change) => {
                let record = self
                    .medicines
                    .iter_mut()
                    .find(|med| med.id == change.medication_id)
                    .ok_or("Medication was not found.")?;
                if change.quantity == 0 {
                    return Err("Enter a positive restock quantity.".into());
                }
                record.stock = record
                    .stock
                    .checked_add(change.quantity)
                    .ok_or("Restock quantity is too large.")?;
                "Medication restocked"
            }
            StudioChange::Event(mut event) => {
                crate::records::upsert(&mut self.events, &mut event.id, |record| &record.id)?;
                self.events.insert(0, event);
                "Calendar event saved"
            }
            StudioChange::DeleteEvent(id) => {
                let index = self
                    .events
                    .iter()
                    .position(|event| event.id == id)
                    .ok_or("Calendar event was not found.")?;
                self.events.remove(index);
                "Calendar event removed"
            }
            StudioChange::Pin(id) => {
                if !self.pins.remove(&id) {
                    self.pins.insert(id);
                }
                "Favorites updated"
            }
        };
        self.validate()?;
        self.record_activity(label);
        Ok(())
    }

    pub fn validate(&self) -> AppResult<()> {
        self.finance.validate()?;
        let medicines = unique_ids(self.medicines.iter().map(|record| record.id.as_str()))?;
        unique_ids(self.events.iter().map(|record| record.id.as_str()))?;
        if self.medicines.iter().any(|med| {
            !bounded(&med.name, 120, true)
                || !bounded(&med.unit, 40, true)
                || !bounded(&med.instructions, 500, false)
                || med.stock > 100000
                || med.low_stock > 100000
                || !(1..=1000).contains(&med.per_dose)
                || med.times.len() > 8
                || med.times.iter().any(|value| !clock(value))
                || med.times.iter().collect::<HashSet<_>>().len() != med.times.len()
        }) {
            return Err(
                "Enter valid medication details, quantities, and distinct schedule times.".into(),
            );
        }
        let mut dose_keys = HashSet::new();
        if self.doses.iter().any(|dose| {
            !medicines.contains(dose.medication_id.as_str())
                || !valid_date(&dose.date)
                || !clock(&dose.time)
                || !dose_keys.insert((&dose.medication_id, &dose.date, &dose.time))
        }) {
            return Err("Invalid or duplicate dose history.".into());
        }
        if self.events.iter().any(|event| {
            !bounded(&event.title, 300, true)
                || !valid_date(&event.date)
                || (!event.time.is_empty() && !clock(&event.time))
                || !bounded(&event.notes, 2000, false)
        }) {
            return Err("Enter a valid event title, date, and time.".into());
        }
        if self.activity.len() > 40
            || self
                .activity
                .iter()
                .any(|activity| !bounded(&activity.label, 120, true))
        {
            return Err("Invalid activity history.".into());
        }
        Ok(())
    }
}
