# Threat Model — Tinipigan (Personal OS)

**Date:** 2026-12-02  
**Status:** Active (`P5-02`)  
**Related:** `CODING_PRINCIPLES.md` §7.10, `SYSTEM_DESIGN.md` §6, `docs/backup-format.md`

## 1. Assets Protected
1. Local SQLCipher database (`tinipigan.db`): Tasks, Notes, Calendar, Folders, Finance ledger, Medication schedules/history, Vault items, and Favorites.
2. Master password and derived key material (`SecureStore` password envelope + optional biometric DB key wrapper).
3. Record-level Vault secrets (`vault_items`: logins, secure notes, cards).
4. Manual encrypted backup archives (`BackupArchiveV1`, schema v1–v4).

## 2. Threat Matrix & Implemented Controls

| Threat | Attack / Failure Vector | Implemented Mitigation | Residual Risk / Policy |
|---|---|---|---|
| **Device theft / raw file extraction** | Extracting `tinipigan.db` from storage or Android cloud backup | SQLCipher encryption (`useSQLCipher: true`), `allowBackup: false`, `configureAndroidBackup: false`, 256-bit random DB key wrapped in `SecureStore` (`keyDerivation.ts`, `secureKeyStore.ts`) | Rooted device with live unlocked memory can inspect active session RAM; 60s auto-lock narrows exposure. |
| **Weak or bypassed unlock** | Leaving app unlocked in background or peeking in Android Recents | Mandatory master password (`>= 8` chars), optional opt-in biometrics, 60-second background lock (`lockPolicy.ts`), immediate privacy mask on `inactive`/`background` (`AuthContext.tsx`, `AuthGate.tsx`) | No backdoor password recovery; forgotten master password requires restoring a known backup or resetting local data. |
| **Biometric key invalidation** | User changes device biometrics or OS invalidates Keystore key | Biometric wrapper is independent of password envelope; password unlock remains intact (`authService.ts`) | User falls back to master password and can re-enable biometrics in Settings. |
| **Vault secret shoulder-surfing / leak** | Viewing unlocked Vault list or leaving secret open on screen | Record-level AES-256-GCM with unique 96-bit nonces and AAD (`vaultCrypto.ts`); list shows masked dots; step-up master password re-auth required to reveal; 30-second auto-hide and immediate clear on screen blur (`useVault.ts`) | User-triggered screenshot/screen recording on device remains outside JS scope. |
| **Lockscreen notification disclosure** | Sensitive medication or bill names appearing on locked phone | Default masked notifications (`maskNotifications = true`: `"Tinipigan Reminder"`), opaque `jobId` payload only, `AndroidNotificationVisibility.PRIVATE` (`channels.ts`, `scheduler.ts`) | Users can explicitly opt out of masking in Settings. |
| **Tampered or corrupted backup restore** | Modified archive header/ciphertext, oversized payload, prototype-pollution keys, or broken ledger/medicine invariants | AES-256-GCM + AAD binding over header fields, SHA-256 plaintext hash, 20 MB cap, KDF iteration cap, table allowlist (`backupFormat.ts`, `backupCrypto.ts`), atomic transaction with pre-commit `verifyFinanceIntegrity` & `verifyMedicineIntegrity` rollback (`backupRepository.ts`) | Invalid archive leaves previous live DB completely untouched. |
| **Excessive Android permissions** | Unnecessary storage or background permissions | `READ_EXTERNAL_STORAGE` and `WRITE_EXTERNAL_STORAGE` explicitly blocked in `app.json`; notifications requested only on first reminder action | Local alarms remain subject to Android Doze/battery savers (`ADR-0003`). |
