# Encrypted Backup Format Specification (v1)

**Date:** 2026-12-01  
**Status:** Active (`P0-07`)  
**Related:** `SRS.md` (`BR-03`), `CODING_PRINCIPLES.md` §7

## Archive Structure (`BackupArchiveV1`)

- **Unencrypted header (no PII):** `formatVersion` (`1`), `schemaVersion`, `createdAt` (UTC epoch ms), `kdf` (`PBKDF2-HMAC-SHA256`), `iterations` (`210000`).
- **Crypto fields:** `saltHex` (16 bytes), `nonceHex` (12 bytes), `ciphertextHex` (AES-256-GCM ciphertext + auth tag), `payloadSha256` (SHA-256 of canonical JSON plaintext).
- **AAD binding:** `[formatVersion, schemaVersion, createdAt, kdf, iterations]` is bound as AES-256-GCM Additional Authenticated Data. Any edit to the header or ciphertext fails decryption.

## Restore Safety Rules

1. Never store the backup passphrase in SQLite, SecureStore, or logs.
2. Always decrypt, verify AAD + GCM tag + `payloadSha256`, and check `schemaVersion <= currentSchemaVersion` before showing a restore preview.
3. Never overwrite the live database until the user confirms the preview; apply restore atomically inside a transaction followed by `verifyDatabaseIntegrity` and `verifyFinanceIntegrity`.
4. **Schema v2 (`P2-09`):** Exports and restores all 10 Phase 1 tables plus all 13 Phase 2 Finance tables in foreign-key-safe order. Schema v1 archives remain restorable (Phase 2 tables restore empty).
5. **Schema v3 (`P3-06`):** Adds all 6 Phase 3 Medication tables (`medications`, `medication_schedules`, `dose_occurrences`, `dose_events`, `medication_stock_movements`, `refill_rules`), runs `verifyMedicineIntegrity` post-restore, and reconciles masked local reminders without exposing medication names in unencrypted headers or default lockscreen alerts.
6. **Schema v4 (`P4-04`):** Adds `vault_items` (protected inside the outer AES-256-GCM backup archive and re-encrypted with fresh random nonces under the destination device's Vault key on restore) and `favorites` (followed by post-restore orphan cleanup).
