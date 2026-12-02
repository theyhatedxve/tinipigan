# Backup & Recovery Guide — Tinipigan

**Date:** 2026-12-02  
**Applies to:** Tinipigan v1.0.0 (Schema v4, Backup Format v1)

## 1. Before You Start
- All Tinipigan data stays encrypted on your phone with SQLCipher. There is no cloud account or automatic server backup.
- Keep your **master password** and **backup passphrase** in a safe offline place. Because Tinipigan has no recovery backdoor, a lost passphrase cannot be decrypted.

## 2. How to Create an Encrypted Backup
1. Unlock Tinipigan and open **Settings → Open Backup & Restore**.
2. Enter a strong **backup passphrase** (at least 8 characters; you may use a different passphrase from your master password).
3. Tap **Export Encrypted Backup**.
4. Save or share the generated `tinipigan-backup-YYYY-MM-DD.json` file to an external USB drive, computer, or private storage you control.
5. Confirm the export appears as `succeeded` under **Backup History**.

## 3. How to Restore on a New Phone or After Reinstall
1. Install Tinipigan and set up a master password on the device.
2. Open **Settings → Open Backup & Restore**.
3. Paste the full contents of your saved `tinipigan-backup-YYYY-MM-DD.json` archive and enter its **backup passphrase**.
4. Tap **Verify & Preview**. Confirm the archive date, schema version (`v1`–`v4`), and record counts look right.
5. Tap **Restore Verified Backup** and confirm.
   - If the archive is tampered with, has the wrong passphrase, or fails any SQLite/Finance/Medicine integrity check, the restore rolls back automatically and leaves your current data untouched.
   - Restored Vault records are automatically re-encrypted under your new device's Vault key with fresh nonces.
   - Local reminders are automatically reconciled after restore.

## 4. Verifying Health After Restore
1. Open **Settings → Diagnostics & Integrity**.
2. Tap **Run Integrity Check** and confirm all four checks show **PASS**:
   - Schema migrations (`v4`)
   - SQLite & foreign keys
   - Finance ledger invariants
   - Medication invariants
3. If Android notifications were cleared after a reboot or battery-saver event, tap **Reconcile Local Reminders**.
