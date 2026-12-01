# Software Requirements Specification (SRS) — Tinipigan (Personal OS)

**Version:** 1.0 (Phase 0 Sign-Off Baseline)  
**Date:** 2026-11-30  
**Status:** Approved baseline for Phase 0 and Phase 1 execution  
**Normative References:** `TECHNICAL_PLAN.md`, `SYSTEM_DESIGN.md`, `SCREEN_FLOWS.md`, `design_guidelines.md`, `API.md`, `CODING_PRINCIPLES.md`

---

## 1. Product Scope & Core Constraints

- **Target:** Single-user, Android-first, offline-first personal organizer built with React Native, Expo Development Builds, and TypeScript (`strict`).
- **Offline Guarantee (`NFR-OFFLINE-01`):** Every daily workflow operates with zero network access. Local encrypted SQLite (SQLCipher) is the authoritative source of truth. No backend is required in v1.
- **Visual Direction (`NFR-A11Y-01`):** Original purple-themed mobile-first interface (inspired by reference video and Tarsi hierarchy, no copied assets/branding), targeting WCAG 2.2 AA, TalkBack, 48x48 dp touch targets, scalable text, and reduced-motion support.

---

## 2. Signed-Off Business Rules & Defaults (P0-01)

| ID | Topic | Approved Rule |
|---|---|---|
| `BR-01` | Password loss & recovery | No insecure bypass or reset backdoor. Recovery is only possible via a verified encrypted backup and its export passphrase. |
| `BR-02` | Lock & preview masking | Password setup is mandatory; biometric unlock is optional and user-enabled. Auto-lock triggers after 60 seconds in the background. App switcher recents and sensitive notification text are masked by default. |
| `BR-03` | Backup packaging | One versioned, authenticated encrypted archive containing a verified manifest, database snapshot, and encrypted attachments. Manual export with backup history and restore preview before atomic restore. |
| `BR-04` | Soft-delete retention | Soft-deleted records (`deleted_at` set) are retained for 30 days before eligible manual or automatic purge. |
| `BR-05` | Note editor (Phase 1) | Plain text / Markdown MVP with autosave and search. Rich WYSIWYG editing is deferred. |
| `BR-06` | Folder architecture | `tinipigan/src/` aligns to `CODING_PRINCIPLES.md`: `core/`, `modules/`, `shared/design/`, `shared/ui/`, and `composition-root/`. |
| `BR-07` | Envelope deficits (Phase 2) | Positive unused envelope balances roll over once per period. Negative deficits carry forward as signed negative balances until explicitly funded; deficits are never silently erased. |
| `BR-08` | Available-to-budget (Phase 2) | Computed as the sum of user-selected eligible account balances minus current reserved envelope allocations. Allocations are distinct from expenses. |
| `BR-09` | Accounting corrections (Phase 2) | Posted financial history is immutable. Corrections are recorded via explicit reversal/adjustment entries rather than overwriting posted rows. |
| `BR-10` | Currency handling (Phase 2) | One ISO 4217 currency code per account and envelope (`PHP` as initial display default if selected at onboarding). Unsupported cross-currency moves are rejected. |
| `BR-11` | Exact-alarm policy (Phase 3) | Request Android exact-alarm permission only when eligible; otherwise fall back to best-effort reminders with a clear user warning. |
| `BR-12` | Medication units & missed doses (Phase 3) | User selects unit and dose-to-stock conversion (no automated clinical dosage logic). Stock decreases only on confirmed `Taken` events (or explicit manual stock adjustment). Doses past the grace period are marked `Missed` without auto-consuming stock. |

---

## 3. Functional Requirements by Phase

### Phase 0 — Foundation & Security Proof
- `FR-FOUND-01`: Expo Development Build + EAS configuration running on a physical Android handset.
- `FR-FOUND-02`: Verified SQLCipher + Android Keystore + password/biometric unlock envelope (no plaintext DB fallback).
- `FR-FOUND-03`: Versioned forward-only SQLite migrations with `PRAGMA foreign_keys = ON` and atomic transactions.
- `FR-FOUND-04`: Local reminder spike documenting Android permission, reboot, and force-stop behavior.
- `FR-FOUND-05`: Authenticated encrypted backup/restore proof of concept (round trip, wrong passphrase, tamper rejection).

### Phase 1 — Private Core Productivity MVP
- `FR-AUTH-01`: First-run onboarding, password setup/unlock, optional biometric opt-in, and 60-second background lock.
- `FR-PROD-01`: Offline Dashboard shell with read-only module summaries and accessible navigation.
- `FR-PROD-02`: Tasks with checklists, status transitions, due dates, and optional reminders.
- `FR-PROD-03`: Notes (Markdown/plain text) with autosave and local search.
- `FR-PROD-04`: Calendar events with local reminders.
- `FR-PROD-05`: Folders and optional cross-module links (`record_links`) without unintended delete cascades.
- `FR-PROD-06`: Settings (theme, accessibility, security, permissions) and minimal encrypted backup/restore UI.

### Phase 2 — Finance & Envelope Budgeter
- `FR-FIN-01`: Financial accounts, income, expense, transfer, and categories using integer minor units (`ledger_entries` + `financial_transactions`).
- `FR-FIN-02`: Envelope budgeting, monthly rollover, and Budget Divider.
- `FR-FIN-03`: Overspending allowed only after explicit warning and user confirmation (never a silent post, never a hard block).
- `FR-FIN-04`: Recurring expenses create `pending` occurrences requiring explicit approval or skip before affecting balances.
- `FR-FIN-05`: Savings goals and derived spending reports.

### Phase 3 — Medication System
- `FR-MED-01`: Medication entries, recurring schedules, and local reminders.
- `FR-MED-02`: Distinct `Taken`, `Skipped`, `Snoozed`, and `Missed` actions with auditable history and stock/refill tracking.

### Phase 4 — Vault, Favorites & Polish
- `FR-VAULT-01`: Authenticated encrypted credential storage with step-up re-authentication and safe clipboard policy.
- `FR-VAULT-02`: Local CSPRNG password generator with optional save-to-Vault.
- `FR-FAV-01`: Cross-module favorites with masked Vault previews when locked.

---

## 4. Non-Functional Requirements

- `NFR-SEC-01`: Zero plaintext secrets in logs, Zustand, navigation params, `EXPO_PUBLIC_*` env vars, or unencrypted manifests.
- `NFR-DATA-01`: All multi-row business mutations commit atomically inside a single SQLite transaction with idempotency keys where applicable.
- `NFR-TEST-01`: Every phase exit requires automated unit/integration checks plus test evidence on a physical Android device.
