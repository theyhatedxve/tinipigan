import {
  addMinor,
  formatMinorToMoney,
  parseMoneyInputToMinor,
  subtractMinor,
} from '@mobile-logic/finance/moneyMath';
import { invoke } from '@tauri-apps/api/core';
import type { Workspace } from './workspace';

export type Wallet = { id: string; name: string; kind: string; openingCents: number };
export type EntryKind = 'income' | 'expense' | 'transfer';
export type Entry = { id: string; title: string; date: string; walletId: string; targetId: string | null; kind: EntryKind; cents: number; category: string };
export type Envelope = { id: string; name: string; cents: number };
export type Goal = { id: string; name: string; targetCents: number; savedCents: number };
export type Bill = { id: string; name: string; cents: number; date: string };
export type Finance = { wallets: Wallet[]; ledger: Entry[]; envelopes: Envelope[]; goals: Goal[]; bills: Bill[] };
export type Medication = { id: string; name: string; instructions: string; unit: string; stock: number; lowStock: number; perDose: number; times: string[] };
export type Dose = { medicationId: string; date: string; time: string; loggedAt: number };
export type CalendarEvent = { id: string; title: string; date: string; time: string; notes: string };
export type Studio = { finance: Finance; medicines: Medication[]; doses: Dose[]; events: CalendarEvent[]; pins: string[]; activity: { label: string; at: number }[] };
type FinanceChange = { type: 'wallet'; value: Wallet } | { type: 'entry'; value: Entry } | { type: 'envelope'; value: Envelope } | { type: 'goal'; value: Goal } | { type: 'bill'; value: Bill };
type StudioChange = { type: 'finance'; value: FinanceChange } | { type: 'medication'; value: Medication } |
  { type: 'dose'; value: Pick<Dose, 'medicationId' | 'date' | 'time'> } | { type: 'restock'; value: { medicationId: string; quantity: number } } |
  { type: 'event'; value: CalendarEvent } | { type: 'deleteEvent' | 'pin'; value: string };

export const changeStudio = (change: StudioChange) => invoke<Workspace>('change_studio', { change });
export const copyText = (value: string) => invoke<void>('copy_generated', { value });

export const money = (cents: number) => formatMinorToMoney(cents, 'PHP');
export const centsFrom = (value: string) => {
  const parsed = parseMoneyInputToMinor(value, true, 'PHP');
  return parsed.ok ? parsed.data : NaN;
};
export function dateKey(date = new Date()) {
  const clock = new Date(date.getTime() - date.getTimezoneOffset() * 60_000);
  return clock.toISOString().slice(0, 10);
}
export function localDate(value: string) {
  return new Date(value + 'T12:00:00');
}
export const shortDate = (value: string) => localDate(value).toLocaleDateString('en-PH', { month: 'short', day: 'numeric' });
export function balance(wallet: Wallet, entries: Entry[]) {
  return entries.reduce((amount, entry) => {
    if (entry.targetId === wallet.id) {
      const next = addMinor(amount, entry.cents);
      return next.ok ? next.data : amount;
    }
    if (entry.walletId !== wallet.id) return amount;
    const next = entry.kind === 'income' ? addMinor(amount, entry.cents) : subtractMinor(amount, entry.cents);
    return next.ok ? next.data : amount;
  }, wallet.openingCents);
}
export function scheduled(studio: Studio, date = dateKey()) {
  return studio.medicines.flatMap((med) => med.times.map((time) => ({
    med, time, date,
    dose: studio.doses.find((entry) => entry.medicationId === med.id && entry.date === date && entry.time === time),
  }))).sort((a, b) => a.time.localeCompare(b.time));
}
