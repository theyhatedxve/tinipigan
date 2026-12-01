# API.md

**Project:** Personal OS (single-user, Android-first, fully offline)  
**Status:** Proposed internal API/service contract, not deployed HTTP endpoints  
**Source alignment:** `TECHNICAL_PLAN.md` §§1–6, 12; `SYSTEM_DESIGN.md` §§4–8; `SCREEN_FLOWS.md` §§2, 4–10; `design_guidelines.md` §§3–6.  
**Version:** 0.1 (planning baseline)

## 1. Purpose, scope, and terminology

Version 1 has **no backend server, remote API, API keys, or network dependency**. The `METHOD /v1/...` notation below is a **logical interface catalog** documenting typed **TypeScript application commands/queries**, not routes reachable with `fetch()` and not a promise to build REST endpoints. A screen calls a module hook → application use case → repository/port → local SQLCipher-backed SQLite, or a narrowly scoped Android adapter. These paths give tests and future adapters stable names. Do not add an in-app HTTP server. Optional FastAPI endpoints require a separate ADR, authentication/threat model, synchronization protocol, and versioning policy. No Python process runs in the Android v1 app.

**Terminology:** `GET` = no persistent side effects; `POST` = create, execute or one-time command; `PATCH` = update/state transition; `DELETE` = soft delete/detach/cancel unless specified. `P0–P5` are release phases (P6 optional). `[P]` denotes a proposed—not approved—detail. IDs are local UUIDv7 **or** ULID after Phase 0 selection. Values suffixed `_minor` are signed 64-bit integer currency minor units; timestamps are UTC epoch milliseconds. UI navigation routes like `/tasks/new` are **not API routes**. Repository paths below are **planned mappings**, not existing files.

## 2. Execution architecture and request contract

```text
Expo Router Screen / Android notification action
  -> presentation hook / form validator (Zod)
  -> composition root (module use-case injection + auth guard)
  -> use case (domain policies, idempotency, permission checks)
  -> transaction boundary (SQLite foreign_keys ON; SQLCipher unlocked)
  -> local repository / Android adapter
  -> invalidation event -> derived read-model query -> UI
```

- **Security boundary:** Every command requires an unlocked active app session except `setup`, `unlock`, and offline backup-file validation in an explicitly authorized restore flow. Vault reveal, key changes, export, and restore require step-up authentication (frequency pending Q-21). A UI route guard is **not** sufficient authorization: guard in use cases, too.
- **Response shape [P]:** `Result<T, DomainError>` with `ok/data` or `ok:false/error:{code,messageKey,fieldErrors?,retryable?}`; redact sensitive payloads from logs. Query responses are immutable DTOs; write responses return IDs, state and revision, never raw SQL rows or key material.
- **Pagination [P]:** `limit` 1–100, opaque cursor for list queries; default 30; `sort` values allowlisted. Local search inputs are bounded and parameterized. No arbitrary SQL/field selector from UI.
- **Concurrency [P]:** Changes to mutable resources carry `expectedUpdatedAt` (or revision after migration) to detect stale edits. Unique idempotency key for all financial posts, approval, stock consumption, and high-impact commands. Serialized write transactions; a duplicate request returns the existing result, not another posting.
- **Side effects:** DB writes and durable notification intents commit together where practical; OS scheduling/cancelation happens **after commit** and is reconciled from `notification_jobs` if interrupted. File writes/export/restore are staged with checksums and safe cleanup; do not pretend files and OS alarms share a SQLite transaction.
- **Read models:** SQLite is canonical. Zustand stores only transient UI state, current unlock state, filters and unsaved drafts. Repository read hooks optionally use TanStack Query as disposable local cache; invalidate exact keys on commit/restore/unlock. No stale query may authorize a financial write.
- **Cross-module boundaries:** Calls flow via published module use cases or stable ports. No screen writes SQL and no module reaches another module's private tables.

### 2.1 Error code register [P]

| Code | Meaning | UI resolution |
|---|---|---|
| `AUTH_REQUIRED` / `REAUTH_REQUIRED` | Session locked / elevated check required | Unlock or reauthenticate, then revalidate draft |
| `VALIDATION_FAILED` | Invalid input, range, field or format | Inline fields, no write |
| `NOT_FOUND` / `GONE` | Missing / soft-deleted resource | Return to list; preserve unsent input |
| `CONFLICT` | Stale edit, duplicate, incompatible state | Refresh and resolve; do not silently overwrite |
| `INSUFFICIENT_ALLOCATION_WARNING` | Envelope would go negative | Show amount and require explicit overspend acknowledgment |
| `ACCOUNT_FUNDS_WARNING` | Account money shortage [P policy] | Separate warning, policy unresolved Q-10 |
| `TRANSACTION_FAILED` / `INTEGRITY_FAILED` | SQL/write integrity error | Roll back, no partial post; log redacted diagnostic |
| `CRYPTO_UNAVAILABLE` / `KEY_INVALIDATED` | Key derivation/unwrapping unavailable | Password fallback if valid; never bypass encryption |
| `NOTIFICATION_PERMISSION_DENIED` / `SCHEDULE_DEFERRED` | OS reminder cannot be confirmed | Keep local record; show status/fallback |
| `BACKUP_INVALID` / `BACKUP_INCOMPATIBLE` | Auth, format or migration verification failed | Refuse restore, preserve current DB |
| `UNSUPPORTED_MODULE` | Feature not released yet | Feature-gated screen without side effects |

## 3. Environment and configuration references

**Rule:** A local encrypted app does not need secrets supplied as `.env` variables. `EXPO_PUBLIC_*` values become part of the client build and are **public**. Never place passwords, encryption keys, backup passphrases, SQLCipher passphrases, personal health/finance data, signing passwords, token secrets or credentials in `.env`, `app.config.ts`, or source control.

| Name | Context | Example / policy | Sensitive? | Owner / source |
|---|---|---|---|---|
| `APP_ENV` [P] | Build configuration | `development`, `preview`, `production` | No | `mobile/app.config.ts`, EAS profile |
| `EXPO_PUBLIC_APP_VARIANT` [P] | Client public | `dev` / `preview` / `prod`, cosmetic switches only | No | `mobile/app.config.ts` |
| `EXPO_PUBLIC_LOG_LEVEL` [P] | Client public | `warn` in release; no personal-data logging | No | `core/observability/` |
| `EXPO_PUBLIC_ENABLE_DEV_TOOLS` [P] | Client public | `false` in release, gated by environment | No | app shell, tests |
| `EXPO_PUBLIC_DEFAULT_LOCALE` [P] | Client public | `en-PH` only as preference suggestion | No | `modules/settings/` |
| `EXPO_PUBLIC_DEFAULT_CURRENCY` [P] | Client public | `PHP`, user-overridable; NOT schema truth | No | `modules/finance/` |
| `ANDROID_APPLICATION_ID` [P] | Build profile / native config | Unique reverse-domain identifier, TBD | No | `mobile/app.config.ts` / EAS |
| `ANDROID_MIN_SDK` [P] | Native build policy | TBD after physical-device/native dependency spike | No | native config / ADR Q-25 |
| `SQLCIPHER_ENABLED` [P] | Build-time assertion | Must resolve to enabled in dev, preview, release | No | `core/db/connection/` integration test |
| `EAS_BUILD_PROFILE` | CI/build command | `development`, `preview`, `production` | No | `mobile/eas.json` |
| EAS/Android signing credentials | Secure CI/EAS credential store | **Never** `EXPO_PUBLIC_*`, never committed | Yes | build provider / operator |
| `DATABASE_KEY`, `VAULT_KEY`, `BACKUP_PASSPHRASE`, `USER_PASSWORD` | **Forbidden env names** | Derive/wrap at runtime via approved KDF and Android Keystore, keep transient | **Yes** | crypto + secure native adapters |
| `API_BASE_URL`, `API_TOKEN`, `PYTHON_URL` | **Not defined in v1** | No remote service deployed | N/A | Future ADR only |

Configuration priority [P]: committed safe defaults → build-profile values → validated user settings. User settings persist in encrypted SQLite; key-unwrapping bootstrap data is stored separately in a minimal Keystore-protected envelope so unlocking never depends on reading an unopened SQLCipher DB. `app.config.ts` and `eas.json` must reject release builds when debug features or unencrypted DB fallback are enabled. Use `.env.example` only for nonsensitive examples, with `.env*` excluded from VCS except examples. Expo Development Builds required; Expo Go is not the approved SQLCipher testing environment.

## 4. API catalog and source-file mapping

Source shorthand in the tables: `M = mobile/src/modules`, `C = mobile/src/core`. A mapping such as `M/tasks/application/createTask.ts` is a **planned use-case file**, invoked through a thin `M/tasks/presentation` hook; SQL is encapsulated in `M/tasks/infrastructure/*Repository.ts`. Shared adapters live in `C`; no route file implements business rules. The catalog is intentionally complete across agreed modules and is phased; it does **not** imply all routes are Phase 1 deliverables.

### 4.1 Identity, session, settings and installation (P0–P1)

| Method | Logical path | Description | Planned use-case source |
|---|---|---|---|
| `POST` | `/v1/setup` | Provision local profile, password verifier and wrapped key | `C/auth/setup/createProfile.ts` |
| `POST` | `/v1/session/unlock` | Unlock using password or opted-in biometric adapter | `C/auth/unlock/unlockSession.ts` |
| `POST` | `/v1/session/lock` | Discard in-memory session/key access | `C/auth/session/lockSession.ts` |
| `GET` | `/v1/session` | Get lock/session status, no secrets | `C/auth/session/getSession.ts` |
| `PATCH` | `/v1/settings` | Validate and change allowlisted settings | `M/settings/application/updateSettings.ts` |
| `GET` | `/v1/settings` | Read user configuration (redacted) | `M/settings/application/getSettings.ts` |
| `POST` | `/v1/security/biometrics/enable` | Enroll opted-in biometric key wrapper | `C/auth/unlock/enableBiometrics.ts` |
| `POST` | `/v1/security/biometrics/disable` | Remove biometric wrapper; preserve password recovery | `C/auth/unlock/disableBiometrics.ts` |
| `POST` | `/v1/security/password/change` | Reauthenticate and rewrap key using new password | `C/auth/unlock/changePassword.ts` |
| `GET` | `/v1/security/events` | Read redacted auth security history | `C/auth/session/listSecurityEvents.ts` |

### 4.2 Dashboard, search, links and productivity (P1)

| Method | Logical path | Description | Planned use-case source |
|---|---|---|---|
| `GET` | `/v1/dashboard` | Aggregate module summaries without own canonical tables | `M/dashboard/application/getDashboard.ts` |
| `GET` | `/v1/search` | Search eligible, unlocked content with local filters | `M/dashboard/application/searchRecords.ts` |
| `GET` | `/v1/tasks` | List tasks by status, due date, folder | `M/tasks/application/listTasks.ts` |
| `POST` | `/v1/tasks` | Create task and optional reminders/links | `M/tasks/application/createTask.ts` |
| `GET` | `/v1/tasks/:taskId` | Task with checklist and optional links | `M/tasks/application/getTask.ts` |
| `PATCH` | `/v1/tasks/:taskId` | Edit task/status/due date; reconcile reminders | `M/tasks/application/updateTask.ts` |
| `DELETE` | `/v1/tasks/:taskId` | Soft-delete task and detach links/notification intents | `M/tasks/application/deleteTask.ts` |
| `POST` | `/v1/tasks/:taskId/checklist` | Add checklist item | `M/tasks/application/addChecklistItem.ts` |
| `PATCH` | `/v1/tasks/:taskId/checklist/:itemId` | Complete/rename/reorder item | `M/tasks/application/updateChecklistItem.ts` |
| `DELETE` | `/v1/tasks/:taskId/checklist/:itemId` | Remove checklist item | `M/tasks/application/deleteChecklistItem.ts` |
| `GET` | `/v1/notes` | List/search notes without unsafe plaintext indexes | `M/notes/application/listNotes.ts` |
| `POST` | `/v1/notes` | Create note and optional links | `M/notes/application/createNote.ts` |
| `GET` | `/v1/notes/:noteId` | Read decrypted note only while unlocked | `M/notes/application/getNote.ts` |
| `PATCH` | `/v1/notes/:noteId` | Save note edits with draft/conflict policy | `M/notes/application/updateNote.ts` |
| `DELETE` | `/v1/notes/:noteId` | Soft-delete note and detach links | `M/notes/application/deleteNote.ts` |
| `GET` | `/v1/calendar/events` | List local events and bounded recurrence expansion | `M/calendar/application/listEvents.ts` |
| `POST` | `/v1/calendar/events` | Create event and reminder intents | `M/calendar/application/createEvent.ts` |
| `GET` | `/v1/calendar/events/:eventId` | Get event and reminders | `M/calendar/application/getEvent.ts` |
| `PATCH` | `/v1/calendar/events/:eventId` | Edit event/recurrence selection [P] | `M/calendar/application/updateEvent.ts` |
| `DELETE` | `/v1/calendar/events/:eventId` | Soft-delete and cancel reminder intents | `M/calendar/application/deleteEvent.ts` |
| `GET` | `/v1/folders` | Get hierarchy and counts | `M/folders/application/listFolders.ts` |
| `POST` | `/v1/folders` | Create folder | `M/folders/application/createFolder.ts` |
| `PATCH` | `/v1/folders/:folderId` | Rename/reparent after cycle check | `M/folders/application/updateFolder.ts` |
| `DELETE` | `/v1/folders/:folderId` | Soft-delete folder; keep independent content | `M/folders/application/deleteFolder.ts` |
| `POST` | `/v1/folders/:folderId/items` | Add membership for allowed resource type | `M/folders/application/addMembership.ts` |
| `DELETE` | `/v1/folders/:folderId/items/:membershipId` | Detach membership only | `M/folders/application/removeMembership.ts` |
| `GET` | `/v1/links` | List validated optional cross-links | `M/links/application/listLinks.ts` |
| `POST` | `/v1/links` | Link independent records | `M/links/application/createLink.ts` |
| `DELETE` | `/v1/links/:linkId` | Remove link, not records | `M/links/application/deleteLink.ts` |

### 4.3 Finance: accounts, transactions, envelopes, calculator and recurring (P2)

| Method | Logical path | Description | Planned use-case source |
|---|---|---|---|
| `GET` | `/v1/finance/overview` | Read cash balances, commitments and period metrics separately | `M/finance/reports/application/getOverview.ts` |
| `GET` | `/v1/finance/accounts` | List account balances derived from journal | `M/finance/accounts/application/listAccounts.ts` |
| `POST` | `/v1/finance/accounts` | Create account with initial immutable balance metadata | `M/finance/accounts/application/createAccount.ts` |
| `PATCH` | `/v1/finance/accounts/:accountId` | Rename/archive; never overwrite computed balance | `M/finance/accounts/application/updateAccount.ts` |
| `GET` | `/v1/finance/categories` | List income/expense categories | `M/finance/income-expenses/application/listCategories.ts` |
| `POST` | `/v1/finance/categories` | Create category with tree invariants | `M/finance/income-expenses/application/createCategory.ts` |
| `PATCH` | `/v1/finance/categories/:categoryId` | Rename/reparent compatible category | `M/finance/income-expenses/application/updateCategory.ts` |
| `GET` | `/v1/finance/transactions` | List posted journal transactions and filters | `M/finance/income-expenses/application/listTransactions.ts` |
| `POST` | `/v1/finance/transactions` | Post income/expense/transfer with atomic journal entries and splits | `M/finance/income-expenses/application/postTransaction.ts` |
| `GET` | `/v1/finance/transactions/:transactionId` | Get ledger/splits/source links | `M/finance/income-expenses/application/getTransaction.ts` |
| `POST` | `/v1/finance/transactions/:transactionId/reverse` | Post compensating correction, **schema policy pending Q-11** | `M/finance/income-expenses/application/reverseTransaction.ts` |
| `GET` | `/v1/finance/budget-periods` | List periods and derived rollover totals | `M/finance/envelopes/application/listPeriods.ts` |
| `POST` | `/v1/finance/budget-periods` | Create nonoverlapping period | `M/finance/envelopes/application/createPeriod.ts` |
| `POST` | `/v1/finance/budget-periods/:periodId/close` | Close and roll positive balances once to next period | `M/finance/envelopes/application/closePeriod.ts` |
| `GET` | `/v1/finance/envelopes` | List envelope balances per selected period | `M/finance/envelopes/application/listEnvelopes.ts` |
| `POST` | `/v1/finance/envelopes` | Create envelope tied to currency and expense category | `M/finance/envelopes/application/createEnvelope.ts` |
| `PATCH` | `/v1/finance/envelopes/:envelopeId` | Rename/archive; preserve ledger and history | `M/finance/envelopes/application/updateEnvelope.ts` |
| `POST` | `/v1/finance/envelopes/:envelopeId/allocate` | Allocate available budget to envelope | `M/finance/envelopes/application/allocateFunds.ts` |
| `POST` | `/v1/finance/envelopes/transfer` | Atomically move budget between envelopes | `M/finance/envelopes/application/transferAllocation.ts` |
| `POST` | `/v1/finance/calculator/preview` | Pure calculation of split proposals, **no durable write** | `M/finance/envelopes/application/previewDivision.ts` |
| `GET` | `/v1/finance/recurring` | List rules and pending due instances | `M/finance/recurring/application/listRecurring.ts` |
| `POST` | `/v1/finance/recurring` | Create recurring rule (no automatic post) | `M/finance/recurring/application/createRecurring.ts` |
| `PATCH` | `/v1/finance/recurring/:ruleId` | Modify/pause future recurrence | `M/finance/recurring/application/updateRecurring.ts` |
| `POST` | `/v1/finance/recurring/reconcile` | Generate missing due occurrences idempotently, no postings | `M/finance/recurring/application/reconcileDue.ts` |
| `POST` | `/v1/finance/recurring/occurrences/:occurrenceId/approve` | Approve and post exact once; ledger + link + reminder state | `M/finance/recurring/application/approveOccurrence.ts` |
| `POST` | `/v1/finance/recurring/occurrences/:occurrenceId/skip` | Mark occurrence skipped; no money moves | `M/finance/recurring/application/skipOccurrence.ts` |
| `GET` | `/v1/finance/goals` | List savings targets and related reserved funds | `M/finance/goals/application/listGoals.ts` |
| `POST` | `/v1/finance/goals` | Create target with explicit funding semantics [Q-14] | `M/finance/goals/application/createGoal.ts` |
| `POST` | `/v1/finance/goals/:goalId/contributions` | Record goal contribution consistently with envelope [Q-14] | `M/finance/goals/application/addContribution.ts` |
| `GET` | `/v1/finance/reports` | Read derived category/period spending and income | `M/finance/reports/application/getReports.ts` |

### 4.4 Medication scheduling, dose events and stock (P3)

| Method | Logical path | Description | Planned use-case source |
|---|---|---|---|
| `GET` | `/v1/medicine` | Read medication list, today status, refill signals | `M/medicine/application/getOverview.ts` |
| `POST` | `/v1/medicine/medications` | Create medication details | `M/medicine/application/createMedication.ts` |
| `GET` | `/v1/medicine/medications/:medicationId` | Read schedule, dose and stock details | `M/medicine/application/getMedication.ts` |
| `PATCH` | `/v1/medicine/medications/:medicationId` | Edit descriptive metadata; reschedule if needed | `M/medicine/application/updateMedication.ts` |
| `DELETE` | `/v1/medicine/medications/:medicationId` | Deactivate medication, retain history | `M/medicine/application/deactivateMedication.ts` |
| `POST` | `/v1/medicine/medications/:medicationId/schedules` | Add local schedule; materialize bounded occurrences | `M/medicine/application/createSchedule.ts` |
| `PATCH` | `/v1/medicine/schedules/:scheduleId` | Edit future schedule; reconcile alarms | `M/medicine/application/updateSchedule.ts` |
| `POST` | `/v1/medicine/schedules/reconcile` | Fill safe rolling horizon; repair OS scheduling intents | `M/medicine/application/reconcileSchedules.ts` |
| `GET` | `/v1/medicine/doses` | Read upcoming/history with status | `M/medicine/application/listDoses.ts` |
| `POST` | `/v1/medicine/doses/:occurrenceId/taken` | Log Taken; decrement stock once if configured | `M/medicine/application/markTaken.ts` |
| `POST` | `/v1/medicine/doses/:occurrenceId/skipped` | Log Skipped; do not decrement stock | `M/medicine/application/markSkipped.ts` |
| `POST` | `/v1/medicine/doses/:occurrenceId/snooze` | Schedule another reminder, not a final dose state | `M/medicine/application/snoozeDose.ts` |
| `POST` | `/v1/medicine/doses/:occurrenceId/correct` | Audit correction after finalization [Q-17] | `M/medicine/application/correctDose.ts` |
| `GET` | `/v1/medicine/medications/:medicationId/stock` | Read derived stock movements | `M/medicine/application/getStock.ts` |
| `POST` | `/v1/medicine/medications/:medicationId/stock` | Add restock/correction/discard movement | `M/medicine/application/adjustStock.ts` |
| `PATCH` | `/v1/medicine/medications/:medicationId/refill-rule` | Upsert refill threshold and reminder policy | `M/medicine/application/updateRefillRule.ts` |

### 4.5 Vault, generator, Favorites (P4)

| Method | Logical path | Description | Planned use-case source |
|---|---|---|---|
| `GET` | `/v1/vault/items` | Read masked metadata; never return secret plaintext | `M/vault/application/listVaultItems.ts` |
| `POST` | `/v1/vault/items` | Encrypt and save a secret record | `M/vault/application/createVaultItem.ts` |
| `POST` | `/v1/vault/items/:itemId/reveal` | Step-up auth then decrypt only for short-lived view | `M/vault/application/revealVaultItem.ts` |
| `PATCH` | `/v1/vault/items/:itemId` | Reencrypt edits, rotate nonce, audit metadata | `M/vault/application/updateVaultItem.ts` |
| `DELETE` | `/v1/vault/items/:itemId` | Authorized secure logical deletion [purge TBD] | `M/vault/application/deleteVaultItem.ts` |
| `POST` | `/v1/password-generator/generate` | Use local CSPRNG; transient output; no persistence | `M/vault/application/generatePassword.ts` |
| `GET` | `/v1/favorites` | List allowed targets and mask Vault metadata when locked | `M/favorites/application/listFavorites.ts` |
| `POST` | `/v1/favorites` | Save typed target reference | `M/favorites/application/addFavorite.ts` |
| `DELETE` | `/v1/favorites/:favoriteId` | Detach favorite only | `M/favorites/application/removeFavorite.ts` |

### 4.6 Backup, restore, attachments, notifications and maintenance (P0 foundation; UI P4–P5)

| Method | Logical path | Description | Planned use-case source |
|---|---|---|---|
| `GET` | `/v1/backup/history` | List local export/restore metadata | `C/backup/export/listHistory.ts` |
| `POST` | `/v1/backup/export` | Stage authenticated encrypted export to user-chosen destination | `C/backup/export/exportBackup.ts` |
| `POST` | `/v1/backup/import/preview` | Read and verify selected encrypted archive without mutating live data | `C/backup/preview/previewBackup.ts` |
| `POST` | `/v1/backup/restore` | Reauth + replace with validated staged dataset; full restore [P] | `C/backup/restore/restoreBackup.ts` |
| `POST` | `/v1/attachments` | Encrypt and attach user-selected file in private storage | `C/files/attachments/addAttachment.ts` |
| `DELETE` | `/v1/attachments/:attachmentId` | Detach/soft-delete and securely schedule orphan cleanup | `C/files/attachments/removeAttachment.ts` |
| `GET` | `/v1/notifications/jobs` | Read local reminder health/status without secret payloads | `C/notifications/scheduler/listJobs.ts` |
| `POST` | `/v1/notifications/reconcile` | Reconcile persisted desired jobs with Android OS jobs | `C/notifications/scheduler/reconcileJobs.ts` |
| `PATCH` | `/v1/notifications/preferences` | Update permissions-related app preferences, not OS permission directly | `C/notifications/permissions/updatePreferences.ts` |
| `GET` | `/v1/maintenance/integrity` | Run restricted SQL integrity/foreign key checks (no write) | `C/db/integrity/checkIntegrity.ts` |

### 4.7 Contract examples [P, illustrative shapes only]

```ts
// Local TypeScript application contract: no HTTP request, no fetch.
type PostExpenseInput = {
  accountId: string;
  occurredAt: number;       // UTC epoch ms
  amountMinor: number;      // integer > 0, bounds checked
  currencyCode: string;     // ISO 4217, must match account
  splits: Array<{ categoryId?: string; envelopePeriodId?: string; amountMinor: number }>;
  merchant?: string;
  memo?: string;
  idempotencyKey: string;
  acknowledgeEnvelopeOverspend?: { envelopePeriodIds: string[]; displayedDeficitMinor: number[] };
  expectedBudgetVersion?: string; // [P] avoid stale confirmation
};

// Exact amounts re-evaluated inside the write transaction. A changed deficit
// voids a prior confirmation and requests a fresh warning.

// Local pending recurring approval contract:
type ApproveOccurrenceInput = {
  occurrenceId: string;
  idempotencyKey: string;
  expectedDueAt: number;
  acknowledgeEnvelopeOverspend?: boolean;
};

// Clinical reminder action payloads contain only an occurrence ID and choice;
// the OS lock-screen text must not reveal medication names by default.
type DoseActionInput = { occurrenceId: string; idempotencyKey: string };
```

**Important:** JavaScript `number` is only safe for integers up to `Number.MAX_SAFE_INTEGER`; constrain money input and arithmetic accordingly or use validated `bigint` in the domain and an explicit SQLite adapter. Round/parse decimal entry at the edge, never compute money using binary floating point. A `POST` preview/generator is intentionally **nonmutating**, as noted in the catalog.

## 5. Mutating side-effects register (every POST/PATCH/DELETE contract)

The following checklist is a testable commitment for **every** mutating logical route in §4. The per-route table lists the **required** domain side effects. In addition, each row inherits these universal checks:

1. **Authorization / privacy:** Verify active unlocked session, feature availability, correct resource ownership/allowlist, and step-up authentication where needed; no secret/log leaks. Setup and unlock use their separate guarded bootstrap states.
2. **Validation / concurrency:** Zod + domain constraints, reference existence, time/currency/unit compatibility, `expectedUpdatedAt` where applicable. High-impact writes use idempotency keys and duplicate suppression. Mutations are denied during restore/migration.
3. **Durability:** Execute all related SQLite rows in one transaction with enforced FK/CHECK/UNIQUE constraints. On failure, rollback and return typed error. Any command explicitly marked nonpersisting makes **no** DB mutation.
4. **Secondary effects:** Commit durable notification intent records with the domain change, schedule/cancel Android alarms after commit, and reconcile interrupted OS operations. File operations stage/verify before promoting, with recovery cleanup.
5. **Cache/UI:** Invalidate affected read models (`dashboard`, relevant module list/detail, search, Favorites and reminder summary) only after commit; show accessible success/failure feedback and preserve draft on failed write.
6. **Audit/tests:** Keep minimal redacted metadata for security-sensitive and ledger/history operations, never raw passwords, notes, medicine details, secret values or backup passphrases. Verify duplicate submission, cancellation, interruption, background lock and restore.

The abbreviated notation **DB** = SQLCipher transaction, **INTENT** = persistent notification intent + post-commit OS reconciliation, **INV** = derived query invalidation, **AUTH** = step-up. Rows whose output is transient still require validation, privacy safeguards and no persistence.

| Mutating route | Route-specific side-effect checklist (in addition to universal checks) |
|---|---|
| `POST /v1/setup` | bootstrap key envelope separately; create single profile; never leave half-initialized store |
| `POST /v1/session/unlock` | verify verifier or biometric Keystore wrapper; start session; audit redacted success/failure; no password retained |
| `POST /v1/session/lock` | clear in-memory decrypted caches/secrets; hide protected UI; invalidate sensitive selectors |
| `PATCH /v1/settings` | typed allowlisted change; INV settings/theme/reminder preferences; reconcile jobs only if impacted |
| `POST /v1/security/biometrics/enable` | AUTH via password; confirm enrolled biometric; create Keystore wrapper; persist enabled only on success |
| `POST /v1/security/biometrics/disable` | AUTH; revoke biometric wrapper; keep password unlock path; clear biometric session state |
| `POST /v1/security/password/change` | AUTH; derive new verifier/KDF and rewrap same DB key atomically with recoverable bootstrap swap |
| `POST /v1/tasks` | DB insert task and link rows; INTENT if due reminder; INV tasks/dashboard/calendar summaries |
| `PATCH /v1/tasks/:taskId` | DB update fields/status + completed timestamp; INTENT cancel/recompute on due-date/status change; stale edits conflict |
| `DELETE /v1/tasks/:taskId` | soft-delete task; cancel INTENT; detach polymorphic links/favorites/memberships; retain independent records |
| `POST /v1/tasks/:taskId/checklist` | DB insert child with FK; INV task detail/progress |
| `PATCH /v1/tasks/:taskId/checklist/:itemId` | DB update checklist state/order; INV task detail/progress |
| `DELETE /v1/tasks/:taskId/checklist/:itemId` | DB delete or tombstone child only; INV task progress |
| `POST /v1/notes` | DB insert sanitized/plain Markdown source, links; INV note list/search/dashboard |
| `PATCH /v1/notes/:noteId` | DB save content with conflict check; optional revision if enabled [P]; INV search/editor previews |
| `DELETE /v1/notes/:noteId` | soft-delete note; detach links/favorites/memberships; no Task or Folder deletion |
| `POST /v1/calendar/events` | DB insert event + reminder definitions; INTENT schedule; INV agenda/dashboard |
| `PATCH /v1/calendar/events/:eventId` | DB update event and dependent reminders; INTENT replace; recurrence instance policy [Q-06] |
| `DELETE /v1/calendar/events/:eventId` | soft-delete event; cancel INTENT; detach references, preserve other modules |
| `POST /v1/folders` | DB insert with valid parent; INV folder tree |
| `PATCH /v1/folders/:folderId` | DB update name/parent only after no-cycle check; INV folder tree/memberships |
| `DELETE /v1/folders/:folderId` | soft-delete folder and remove memberships; reparent/retain contents per approved UX; no content cascade |
| `POST /v1/folders/:folderId/items` | DB insert membership after polymorphic target validation; INV folder contents |
| `DELETE /v1/folders/:folderId/items/:membershipId` | DB remove membership, preserve target record |
| `POST /v1/links` | DB insert validated source/target link; no other record copied/modified; INV linked details |
| `DELETE /v1/links/:linkId` | DB delete link only, never source/target |
| `POST /v1/finance/accounts` | DB create account and immutable opening amount once; INV balances; no duplicate opening journal |
| `PATCH /v1/finance/accounts/:accountId` | DB rename/archive only; prohibit deletion/reassignment of posted history; INV accounts/reports |
| `POST /v1/finance/categories` | DB create kind-constrained acyclic category; INV categories |
| `PATCH /v1/finance/categories/:categoryId` | DB update with no cycle/kind mismatch; protect historical splits; INV reports |
| `POST /v1/finance/transactions` | DB post header + balanced ledger + splits in one unit; check envelope overspend acknowledgement; INV all finance/dashboard; no auto currency conversion |
| `POST /v1/finance/transactions/:transactionId/reverse` | [P Q-11] compensation only, no destructive edit; idempotent journal/splits correction; INV balances/envelopes/reports |
| `POST /v1/finance/budget-periods` | DB create non-overlapping currency-specific period; INV period lists |
| `POST /v1/finance/budget-periods/:periodId/close` | DB close once + next-period positive rollover exactly once; preserve negative deficits visibly; INV budgets; do not post account cash entries |
| `POST /v1/finance/envelopes` | DB create currency-compatible category/envelope; INV periods/overview |
| `PATCH /v1/finance/envelopes/:envelopeId` | DB rename/archive without deleting commitments; INV envelopes/history |
| `POST /v1/finance/envelopes/:envelopeId/allocate` | DB append signed allocation movement, validate eligible money [Q-09]; no ledger entry; INV unallocated/envelope totals |
| `POST /v1/finance/envelopes/transfer` | DB paired signed movements same currency/group sum zero; no ledger entry; INV both envelopes |
| `POST /v1/finance/calculator/preview` | NO DB write; deterministic calculation, validation, no reservation until explicit allocate |
| `POST /v1/finance/recurring` | DB create template + due schedule; INTENT pending reminder, never auto-post |
| `PATCH /v1/finance/recurring/:ruleId` | DB update only future recurrence; existing posted items immutable; INTENT reconcile |
| `POST /v1/finance/recurring/reconcile` | DB generate each unique due occurrence once; INTENT reminders; NO ledger movement |
| `POST /v1/finance/recurring/occurrences/:occurrenceId/approve` | DB transition pending→approved + post journal/splits **once**; require overspend warning confirmation; INTENT cancel pending reminder; INV finance |
| `POST /v1/finance/recurring/occurrences/:occurrenceId/skip` | DB pending→skipped; INTENT cancel due notification; NO journal/split/cash change |
| `POST /v1/finance/goals` | DB goal with approved funding model [Q-14]; INV goals/overview |
| `POST /v1/finance/goals/:goalId/contributions` | DB goal movement paired with reservation policy [Q-14]; do not double count money; INV goal/budget |
| `POST /v1/medicine/medications` | DB create medicine; no medical inference; INV medicine overview |
| `PATCH /v1/medicine/medications/:medicationId` | DB edit; if schedule affected delegate future rescheduling; INV relevant views |
| `DELETE /v1/medicine/medications/:medicationId` | DB deactivate, do not erase dose/stock history; INTENT cancel future jobs |
| `POST /v1/medicine/medications/:medicationId/schedules` | DB add schedule and bounded occurrences; INTENT OS reminders; INV today/history |
| `PATCH /v1/medicine/schedules/:scheduleId` | DB change future schedule, preserve historical doses; INTENT cancel/rebuild |
| `POST /v1/medicine/schedules/reconcile` | DB deduplicate upcoming occurrence keys; INTENT repair alarm schedule; no false Taken state |
| `POST /v1/medicine/doses/:occurrenceId/taken` | DB add unique Taken event + final status and one stock movement atomically; INTENT cancel/suppress; INV medicine/stock |
| `POST /v1/medicine/doses/:occurrenceId/skipped` | DB add Skipped event + final status; no stock decrease; INTENT cancel; INV medicine |
| `POST /v1/medicine/doses/:occurrenceId/snooze` | DB event + new future job; do not finalise dose or decrement stock; bounded repeats [Q-19] |
| `POST /v1/medicine/doses/:occurrenceId/correct` | DB append audit correction + matching stock compensation if required, never erase prior audit; INTENT reconcile |
| `POST /v1/medicine/medications/:medicationId/stock` | DB signed restock/correction/disposal event; deduplicate and check inventory unit constraints; INV stock/refill |
| `PATCH /v1/medicine/medications/:medicationId/refill-rule` | DB upsert one per medication; INTENT adjust refill notification; INV medicine |
| `POST /v1/vault/items` | AUTH; AEAD encrypt all sensitive fields before DB insert; fresh nonce, clear plaintext buffers; INV masked list |
| `POST /v1/vault/items/:itemId/reveal` | AUTH; NO DB write except minimal redacted security event [P]; short-lived decrypted view; no clipboard until explicit separate action |
| `PATCH /v1/vault/items/:itemId` | AUTH; reencrypt updated ciphertext with fresh nonce and key version; DB edit; do not persist plaintext; INV Vault list/detail |
| `DELETE /v1/vault/items/:itemId` | AUTH; soft-delete ciphertext, remove indexed links/favorite; secure purge policy TBD [Q-03] |
| `POST /v1/password-generator/generate` | local OS CSPRNG; NO storage or logging; save only on explicit Vault create |
| `POST /v1/favorites` | DB insert one live typed target; masks locked Vault; INV favorites/dashboard |
| `DELETE /v1/favorites/:favoriteId` | DB remove favorite only, preserve target |
| `POST /v1/backup/export` | AUTH; snapshot consistent DB + encrypted attachments [scope Q-22]; AEAD encrypt; stage+verify+SAF write; history result; no plaintext archive |
| `POST /v1/backup/import/preview` | AUTH and passphrase; verify AEAD/version/checksum/manifest in isolated staging; record preview metadata; do not replace live DB |
| `POST /v1/backup/restore` | AUTH + final consent; verify staging and FKs; atomic replace/safe rollback; invalidate all caches/sessions; INTENT rebuild jobs; log outcome |
| `POST /v1/attachments` | DB metadata and encrypted private-file write with staged promotion and orphan recovery; attach validated target; INV attachment views |
| `DELETE /v1/attachments/:attachmentId` | DB remove references/tombstone metadata; schedule secure orphan cleanup; no host filesystem path leaks |
| `POST /v1/notifications/reconcile` | read persisted desired jobs; schedule/cancel OS jobs; persist reconciliation state; avoid duplicate user alerts |
| `PATCH /v1/notifications/preferences` | DB allowlisted preference; OS permission requires separate user consent; INTENT reconcile and privacy labels |

### 5.1 Critical mutation sequences

**Expense overspend:** Recalculate envelope balance *inside* posting transaction. If below zero, return warning with resulting deficit and no write. After user confirms, resubmit with acknowledgement tied to exact current inputs/balance or revision. Recheck and commit `financial_transactions` + `ledger_entries` + `transaction_splits` atomically. Acknowledgment cannot authorize a different amount. **Account shortage** is a separate unresolved rule (Q-10).

**Rollover:** On period close, compute each envelope's final balance, roll positive balances exactly once through `opening_rollover_minor` on the next period, and preserve any negative deficit visibly pending Q-08 policy. A retry must not double-roll. No account cash transfer occurs.

**Recurring expense approval:** Generating pending occurrences has zero financial effect. Approving a pending occurrence transitions the occurrence once and calls the same posting use case as manual spending in the same transaction. Duplicate taps/notifications return the posted transaction ID; skipping keeps account/envelope balances unchanged.

**Medication Taken:** `dose_occurrences.status`, append-only `dose_events` and `medication_stock_movements` commit together. Skipped and Snooze never consume stock. A replay must not consume stock twice. Missed/late dose, dose-to-unit conversion and timezone DST policies remain Q-16–20.

**Backup restore:** Select file → decrypt and verify into temporary location → schema compatibility and FK/integrity tests → preview summary → user confirmation and step-up auth → pause writers and notifications → atomic DB+attachments switch or recoverable staged swap → drop sensitive in-memory state → reconcile reminders and verify unlocked state. Reject incompatible or tampered files, preserve original DB and history of failure.

## 6. Contract-to-storage ownership and query/cache mapping

| Domain | Canonical storage | Reads | Cache invalidation after writes |
|---|---|---|---|
| Auth/settings | Keystore key envelope, `auth_profile`, `app_settings`, `auth_security_events` | session status and settings | all sensitive queries on lock; settings on update |
| Dashboard | **no canonical table** | projections across tasks/calendar/finance/medicine | subscribe to per-module commits and restore |
| Tasks | `tasks`, `task_checklist_items` | due/status indexes | tasks list/detail, dashboard, local search |
| Notes | `notes`, optionally `note_revisions` | list, local search; FTS only after privacy review | notes list/detail/search, dashboard |
| Calendar | `calendar_events`, `event_reminders`, `notification_jobs` | bounded agenda | calendar/day, dashboard, notifications |
| Folders/links | `folders`, `folder_memberships`, `record_links` | tree and target refs | folders, target details, search |
| Finance | accounts, categories, transaction headers, proposed `ledger_entries`, splits, periods, envelopes, movements, recurrence, goals | account balance/period projections | finance overview, transactions, envelopes, goals, reports, dashboard |
| Medicine | medications, schedules, dose occurrences/events, stock movements, refill rules, jobs | today/history, inventory calculation | medicine overview/history/stock, reminders, dashboard |
| Vault/favorites | encrypted vault items/versions, `favorites` | masked lists; reauth-gated detail | Vault, Favorites, search (no plaintext secrets) |
| Backup/restore | backup/restore history, SAF encrypted file | metadata only; isolated validated preview | full invalidation after restore |
| Attachments | encrypted private files + metadata/link tables | attachment metadata; controlled decrypted stream | target details and attachment list |

Repository queries are cancellable/ignore stale results after lock or restore; always parameterized. Do not persist query cache unencrypted to disk. New write endpoints require matching domain invariants, schema indexes, query invalidation mapping, and update to this section.

## 7. Known issues, decision blockers, and maintenance rules

### 7.1 Open domain decisions, inherited from `SYSTEM_DESIGN.md` §8

| IDs | Open issue | API impact / gate |
|---|---|---|
| Q-01, Q-02 | Forgotten password and unlock backoff | Bootstrap / key wrapper / unlock errors; resolve P0 |
| Q-03, Q-04 | Retention and restart lock behavior | DELETE contracts, session state; resolve P0/P1 |
| Q-05, Q-06 | Notes autosave conflicts and calendar recurrence editing | PATCH policies; resolve P1 |
| Q-07–Q-10 | Budget periods/currency, deficits, eligible balances, account shortage | Period, allocate, transaction warnings; resolve P2 |
| Q-11 | Compensating reversal and split sign model | `/finance/transactions/:id/reverse` **blocked until schema chosen** |
| Q-12, Q-13 | Recurring income and overdue pending reminder policy | Recurrence and reconcile; resolve P2 |
| Q-14, Q-15 | Savings funding semantics and divider methods | Goals and calculator; resolve P2 |
| Q-16–Q-20 | Medication units, missed doses, DST, snooze, negative stock | Doses, schedules, inventory; resolve P3 |
| Q-21 | Vault step-up frequency and version retention | Reveal, update, delete; resolve P4 |
| Q-22–Q-24 | Backup payload contents, lost passphrase, replace vs merge | Export/import/restore; cryptographic format P0 gate |
| Q-25 | Min Android SDK and exact-alarm eligibility | OS notification adapter; resolve P0/P3 |

### 7.2 Known technical risks / nonclaims

1. SQLCipher, Android Keystore wrappers, authenticated encryption for export and attachments, and SAF must be proven on a **physical Android phone** in Expo Development Builds. **Do not** substitute plaintext SQLite or an insecure JavaScript key store if native integration fails.
2. Android notification delivery is not guaranteed when permissions are denied, after force-stop, or under OEM restrictions. Record desired schedules durably and reconcile on app resume/boot where supported; do not claim exact delivery without validation.
3. No full cloud synchronization, remote auth, web API, push API, receipt OCR, bank integration, automatic currency conversion, or multi-user service in v1.
4. Cross-module `target_type/target_id` associations are polymorphic and have no native FK to heterogeneous targets. Validate existence in transaction and repair orphans under explicit policy.
5. File writes and Android alarm scheduling are not SQLite-transactional. Use durable intent/outbox-style records, safe staging, idempotence and reconciliation.
6. Tarsi and supplied video are **visual references only**, not API integration targets. No copying proprietary endpoints, visuals, code or assets.
7. Ledger design is an explicitly **proposed** extension to `TECHNICAL_PLAN.md`; Phase 2 requires sign-off on immutable journal, reversal, deficit, allocation and balance policies. No endpoint contract here overrides unanswered questions.

### 7.3 API maintenance and change control

- **Single source of truth:** `SYSTEM_DESIGN.md` defines domain/schema invariants; `SCREEN_FLOWS.md` defines screens/user actions; `TECHNICAL_PLAN.md` defines module ownership/phase; `design_guidelines.md` defines UI/a11y. Keep docs synchronized through ADRs. This catalog is an interface view, not a new source of business policy.
- **Review rule:** Every added or changed command updates its route catalog row, planned TS use case, input/output schema, domain invariant, mutation checklist, database migration/index (if any), cache invalidation, flow mapping, error states and tests in one change.
- **Contract stability:** No silent change in monetary units, timestamp basis, ID format, default encryption/permission policy, or semantics of `DELETE`. Version DTOs and backup format explicitly when breaking; document migration and rollback plans. Future HTTP sync needs separate version negotiation and authentication.
- **Validation:** Zod at form/use-case boundary + SQLite FK/UNIQUE/CHECK/triggers as appropriate. Validate state and overspend warnings again **inside** transaction, not from cached UI numbers.
- **Logs:** No user secrets, backup data, key material, note text, medication details, financial memo, or decrypted data in error telemetry. Redacted local events with retention limits; release no debug introspection endpoints.
- **Security checks:** PoLP for Android permissions, secure-by-default feature flags, biometrics opt-in, short-lived reauth, app lock after 60 seconds out of foreground, no unauthenticated deep-link reads.
- **Testing:** Unit tests per use case and Zod schema; SQLCipher integration and migration tests with FK enforcement; concurrency/idempotency/rollover/recurring/stock tests; restoration corruption/integrity tests; Android end-to-end tests on physical hardware. Include TalkBack and a11y feedback for warnings/confirmations.
- **Definition of done:** No contract considered implemented until its mapped use case, authorization, side effects, rollback behavior, invalidations, loading/empty/error UX, test coverage, and documentation all agree.

## 8. Delivery order and sign-off gates

| Phase | Interfaces enabled | Exit gate |
|---|---|---|
| 0 | Bootstrap/session/crypto tests; prototype export+preview/restore; database integrity; notification adapter spike | Prove encrypted local DB/Keystore/backup on physical device; agree P0 security questions |
| 1 | Settings, Dashboard, Tasks, Notes, Calendar, Folders, Links, search, core notifications | Offline create/edit/delete, lock at 60 seconds, migration/restart recovery, TalkBack acceptance |
| 2 | Finance accounts, journal, envelopes, calculator, recurring approvals, goals, reports | Sign off Q-07–15; balance and allocation invariants, overspend warning, rollover and idempotent approval tests |
| 3 | Medication schedules, dose actions, inventory, refill | Sign off Q-16–20; offline reminders, Taken/Skipped/Snooze and stock tests on Android |
| 4 | Vault, generator, Favorites, backup-history/restore UI polish | Step-up and key-security tests; no plaintext leak |
| 5 | Release hardening and private APK installation | Full device regression, recovery drills, permissions review, signed preview/release builds |
| 6 optional | Remote backend/sync only after new product decision | New architecture/security/sync ADR, not implied here |

---

**Document status:** Planning proposal. Paths, input types, detailed method names, and certain policies are intentionally marked `[P]`; no HTTP runtime exists in Android v1. User-approved invariants are retained: fully offline; optional biometrics; 60-second background lock; independent modules with unified Dashboard; overspend only after warning; positive rollover; recurring expenses require approval; medication Taken/Skipped/Snooze; encrypted manual exports with preview/history.
