# Internal Beta Sign-Off Checklist — Tinipigan

**Date:** 2026-12-02  
**Status:** Ready for Local Emulator & Physical Device Beta (Publishing `P5-04` deferred)

## 1. Automated Static Checks
- [ ] `npm run typecheck` — 0 TypeScript errors (`strict: true`).
- [ ] `npx expo-doctor` — 20/20 checks passing.

## 2. Core Offline Journeys (Airplane Mode)
- [ ] **Auth & Lock:** Password setup, unlock, optional biometric opt-in, 60s background auto-lock, and Android Recents privacy mask.
- [ ] **Productivity:** Create/edit/search Notes (autosave), Tasks + checklists + reminders, Calendar events + reminders, Folders + cross-module links.
- [ ] **Finance & Envelopes:** Wallets, categories, income, expense, net-zero transfer, immutable reversal, Budget Divider, overspend explicit confirmation (`Cancel` vs `Confirm overspend`), monthly close + rollover + deficit carry-forward, recurring bills pending approval/skip, spending calculator, savings goals, and reports/search.
- [ ] **Medicine:** Medications + schedules, Today's doses (**Taken** decrements stock once; **Skip** / **Snooze** leave stock unchanged), missed-dose grace policy + late correction, inventory restock + refill-low alert, and degraded-permission banner when notifications are off.
- [ ] **Vault & Favorites:** CSPRNG password generator (ephemeral until save), record-level AEAD Vault CRUD, master-password re-auth reveal + 30s auto-hide, and cross-module Favorites with masked Vault previews and orphan cleanup.

## 3. Backup, Restore & Diagnostics
- [ ] Export encrypted schema v4 backup and restore onto a clean session.
- [ ] Verify a tampered JSON archive or wrong passphrase fails preview without altering live data.
- [ ] Run **Settings → Diagnostics & Integrity → Run Integrity Check** and confirm all 4 checks show **PASS**.
- [ ] Verify Purple Light & Dark themes, Larger Text scaling, Reduce Motion, and Android TalkBack labels.
