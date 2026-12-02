# Phase 2–4 Device Verification Checklist — Tinipigan

**Date:** 2026-12-02  
**Scope:** Finance (`P2-01`–`P2-09`), Medicine (`P3-01`–`P3-06`), Vault & Favorites (`P4-01`–`P4-05`)

## Static Checks
- [ ] `npm run typecheck` passes with 0 errors.
- [ ] `npx expo-doctor` passes 20/20 checks.

## Offline Device Smoke Matrix (Airplane Mode)
1. **Migrations (`v1` -> `v4`):** Unlock an existing Phase 1 database and confirm seamless upgrade to schema version 4 with no data loss.
2. **Finance & Envelopes:**
   - [ ] Create two wallets in `PHP`, post income, transfer between wallets (net asset total unchanged), and reverse a transaction (original remains visible + reversal balances ledger).
   - [ ] Allocate to envelopes via Budget Divider (exact centavo conservation).
   - [ ] Post an expense exceeding an envelope: confirm **Cancel** posts nothing, **Confirm overspend** posts once and labels the envelope `Overspent`.
   - [ ] Close month and roll over: old month becomes read-only; positive remainder and negative deficits carry forward once into next month.
   - [ ] Create a recurring expense due today: stays `pending` until **Approve** (posts once) or **Skip** (zero balance change).
3. **Medicine:**
   - [ ] Add medication + schedule, restock units, set refill threshold, and mark today's dose **Taken** (stock decreases once; repeated tap does not double-decrement).
   - [ ] Verify **Skip** and **Snooze** leave stock unchanged.
   - [ ] Verify degraded notification banner appears when notifications are denied/off.
4. **Vault & Favorites:**
   - [ ] Generate a CSPRNG password, place in form, and save an encrypted Vault record.
   - [ ] Confirm list shows masked dots; tapping **Reveal** requires master password re-auth and auto-hides after 30 seconds or screen blur.
   - [ ] Favorite a Vault item, confirm Dashboard `★` lists it with `Secret masked`, delete the item, and confirm orphan cleanup removes the broken favorite.
5. **Backup v4 Export & Restore:**
   - [ ] Export encrypted backup, verify preview counts include Finance, Medicine, Vault, and Favorites, restore on a clean session, and verify SQLite + Finance + Medicine integrity checks pass and Vault items decrypt cleanly.
