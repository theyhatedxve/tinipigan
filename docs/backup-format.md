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
3. Never overwrite the live database until the user confirms the preview; apply restore atomically inside a transaction followed by `verifyDatabaseIntegrity`.
