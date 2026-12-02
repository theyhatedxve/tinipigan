# Security, Permissions & Accessibility Audit — Tinipigan

**Date:** 2026-12-02  
**Status:** Active (`P5-02`)  
**Related:** `CODING_PRINCIPLES.md` (§7, §8), `TECHNICAL_PLAN.md` (`P5-02`), `app.json`

## 1. Android Security & Least-Privilege Audit
- **Database encryption:** `expo-sqlite` configured with `useSQLCipher: true` in `app.json`; every connection sets `PRAGMA foreign_keys = ON`.
- **Cloud auto-backup disabled:** `android.allowBackup: false` and `expo-secure-store.configureAndroidBackup: false` in `app.json`.
- **Blocked permissions:** `READ_EXTERNAL_STORAGE` and `WRITE_EXTERNAL_STORAGE` blocked in `app.json`.
- **Offline-first guarantee:** Zero backend API calls, zero analytics SDKs, zero `EXPO_PUBLIC_*` secrets.
- **Vault & Backup cryptography:**
  - Vault records use record-level AES-256-GCM with distinct random 96-bit nonces per title and payload, AAD binding, key zeroing, and step-up master password re-authentication (`src/logic/vault/vaultCrypto.ts`).
  - Password generator uses unbiased `expo-crypto` CSPRNG rejection sampling and never persists generated passwords without explicit Vault save (`src/logic/vault/passwordGenerator.ts`).
  - Encrypted backups use PBKDF2-HMAC-SHA256 + AES-256-GCM + AAD + SHA-256 payload digest + pre-commit integrity rollback (`src/logic/backup/`).

## 2. WCAG 2.2 AA Accessibility Audit
- **Touch targets:** Interactive controls (`input`, `choice`, `action`, `primary`, `dangerAction`) enforce `minHeight: 48` (≥48×48 dp) across `src/styles/*.styles.ts`.
- **Theme & contrast:** Dedicated Purple Light and Dark palettes in `src/styles/theme.ts` with semantic `success`, `warning`, and `danger` tokens; zero hardcoded colors in screen `.tsx` files.
- **Non-color-only status:** Overspent envelopes display `"Overspent · Remaining ..."`, refill alerts display `"Refill low · Stock at or below threshold"`, and degraded permissions display `"Medication reminders are degraded"`.
- **Assistive semantics:** Headers use `accessibilityRole="header"`, alerts use `accessibilityRole="alert"`, status feedback uses `accessibilityLiveRegion="polite"`, radio/checkbox groups expose `accessibilityState`, and inputs set `accessibilityLabel`.
- **User preferences:** Larger Text (`scaleFontSize`) and Reduce Motion toggles persist in `app_settings` via `PreferencesContext.tsx`.

## 3. Manual Device Checks Recommended Before Beta
- [ ] Run Android TalkBack across Unlock, Dashboard, Finance, Budget, Medicine, Vault, and Settings.
- [ ] Verify font scaling at Android 130%–150% system font size combined with in-app Larger Text.
- [ ] Verify Android Recents shows privacy mask immediately when app backgrounds.
