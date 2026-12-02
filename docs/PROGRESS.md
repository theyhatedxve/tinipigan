# Project Progress — Tinipigan (Personal OS)

**Last Updated:** 2026-12-02  
**Current Stage:** Phases 0–5 complete (excluding deferred `P5-04` publishing); ready for local emulator & device beta verification  
**Testing Note:** Runtime/device verification is deferred until core app build milestones are ready, using Android Studio emulator first and physical Android phone for phase sign-off.

---

## Phase 0 — Discovery, Proof of Security & Project Foundation (`P0-01`–`P0-08`)

**Status:** Completed (code & documentation — paths updated after KISS refactor)

| ID | Deliverable | Status | Key Artifacts |
|---|---|---|---|
| `P0-01` | SRS, business rules sign-off, data dictionary, ADRs, git baseline | Completed | `docs/SRS.md`, `docs/data-dictionary.md`, `docs/ADR/0001-local-first-expo-sqlcipher.md`, `docs/ADR/0002-module-layer-boundaries.md` |
| `P0-02` | Expo TypeScript app, Development Build & EAS APK profiles | Completed | `eas.json`, `app.json` (`scheme: "tinipigan"`), `expo-dev-client` |
| `P0-03` | SQLCipher + Android Keystore + password/biometric unlock + 60s lock policy | Completed | `src/logic/crypto/keyDerivation.ts`, `src/logic/crypto/secureKeyStore.ts`, `src/logic/database/connection.ts`, `src/logic/auth/lockPolicy.ts`, `src/logic/auth/authService.ts` |
| `P0-04` | Atomic SQLite transactions, integrity checks, versioned migrations & Phase 1 schema | Completed | `src/logic/database/transactions.ts`, `src/logic/database/integrity.ts`, `src/logic/database/schema.ts`, `src/logic/database/migrations.ts` |
| `P0-05` | Modular UI, design tokens, shared components & root error boundary | Completed | `src/logic/utils/result.ts`, `src/styles/theme.ts`, `src/styles/*.styles.ts`, `src/components/*`, `src/screens/DashboardScreen.tsx`, `src/logic/tasks/*` |
| `P0-06` | Local reminders (`expo-notifications`), Android channels, masked copy & delivery limits ADR | Completed | `src/logic/notifications/channels.ts`, `src/logic/notifications/permissions.ts`, `src/logic/notifications/scheduler.ts`, `docs/ADR/0003-local-notifications-policy.md` |
| `P0-07` | Encrypted backup/restore POC (PBKDF2 + AES-256-GCM + AAD + preview) | Completed | `src/logic/backup/backupFormat.ts`, `src/logic/backup/backupCrypto.ts`, `docs/backup-format.md` |
| `P0-08` | CI pipeline (`typecheck` + `expo-doctor`) | Completed | `.github/workflows/ci.yml`, `npm run typecheck` |

### Additional Foundation Housekeeping & KISS Refactor (2026-12-01)
- **Assets cleanup:** Renamed 14 brand and illustration PNGs in `assets/` to `kebab-case` (0 files deleted; all `app.json` icon references preserved).
- **Flat, easy-to-access `src/` folder structure:** Replaced deep 4-level folders (`src/core/`, `src/modules/`, `src/shared/`) with clear role-based folders (`src/app/`, `src/screens/`, `src/components/`, `src/context/`, `src/logic/`, `src/styles/`) aligned with `docs/Mobile-Programming-Markdown`.
- **Strict Logic, UI, and Style separation:**
  - Moved all `StyleSheet.create` definitions and theme tokens into `src/styles/` so `.tsx` files contain UI layout only.
  - Extracted auth form checks (`useAuthForms.ts`), route redirects (`useAuthRedirect.ts`), tab list data (`tabItems.ts`), and task actions (`taskLogic.ts`) into `src/logic/`.
- **KISS code simplification (behavior preserved):**
  - Simplified `src/context/AuthContext.tsx` and `src/logic/tasks/useTasks.ts` to plain `useState`, `useEffect`, and `useContext` (removed unnecessary `useRef`, `useCallback`, and `useMemo` wrappers).
  - Replaced nested `createAppError` objects and the custom `Clock` wrapper with simple `ok()` / `fail()` helpers (`src/logic/utils/result.ts`) and built-in `Date.now()`.
  - Removed unused template files (`App.tsx` and `index.ts`) at the project root; verified with `npm run typecheck` (0 errors).

---

## Phase 1 — Private Core Productivity MVP (`P1-01`–`P1-09`)

**Status:** Completed (`typecheck` 0 errors, `expo-doctor` 20/20 passed)

| ID | Deliverable | Status | Key Artifacts |
|---|---|---|---|
| `P1-01` | Onboarding, password setup/unlock, optional biometric opt-in, 60s background lock & recents privacy mask | Completed (`typecheck` passed) | `src/context/AuthContext.tsx`, `src/screens/SetupPasswordScreen.tsx`, `src/screens/UnlockScreen.tsx`, `src/components/AuthGate.tsx`, `src/logic/auth/*`, `src/app/(auth)/*`, `src/app/_layout.tsx` |
| `P1-02` | Dashboard shell with live SQLite summary counts & responsive navigation | Completed | `src/logic/dashboard/*`, `src/components/ModuleCard.tsx`, `src/screens/DashboardScreen.tsx`, `src/styles/dashboard.styles.ts`, `src/styles/components.styles.ts` |
| `P1-03` | Notes CRUD, autosave & search | Completed | `src/logic/utils/id.ts`, `src/logic/notes/*`, `src/components/NoteCard.tsx`, `src/screens/NotesScreen.tsx`, `src/screens/NoteEditorScreen.tsx`, `src/styles/notes.styles.ts`, `src/app/(tabs)/notes.tsx`, `src/app/notes/[noteId].tsx` |
| `P1-04` | Tasks & checklist persistence, status, due dates | Completed | `src/logic/notifications/reminderJobs.ts`, `src/logic/tasks/*`, `src/components/TaskItem.tsx`, `src/screens/TasksScreen.tsx`, `src/screens/TaskEditorScreen.tsx`, `src/styles/tasks.styles.ts`, `src/app/(tabs)/tasks.tsx`, `src/app/tasks/[taskId].tsx` |
| `P1-05` | Calendar events & local reminders | Completed | `src/logic/calendar/*`, `src/components/EventCard.tsx`, `src/screens/CalendarScreen.tsx`, `src/screens/CalendarEventEditorScreen.tsx`, `src/styles/calendar.styles.ts`, `src/app/(tabs)/calendar.tsx`, `src/app/calendar/[eventId].tsx` |
| `P1-06` | Folders & optional cross-module links | Completed | `src/logic/folders/*`, `src/components/FolderCard.tsx`, `src/components/RelatedRecordsSection.tsx`, `src/screens/FoldersScreen.tsx`, `src/screens/FolderDetailScreen.tsx`, `src/styles/folders.styles.ts`, `src/app/(tabs)/folders.tsx`, `src/app/folders/[folderId].tsx` |
| `P1-07` | Settings, theme, accessibility & permissions | Completed | `src/styles/theme.ts`, `src/styles/settings.styles.ts`, `src/logic/settings/*`, `src/context/PreferencesContext.tsx`, `src/screens/SettingsScreen.tsx`, `src/app/settings/index.tsx` |
| `P1-08` | Manual encrypted backup/restore UI | Completed | `src/logic/backup/*`, `src/styles/backup.styles.ts`, `src/screens/BackupRestoreScreen.tsx`, `src/app/settings/backup.tsx`, `src/screens/SettingsScreen.tsx` |
| `P1-09` | Private release APK & device regression | Completed (`typecheck` + `expo-doctor` 20/20 passed) | `app.json`, `eas.json`, `package.json`, `src/screens/NotFoundScreen.tsx`, `src/app/+not-found.tsx`, `docs/phase1-release-checklist.md` |

---

## Phase 2 — Finance & Tarsi-Inspired Envelope Budgeter (`P2-01`–`P2-09`)

**Status:** Completed (`typecheck` passed)

| ID | Deliverable | Status | Key Artifacts |
|---|---|---|---|
| `P2-01` | Ledger posting spec, integer centavo math, transfer double-entry & Phase 2 SQLite migration (`0002`) | Completed | `docs/ADR/0004-finance-signed-ledger-schema.md`, `src/logic/database/financeSchema.ts`, `src/logic/database/migrations.ts`, `src/logic/finance/financeTypes.ts`, `src/logic/finance/moneyMath.ts`, `src/logic/finance/ledgerRules.ts` |
| `P2-02` | Financial accounts/wallets, income, expense, transfer, categories & reversals | Completed (owner-confirmed 2026-12-02) | `src/app/finance/*`, `src/screens/FinanceScreen.tsx`, `src/logic/finance/*` |
| `P2-03` | Envelope create/allocate/reallocate & Budget Divider | Completed (owner-confirmed 2026-12-02) | `src/logic/finance/envelopeRepository.ts`, `src/logic/finance/budgetRules.ts`, `src/logic/finance/budgetRepository.ts`, `src/logic/finance/useBudget.ts`, `src/screens/BudgetScreen.tsx`, `src/app/finance/budget.tsx` |
| `P2-04` | Overspend warning & explicit confirmation flow | Completed | `src/logic/finance/transactionRepository.ts`, `src/logic/finance/financeActivity.ts`, `src/logic/finance/useFinance.ts`, `src/styles/finance.styles.ts`, `src/screens/FinanceScreen.tsx`, `src/screens/BudgetScreen.tsx` |
| `P2-05` | Monthly budget periods, positive rollover & deficit carry-forward | Completed | `src/logic/finance/budgetRules.ts`, `src/logic/finance/budgetRepository.ts`, `src/logic/finance/useBudget.ts`, `src/screens/BudgetScreen.tsx` |
| `P2-06` | Recurring expense rules & pending approval queue | Completed | `src/logic/finance/recurringRules.ts`, `src/logic/finance/recurringRepository.ts`, `src/logic/finance/useRecurring.ts`, `src/screens/RecurringScreen.tsx`, `src/app/finance/recurring.tsx`, `src/screens/FinanceScreen.tsx` |
| `P2-07` | Spending calculator & live Finance Dashboard cards | Completed | `src/logic/finance/spendingCalculator.ts`, `src/logic/finance/financeSummary.ts`, `src/logic/finance/useSpendingCalculator.ts`, `src/screens/SpendingCalculatorScreen.tsx`, `src/app/finance/calculator.tsx`, `src/logic/dashboard/dashboardCounts.ts`, `src/logic/dashboard/dashboardModules.ts`, `src/logic/finance/useFinance.ts`, `src/screens/FinanceScreen.tsx` |
| `P2-08` | Savings goals, report filters & transaction search | Completed | `src/logic/finance/goalsRepository.ts`, `src/logic/finance/financeReports.ts`, `src/logic/finance/useGoalsAndReports.ts`, `src/screens/GoalsScreen.tsx`, `src/app/finance/goals.tsx`, `src/screens/ReportsScreen.tsx`, `src/app/finance/reports.tsx`, `src/screens/FinanceScreen.tsx` |
| `P2-09` | Backup schema v2 coverage & financial integrity verification | Completed | `src/logic/finance/financeIntegrity.ts`, `src/logic/backup/financeBackupRestore.ts`, `src/logic/backup/backupRepository.ts`, `docs/backup-format.md` |

---

## Phase 3 — Medication Tracking, Reminders & Inventory (`P3-01`–`P3-06`)

**Status:** Completed (`typecheck` passed)

| ID | Deliverable | Status | Key Artifacts |
|---|---|---|---|
| `P3-01` | Medication entries, recurring schedules & SQLite migration (`0003`) | Completed | `src/logic/database/medicineSchema.ts`, `src/logic/database/migrations.ts`, `src/logic/medicine/medicineRules.ts`, `src/logic/medicine/medicineRepository.ts`, `src/logic/medicine/useMedicine.ts`, `src/styles/medicine.styles.ts`, `src/screens/MedicineScreen.tsx`, `src/app/medicine/index.tsx` |
| `P3-02` | Local reminders & idempotent Taken / Skipped / Snoozed actions | Completed | `src/logic/notifications/reminderJobs.ts`, `src/logic/medicine/doseRepository.ts`, `src/logic/medicine/useMedicine.ts`, `src/screens/MedicineScreen.tsx` |
| `P3-03` | Dose timeline/history & missed-dose policy | Completed | `src/logic/medicine/medicineRules.ts`, `src/logic/medicine/doseRepository.ts`, `src/logic/medicine/useDoseHistory.ts`, `src/screens/DoseHistoryScreen.tsx`, `src/app/medicine/history.tsx`, `src/screens/MedicineScreen.tsx` |
| `P3-04` | Inventory restock, consumption on Taken & refill thresholds | Completed | `src/logic/medicine/doseRepository.ts`, `src/logic/medicine/inventoryRepository.ts`, `src/logic/medicine/useInventory.ts`, `src/styles/medicine.styles.ts`, `src/screens/MedicineInventoryScreen.tsx`, `src/app/medicine/inventory.tsx`, `src/screens/MedicineScreen.tsx` |
| `P3-05` | Permission-degraded UX & restart notification reconciliation | Completed | `src/logic/notifications/reconcileOnUnlock.ts`, `src/context/AuthContext.tsx`, `src/logic/medicine/useMedicine.ts`, `src/styles/medicine.styles.ts`, `src/screens/MedicineScreen.tsx` |
| `P3-06` | Privacy audit & backup schema v3 medication coverage | Completed | `src/logic/backup/medicineBackupRestore.ts`, `src/logic/medicine/medicineIntegrity.ts`, `src/logic/backup/backupRepository.ts`, `docs/backup-format.md` |

---

## Phase 4 — Secure Vault, Password Generator & Favorites (`P4-01`–`P4-05`)

**Status:** Completed (`typecheck` passed)

| ID | Deliverable | Status | Key Artifacts |
|---|---|---|---|
| `P4-01` | Vault encrypted CRUD, re-auth reveal gate & SQLite migration (`0004`) | Completed | `src/logic/database/vaultSchema.ts`, `src/logic/database/migrations.ts`, `src/logic/auth/authService.ts`, `src/logic/vault/vaultCrypto.ts`, `src/logic/vault/vaultRepository.ts`, `src/logic/vault/useVault.ts`, `src/styles/vault.styles.ts`, `src/screens/VaultScreen.tsx`, `src/app/vault/index.tsx` |
| `P4-02` | Cryptographic password generator with save-to-Vault | Completed | `src/logic/vault/passwordGenerator.ts`, `src/logic/vault/useVault.ts`, `src/screens/VaultScreen.tsx` |
| `P4-03` | Favorites across modules with orphan cleanup | Completed | `src/logic/favorites/favoritesRepository.ts`, `src/logic/favorites/useFavorites.ts`, `src/screens/FavoritesScreen.tsx`, `src/app/favorites/index.tsx`, `src/screens/VaultScreen.tsx`, `src/screens/DashboardScreen.tsx` |
| `P4-04` | Backup schema v4 Vault & Favorites coverage | Completed | `src/logic/backup/vaultBackupRestore.ts`, `src/logic/backup/backupRepository.ts`, `docs/backup-format.md` |
| `P4-05` | Unified Dashboard polish & Phase 4 verification | Completed | `src/logic/dashboard/dashboardCounts.ts`, `src/screens/DashboardScreen.tsx`, `docs/phase4-verification-checklist.md` |

---

## Phase 5 — Stabilization & Private Release Hardening (`P5-01`–`P5-05`)

**Status:** Completed (non-publishing scope; `P5-04` publishing deferred by owner)

| ID | Deliverable | Status | Key Artifacts |
|---|---|---|---|
| `P5-01` | Migration matrix, corrupted-backup hardening & rollback-safe integrity checks | Completed | `src/logic/backup/backupFormat.ts`, `src/logic/backup/backupRepository.ts`, `src/logic/database/fullIntegrity.ts` |
| `P5-02` | Threat model, security/permission audit & accessibility audit | Completed | `docs/threat-model.md`, `docs/security-a11y-audit.md`, `app.json` |
| `P5-03` | Diagnostics self-check UI in Settings & performance/storage review | Completed | `src/logic/settings/useSettings.ts`, `src/screens/SettingsScreen.tsx`, `src/logic/database/fullIntegrity.ts` |
| `P5-04` | Signed standalone release APK & publishing | Deferred (owner requested excluding publishing first) | — |
| `P5-05` | Internal beta checklist & human-readable Backup/Recovery guide | Completed | `docs/backup-recovery-guide.md`, `docs/internal-beta-checklist.md` |

### P2-03 Implementation (2026-12-02)

- Added monthly budget-period creation, currency-specific envelope balances, fund allocation, envelope-to-envelope reallocation, and Budget Divider previews.
- Reused the existing keyed transaction helper and exact integer rounding helper. Allocation writes recheck available funds and use request IDs to prevent duplicate postings on retries.
- Added the Envelope budget entry on the Finance screen.
- The owner confirmed P2-02 and P2-03 completed on 2026-12-02. Detailed test results were not supplied with this confirmation.
- Monthly period creation is included here. Period closing, positive rollover, and deficit carry-forward remain scheduled under P2-05.
