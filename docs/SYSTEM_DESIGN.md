# SYSTEM_DESIGN.md

**Project:** Personal OS (working title)  
**Document:** System Design and Domain Specification  
**Version:** 1.0, proposed design baseline  
**Date:** 2026-11-21  
**Status:** Design proposal; final sign-off required before implementation  
**Companion:** `TECHNICAL_PLAN.md` (v1.0). This document elaborates its proposed schema; where a ledger refinement is identified, it is explicitly flagged.

## 1. Scope and authoritative decisions

Personal, single-user, Android-first, fully offline-first OS-style mobile app. Phase 1 delivers Dashboard, Tasks, Notes, Calendar and Folders, plus foundation-level local storage, password authentication, optional user-enabled biometric unlock, auto-lock 60 seconds after leaving the app, settings, and secure backup foundations. Phase 2 adds Tarsi-inspired Finance (accounts/wallets, incomes, expenses, envelope budgeting, divider/calculator, recurring approvals and reports); Phase 3 medication schedules, Taken/Skipped/Snoozed history, inventory and refills; Phase 4 Vault, password generator and Favorites; later phases harden the private APK. Modules remain independent, with optional links and a read-only unified Dashboard. UI is inspired by the provided video and Tarsi, not a pixel-perfect clone.

Confirmed finance decisions: overspending **allowed only after warning and explicit user confirmation**; positive unspent envelope funds **roll forward**; recurring expense instances **require approval before posting**. Confirmed backups: manual encrypted export, backup history and restore preview. Product standards: mobile-first, WCAG 2.2 AA design target, SOLID/DRY/KISS, composition, ACID, single source of truth, principle of least privilege and secure defaults.

**Design status legend:** **C** = user-confirmed behavior; **P** = proposed implementation/default needing approval; **D** = deferred module. Do not interpret P items as approved business policy.

## 2. Business workflows: current manual process versus target digitized flow

“Current/manual” describes a plausible non-app baseline for this personal-use product, **not an observed workflow or a claim about the user's existing habits**.

| Domain | Plausible manual/current workflow | Target digitized workflow | Critical control / result |
|---|---|---|---|
| Daily overview | Open separate notes, planner and spending records | Unlock app → Dashboard reads local summaries across enabled modules | Summaries are projections, never independent balances |
| Tasks | Write to-do list and tick items off | Create/edit task → optional checklist/due date → complete → Dashboard refresh | Completion is idempotent, preserve completion timestamp |
| Notes | Keep scattered text documents | Create/edit searchable note → optional folder and task/calendar link → access offline | Explicit save/autosave policy; safe rendering; revision retention P |
| Calendar | Track appointments separately | Create local event, optional reminder and link → reconcile notifications on device | Time-zone-aware schedules; never assume OS notification delivery |
| Folders | Sort items in ad hoc directories | Arrange tasks/notes/events by optional folder membership | Folder deletion must not delete the underlying content |
| Money capture | Write down earnings and purchases | Select account → enter income/expense → assign category/envelope → validate → post atomically | Account and envelope balances recomputed from journal |
| Budget divider | Mentally earmark cash | Select period and available funds → allocate to envelopes → preview → confirm movements | Allocations move budget authority, not physical cash |
| Overspending | Notice after the fact | Show projected shortfall → explicit continue/cancel → post once → show negative envelope remainder | Warning cannot be bypassed by retry or stale UI |
| New budget period | Manually carry remaining categories | Close/reconcile old period → create next period → apply positive rollover once | Unique rollover source prevents duplication |
| Recurring bills | Remember and subtract by hand | Rule generates due occurrence → Pending approval → approve or skip → only approved posts | No silent deductions; unique occurrence and transaction |
| Medication | Set alarms and note doses separately | User enters schedule → offline notification → Taken/Skipped/Snoozed → durable event and stock reconciliation | Reminders do not mark Taken; notification delivery best effort |
| Refill | Check remaining medication manually | Stock ledger computes remaining units → threshold reminder | No clinical dosing or safety advice |
| Vault | Store sensitive data across apps | Unlock or step-up auth → decrypt requested item → re-lock and mask previews | Authenticated encryption; no plaintext secrets in logs |
| Backup/recovery | Export or copy files inconsistently | Choose export → encrypt archive → verify and log → preview validated backup → atomic restore | Restore only after authenticity/schema/storage checks |

### 2.1 Canonical workflow diagrams

**Budget expense with envelope:** `Draft → validate account/currency/amount → calculate projected envelope remainder → [shortfall? warning + explicit confirmation] → BEGIN IMMEDIATE transaction → insert financial_transaction + signed ledger entries + splits → assert balance/split invariants → COMMIT → invalidate finance queries → refresh Dashboard`.

**Recurring charge:** `Schedule rule → materialize uniquely keyed occurrence(Pending) → local notification → user Approves or Skips → [Approve] one atomic posted expense/ledger/splits transaction; [Skip] no money impact`. A missed notification does not auto-approve.

**Medication dose:** `Schedule definition → deterministic occurrence → notification → Taken/Skipped/Snoozed → append dose_event → update occurrence resolution → [Taken] optionally append stock consumption in same transaction → reconcile pending notification job`. Repeated taps must not consume inventory twice.

**Restore:** `Select encrypted archive → verify format/authenticated decryption → inspect manifest and migration compatibility → show contents/date/conflicts → explicitly confirm → stage encrypted DB/files → atomic swap or rollback → reopen/unlock → verify foreign keys and integrity → record result`.

## 3. Runtime and tech stack

| Layer | Technology | Responsibility / policy |
|---|---|---|
| Android UI | React Native, Expo Development Builds, TypeScript | Mobile-first screens; Android physical-device validation; native modules allowed |
| Routing | Expo Router | Route groups, authentication gates, deep-link validation |
| Components | Shared accessible React Native components (optional NativeWind/Reusables after evaluation) | Design tokens, safe areas, touch targets, screen-reader semantics |
| UI state | Zustand | Ephemeral view state only: selected tab, modal, draft and unlock state |
| Local data access | Repository interfaces + SQLite query layer | SQLite is authoritative, writes only through use cases |
| Secure DB | SQLCipher-enabled SQLite native integration, subject to Phase 0 build spike | Encrypted at rest; foreign keys, transactional mutations, migrations |
| Secrets/keys | Android Keystore-backed secure native storage; audited password KDF and AEAD | DB key provisioning, optional biometric-wrapped unlock, Vault/backup keys |
| Notifications | Expo Notifications + necessary Android native integration, verified in dev build | Persist scheduling intent and reconcile OS jobs |
| Validation | Zod and domain validators | Parse boundaries, consistent constraints, no implicit currency conversions |
| Testing | Jest/Vitest (pure domain), React Native Testing Library, SQLite integration tests, Maestro/Detox device tests | Domain, migrations, accessibility, offline/interruptions |
| Backend | **None in initial deployment** | No API, cloud database, user account or online dependency |
| Optional future backend | Python + FastAPI (not deployed) | Only for separately approved cloud/sync capabilities; never required for offline workflows |

### 3.1 System boundaries

```text
Android UI / Expo Router
    ↓ commands and subscriptions
Feature use cases (task, finance, medication, vault, backup)
    ↓ repositories and domain services
Transactional local SQLite (SQLCipher) ← migrations / local query projections
    ↑                            ↘
Shared read models                 app-private encrypted attachments
    ↑
Dashboard / lists / reports

Android Keystore → wraps unlock key material, not stored in locked DB alone
Android notification scheduler ← durable notification_jobs / reconciliation
Manual user-selected file → encrypted export / verified restore

External API: NONE in v1
```

No caching layer may override committed SQLite state. Do not use a remote-query client merely for local reads. A narrowly scoped query subscription/invalidation mechanism is sufficient. If React Query/TanStack Query is added later for local async queries, its cache remains disposable and invalidated by committed repository writes.

## 4. Data model conventions and integrity contract

1. Every primary record uses a locally generated `TEXT` ID (choose UUIDv7 **or** ULID consistently in Phase 0), `created_at INTEGER NOT NULL`, `updated_at INTEGER NOT NULL`; records requiring recoverable deletion add `deleted_at INTEGER NULL`. Junctions/events are append-only unless specifically mutable.
2. SQLite types use `TEXT`, `INTEGER`, `BLOB`. Timestamps suffixed `_at` are UTC epoch **milliseconds**; date-only values are ISO `YYYY-MM-DD`; scheduled civil time uses IANA time zone. `INTEGER` boolean requires `CHECK (x IN (0,1))`.
3. Money is signed or positive 64-bit integer **minor currency units**, with `currency_code TEXT` (ISO 4217). No binary floating point money. No FX or cross-currency posting in v1. Check bounds in app (SQLite integer overflow defense).
4. `FOREIGN KEY` enforcement must be enabled **per connection**. `PRAGMA integrity_check`, `PRAGMA foreign_key_check`, migration checksum and controlled WAL checkpoints are part of integrity verification.
5. All writes use repository methods called from a domain use case. Multi-row financial, approval, rollover, medication consumption and restore changes use transactions. Serialize competing writes, use a bounded busy timeout and idempotency keys.
6. Restrict user-controlled enumeration values with SQLite `CHECK` and domain validation. Avoid personally identifying payloads in analytics, notifications, audit metadata or backups' unencrypted manifest.
7. Polymorphic target references (`target_type`, `target_id`) cannot be native SQLite foreign keys. Constrain allowed types in schema, validate record existence within write transaction, and check for orphan references after migration/restore.
8. All entity schemas below are **logical SQL contracts**, expanded from the entity inventory in `TECHNICAL_PLAN.md`. The finance ledger adds a `ledger_entries` table, which is the proposed Phase 2 refinement. Detailed executable migrations are a subsequent implementation artifact.

### 4.1 Schema notation

`PK` primary key; `FK(table.column)` foreign key; `UQ` unique; `NN` NOT NULL; `?` nullable. `BASE` = `id TEXT PK NN, created_at INTEGER NN, updated_at INTEGER NN, deleted_at INTEGER?`; `EVENT` = `id TEXT PK NN, created_at INTEGER NN` when explicitly used. All unnamed columns are NN unless suffixed `?`. Indexes listed in §4.7. Deletion policies in §4.8. SQLite foreign key and `CHECK` constraints must be implemented in migration SQL, not documentation alone.

### 4.2 Identity, settings, maintenance and attachment tables

| Table | Columns and physical SQLite types | Constraints and relationships |
|---|---|---|
| `auth_profile` | `id TEXT PK`, `password_verifier BLOB`, `password_kdf TEXT`, `password_kdf_params TEXT`, `password_salt BLOB`, `wrapped_db_key BLOB?`, `biometric_enabled INTEGER`, `created_at INTEGER`, `updated_at INTEGER` | Single locally fixed profile (`CHECK(id='local')` proposed). Biometrics boolean. **Provision DB unlock envelope outside locked DB** to avoid circular key access. `wrapped_db_key` may be dropped from final migration if redundant. |
| `auth_security_events` | `id TEXT PK`, `event_type TEXT`, `occurred_at INTEGER`, `result TEXT`, `metadata_json TEXT?` | Redacted and bounded retention. No password, keys, or Vault contents. |
| `app_settings` | `key TEXT PK`, `value_json TEXT`, `updated_at INTEGER` | Allowlisted keys and typed values; lock timeout fixed to 60 s unless later changed by user requirement. |
| `schema_migrations` | `version INTEGER PK`, `name TEXT`, `checksum TEXT`, `applied_at INTEGER` | Unique forward migration versions; checksum immutability. |
| `backup_history` | `BASE`, `format_version INTEGER`, `created_for_schema INTEGER`, `display_name TEXT`, `destination_label TEXT?`, `result TEXT`, `file_size_bytes INTEGER?`, `file_sha256 TEXT?`, `completed_at INTEGER?` | Metadata only; result `started/succeeded/failed`; never store passphrase. |
| `restore_history` | `BASE`, `backup_hash TEXT`, `format_version INTEGER`, `result TEXT`, `restored_at INTEGER?`, `failure_code TEXT?` | `result=previewed/succeeded/failed/cancelled`; no unencrypted backup content. |
| `notification_jobs` | `BASE`, `owner_type TEXT`, `owner_id TEXT`, `kind TEXT`, `fire_at INTEGER`, `timezone TEXT`, `payload_ref TEXT?`, `os_notification_id TEXT?`, `state TEXT`, `generation INTEGER` | `owner_type` allowlist `calendar_event/medication_schedule/dose_occurrence/recurring_occurrence/refill_rule/task`; owner is validated app-side. `state=pending/scheduled/fired/cancelled/failed`. |
| `attachments` | `BASE`, `display_name TEXT`, `mime_type TEXT`, `size_bytes INTEGER`, `encrypted_local_uri TEXT`, `content_sha256 TEXT`, `encryption_version INTEGER` | `size_bytes>=0`; URI must be private app storage; AEAD encrypted file. |
| `attachment_links` | `id TEXT PK`, `attachment_id TEXT FK(attachments.id)`, `target_type TEXT`, `target_id TEXT`, `created_at INTEGER` | `UQ(attachment_id,target_type,target_id)`; allowlisted target types and app-side existence validation. |

**Key bootstrap rule:** SQLCipher cannot read `auth_profile` until it has the database key. The wrapped key (and any salt/metadata essential to unlock) must be in a separate device-protected envelope. A user-entered password and, if opted in, a Keystore-backed biometric key path independently unwrap the **same database key**. Disabling biometrics invalidates only the biometric wrapper, not password access. No insecure reset/recovery bypass.

### 4.3 Productivity and organization tables

| Table | Columns and physical SQLite types | Constraints and relationships |
|---|---|---|
| `tasks` | `BASE`, `title TEXT`, `description TEXT?`, `status TEXT`, `priority INTEGER`, `due_at INTEGER?`, `due_timezone TEXT?`, `completed_at INTEGER?`, `sort_order INTEGER`, `parent_task_id TEXT? FK(tasks.id)` | `status=open/in_progress/done/archived`; no self-parent or ancestor cycle; completion timestamp agrees with status. |
| `task_checklist_items` | `BASE`, `task_id TEXT FK(tasks.id)`, `label TEXT`, `is_done INTEGER`, `sort_order INTEGER` | Boolean `is_done`; no empty labels after trim. |
| `notes` | `BASE`, `title TEXT`, `body TEXT`, `format TEXT`, `is_pinned INTEGER`, `last_edited_at INTEGER` | `format=markdown/plain`, boolean pin; sanitize rendered Markdown. |
| `note_revisions` | `id TEXT PK`, `note_id TEXT FK(notes.id)`, `body TEXT`, `title TEXT`, `captured_at INTEGER` | P: bounded revisions, retention and encrypted backup inclusion to be approved. |
| `calendar_events` | `BASE`, `title TEXT`, `description TEXT?`, `start_at INTEGER`, `end_at INTEGER`, `timezone TEXT`, `all_day INTEGER`, `location_text TEXT?`, `recurrence_rule TEXT?` | `end_at>=start_at`; boolean all-day; recursion validated and bounded. |
| `event_reminders` | `BASE`, `event_id TEXT FK(calendar_events.id)`, `offset_minutes INTEGER`, `enabled INTEGER` | P: `offset_minutes>=0`; boolean enabled. Durable reminder definition precedes OS scheduling. |
| `folders` | `BASE`, `name TEXT`, `parent_folder_id TEXT? FK(folders.id)`, `sort_order INTEGER`, `color_token TEXT?` | No self/ancestor cycle; parent change transactional. |
| `folder_memberships` | `id TEXT PK`, `folder_id TEXT FK(folders.id)`, `target_type TEXT`, `target_id TEXT`, `sort_order INTEGER`, `created_at INTEGER` | `UQ(folder_id,target_type,target_id)`; target allowlist, existence app-side. |
| `record_links` | `id TEXT PK`, `source_type TEXT`, `source_id TEXT`, `target_type TEXT`, `target_id TEXT`, `relation TEXT`, `created_at INTEGER` | `UQ(source_type,source_id,target_type,target_id,relation)`; allowed target/source pairs, no unintended content cascade. |
| `favorites` | `BASE`, `target_type TEXT`, `target_id TEXT`, `sort_order INTEGER` | `UQ(target_type,target_id)` for live logical favorites. Vault previews masked when locked. |

### 4.4 Finance tables

**Refinement versus `TECHNICAL_PLAN.md`:** Keep `financial_transactions` as the transaction header but add `ledger_entries` as the canonical journal of signed account movement. A transfer then has two entries, one negative and one positive, with zero net sum for the same currency. This is a **proposed design improvement**, to be approved at the Finance design gate. Account balance derives from ledger entries, never from editable balance fields. `opening_balance_minor` is immutable initialization metadata, counted once in the derived balance; alternatively Phase 2 may migrate opening balance to an opening transaction, but never both.

| Table | Columns and physical SQLite types | Constraints and relationships |
|---|---|---|
| `financial_accounts` | `BASE`, `name TEXT`, `account_type TEXT`, `currency_code TEXT`, `opening_balance_minor INTEGER`, `is_archived INTEGER`, `sort_order INTEGER` | `account_type=cash/bank/ewallet/other`; `currency_code` ISO 4217; archive not physical delete. |
| `financial_categories` | `BASE`, `name TEXT`, `kind TEXT`, `parent_category_id TEXT? FK(financial_categories.id)`, `color_token TEXT?`, `sort_order INTEGER` | `kind=income/expense`; tree acyclic; parent and child same kind. |
| `financial_transactions` | `BASE`, `account_id TEXT FK(financial_accounts.id)`, `counterparty_account_id TEXT? FK(financial_accounts.id)`, `transaction_type TEXT`, `status TEXT`, `amount_minor INTEGER`, `currency_code TEXT`, `occurred_at INTEGER`, `memo TEXT?`, `merchant TEXT?`, `source_kind TEXT`, `source_ref TEXT?`, `idempotency_key TEXT` | `transaction_type=income/expense/transfer/adjustment`; `status=posted/voided`; `amount_minor>0`; unique idempotency. Header account and counterparty align with ledger; immutable posted history with reversal, not overwrite. `account_id` is the primary UI account; `counterparty_account_id` required for transfer only. |
| `ledger_entries` **(new, P)** | `id TEXT PK`, `transaction_id TEXT FK(financial_transactions.id)`, `account_id TEXT FK(financial_accounts.id)`, `signed_amount_minor INTEGER`, `currency_code TEXT`, `created_at INTEGER` | `signed_amount_minor != 0`. Entry signs: expense negative, income positive, transfer negative from source plus positive to target; unique `(transaction_id,account_id)` for v1 single-entry-per-account transaction. `transaction_id` indexed. |
| `transaction_splits` | `id TEXT PK`, `transaction_id TEXT FK(financial_transactions.id)`, `category_id TEXT? FK(financial_categories.id)`, `envelope_period_id TEXT? FK(envelope_periods.id)`, `amount_minor INTEGER`, `memo TEXT?`, `sort_order INTEGER` | `amount_minor>0`; expense/income split amounts sum to header total; envelope only for expense; category kind matches transaction. |
| `budget_periods` | `BASE`, `label TEXT`, `start_date TEXT`, `end_date TEXT`, `currency_code TEXT`, `status TEXT` | `status=open/closed`, `start_date<=end_date`; `UQ(start_date,end_date,currency_code)` and prohibit overlap per currency via transactional predicate. |
| `budget_envelopes` | `BASE`, `name TEXT`, `currency_code TEXT`, `category_id TEXT? FK(financial_categories.id)`, `color_token TEXT?`, `is_archived INTEGER`, `sort_order INTEGER` | Category if present must be expense kind; envelope and period currencies must match. |
| `envelope_periods` | `BASE`, `envelope_id TEXT FK(budget_envelopes.id)`, `budget_period_id TEXT FK(budget_periods.id)`, `opening_rollover_minor INTEGER` | `UQ(envelope_id,budget_period_id)`; P: opening rollover nonnegative; deficit separate treatment unresolved; rollover creation exactly once. |
| `envelope_movements` | `id TEXT PK`, `envelope_period_id TEXT FK(envelope_periods.id)`, `movement_type TEXT`, `amount_minor INTEGER`, `occurred_at INTEGER`, `source_id TEXT?`, `transfer_group_id TEXT?`, `memo TEXT?`, `idempotency_key TEXT` | `movement_type=allocate/release/transfer_in/transfer_out/adjustment`; signed nonzero amount; enforce sign rules and paired transfer sum zero per group; unique idempotency key. |
| `recurring_rules` | `BASE`, `name TEXT`, `account_id TEXT FK(financial_accounts.id)`, `category_id TEXT? FK(financial_categories.id)`, `envelope_id TEXT? FK(budget_envelopes.id)`, `transaction_type TEXT`, `amount_minor INTEGER`, `currency_code TEXT`, `schedule_rule TEXT`, `timezone TEXT`, `next_due_at INTEGER?`, `is_active INTEGER`, `approval_required INTEGER` | `transaction_type=income/expense`, positive amount, boolean flags; **expense approval_required=1** always in v1. |
| `recurring_occurrences` | `BASE`, `recurring_rule_id TEXT FK(recurring_rules.id)`, `due_at INTEGER`, `status TEXT`, `approved_at INTEGER?`, `posted_transaction_id TEXT? FK(financial_transactions.id)` | `status=pending/approved/skipped/cancelled`; `UQ(recurring_rule_id,due_at)`; `UQ(posted_transaction_id)` when nonnull; approved requires transaction, skip does not. |
| `savings_goals` | `BASE`, `name TEXT`, `target_minor INTEGER`, `currency_code TEXT`, `target_date TEXT?`, `status TEXT`, `linked_envelope_id TEXT? FK(budget_envelopes.id)` | `target_minor>0`; `status=active/completed/archived`; do not count goals as extra assets. |
| `goal_movements` | `id TEXT PK`, `goal_id TEXT FK(savings_goals.id)`, `amount_minor INTEGER`, `occurred_at INTEGER`, `note TEXT?`, `source_envelope_movement_id TEXT? FK(envelope_movements.id)` | Signed nonzero movement; goals represent a tagged subset/allocation, never duplicate bank balance. |

**Posting matrix and projection contract (P):**

| Operation | Ledger entries | Split treatment | Account asset total effect | Envelope effect |
|---|---|---|---|---|
| Income `+A` | `+A` on destination account | Income category splits sum to A | `+A` | None until explicitly allocated |
| Expense `A` | `-A` on source account | Expense splits sum to A | `-A` | Budgeted envelope split increases spent |
| Transfer `A` | `-A` source, `+A` target | No income/expense category split | `0` | None |
| Allocation `A` | No ledger entry | No expense split | `0` | `+A` movement to envelope |
| Envelope-to-envelope `A` | No ledger entry | No expense split | `0` | `-A` and `+A` paired movements |
| Recurring pending/skip | No ledger entry | No posted split | `0` | `0` |
| Recurring approve | Same entries as corresponding posted transaction | Exactly once | Based on posted type | Based on expense split |
| Reversal | New compensating transaction/entries, linked by source reference | Negative/reversing split representation **requires final model decision** | Net correction | Consistent adjustment |

**Important schema gap to close before Phase 2:** With positive-only `transaction_splits.amount_minor`, a reversal needs a defined sign/direction model. Proposed approach: immutable compensation transactions carrying `source_kind='reversal'`, signed reversal entries and signed reversing splits (requires changing split CHECK), or an explicit `reverses_transaction_id` column with projection rules. This is recorded in §8, not silently solved.

Projections, in integer minor units:

```text
account_balance(account) = opening_balance_minor + SUM(ledger_entries.signed_amount_minor for posted, non-voided transactions)
envelope_spent(period) = SUM(positive budgeted expense splits of posted transactions, net of approved corrections)
envelope_available = opening_rollover_minor + SUM(envelope_movements.amount_minor) - envelope_spent
unallocated = SUM(eligible account balances) - SUM(current reserved envelope commitments)
```

Global `unallocated` requires an approved eligible-account and deficit/goal policy. It is **not** safe to compute by naively subtracting all historical allocations or by combining currencies. “Budget remaining” and “actual cash balance” must have separate labels in UI.

### 4.5 Medication and notification-domain tables

| Table | Columns and physical SQLite types | Constraints and relationships |
|---|---|---|
| `medications` | `BASE`, `display_name TEXT`, `form TEXT?`, `strength_label TEXT?`, `instructions TEXT?`, `is_active INTEGER`, `notes TEXT?` | User-supplied medication details, no clinical assertions; boolean active. |
| `medication_schedules` | `BASE`, `medication_id TEXT FK(medications.id)`, `dose_label TEXT`, `schedule_rule TEXT`, `timezone TEXT`, `start_date TEXT`, `end_date TEXT?`, `is_active INTEGER`, `reminder_lead_minutes INTEGER` | End >= start; boolean active; rule must be parseable and bounded; P grace and DST policies. |
| `dose_occurrences` | `BASE`, `schedule_id TEXT FK(medication_schedules.id)`, `scheduled_at INTEGER`, `status TEXT`, `resolved_at INTEGER?` | `status=scheduled/taken/skipped/missed`; `UQ(schedule_id,scheduled_at)`; final statuses require resolved_at. |
| `dose_events` | `id TEXT PK`, `occurrence_id TEXT FK(dose_occurrences.id)`, `action TEXT`, `acted_at INTEGER`, `snooze_until INTEGER?`, `notes TEXT?`, `idempotency_key TEXT` | `action=taken/skipped/snoozed/corrected`; unique idempotency; Taken and Skipped mutually exclusive final state without explicit correction. |
| `medication_stock_movements` | `id TEXT PK`, `medication_id TEXT FK(medications.id)`, `change_units INTEGER`, `movement_type TEXT`, `dose_event_id TEXT? FK(dose_events.id)`, `occurred_at INTEGER`, `note TEXT?` | `movement_type=restock/consumed/correction/discarded`; signed nonzero; consumption references Taken event and is unique per consumption event. **Dose-to-stock unit conversion unresolved**. |
| `refill_rules` | `BASE`, `medication_id TEXT FK(medications.id)`, `threshold_units INTEGER`, `lead_days INTEGER?`, `enabled INTEGER`, `preferred_reminder_time TEXT?` | `UQ(medication_id)`; nonnegative threshold, boolean enabled; reminder advisory only. |

No automatic stock reduction when an alert fires, is snoozed, or is marked skipped/missed. Stock reduction on confirmed Taken must be atomic with dose-event resolution and idempotent. Exact-alarm guarantees are not promised because of Android policy and force-stop limitations.

### 4.6 Vault tables

| Table | Columns and physical SQLite types | Constraints and relationships |
|---|---|---|
| `vault_items` | `BASE`, `item_type TEXT`, `title_ciphertext BLOB`, `payload_ciphertext BLOB`, `nonce BLOB`, `key_version INTEGER`, `is_favorite INTEGER` | `item_type=login/secure_note/card/other`; authenticated record-level encryption, if native integration supports it safely; nonce uniqueness under key; boolean favorite. |
| `vault_item_versions` | `id TEXT PK`, `vault_item_id TEXT FK(vault_items.id)`, `payload_ciphertext BLOB`, `nonce BLOB`, `key_version INTEGER`, `created_at INTEGER` | Optional bounded encrypted versions, no plaintext indexing or logs. |

Password generator is an algorithm/use case, **not a persistent table**. Generated passwords persist only after explicit Vault save.

### 4.7 Required indexes and uniqueness

The following is the **minimum index register** for planned migrations. SQLite implicitly indexes primary keys and unique constraints; `CREATE INDEX` entries are specified for other access paths. Use partial indexes `WHERE deleted_at IS NULL` when filtering active records. Individual migration names are implementation details.

| Table | Unique / FK indexes | Read/search indexes |
|---|---|---|
| `auth_profile`, `app_settings`, `schema_migrations` | PKs as above | None |
| `auth_security_events` | PK | `(occurred_at DESC)` |
| `backup_history`, `restore_history` | PK | `(created_at DESC)`; `restore_history(backup_hash)` |
| `notification_jobs` | PK | `(state,fire_at)`; `(owner_type,owner_id)`; `(os_notification_id)` nonunique |
| `attachments`, `attachment_links` | PK; `UQ(attachment_id,target_type,target_id)` | `attachment_links(target_type,target_id)`; `attachments(deleted_at)` |
| `tasks` | PK; `(parent_task_id)` | `(status,due_at)` active; `(sort_order)` |
| `task_checklist_items` | PK; `(task_id)` | `(task_id,sort_order)` |
| `notes`, `note_revisions` | PK; `(note_id)` on revisions | `notes(last_edited_at DESC)`; `notes(is_pinned,last_edited_at)` active; FTS only if security review approves |
| `calendar_events`, `event_reminders` | PK; `(event_id)` on reminders | `calendar_events(start_at,end_at)` active; `event_reminders(enabled)` |
| `folders`, `folder_memberships` | PK; `UQ(folder_id,target_type,target_id)` | `folders(parent_folder_id,sort_order)`; `folder_memberships(target_type,target_id)` |
| `record_links`, `favorites` | PK; relationship UQs above | `record_links(target_type,target_id)`; `favorites(sort_order)` active |
| `financial_accounts`, `financial_categories` | PK; `(parent_category_id)` | `(is_archived,sort_order)` accounts; `(kind,parent_category_id)` categories |
| `financial_transactions` | PK; `UQ(idempotency_key)` | `(occurred_at DESC)`; `(account_id,occurred_at DESC)`; `(status,transaction_type)`; `(source_kind,source_ref)` |
| `ledger_entries` | PK; `UQ(transaction_id,account_id)` P | `(account_id,created_at)`; `(transaction_id)` |
| `transaction_splits` | PK; `(transaction_id)` | `(envelope_period_id)`; `(category_id)` |
| `budget_periods`, `budget_envelopes` | PK; `UQ(start_date,end_date,currency_code)` periods | `(currency_code,start_date)`; `(currency_code,is_archived)` envelopes |
| `envelope_periods` | PK; `UQ(envelope_id,budget_period_id)` | `(budget_period_id)` |
| `envelope_movements` | PK; `UQ(idempotency_key)` | `(envelope_period_id,occurred_at)`; `(transfer_group_id)` |
| `recurring_rules`, `recurring_occurrences` | PK; `UQ(recurring_rule_id,due_at)`; `UQ(posted_transaction_id)` | `recurring_rules(is_active,next_due_at)`; `recurring_occurrences(status,due_at)` |
| `savings_goals`, `goal_movements` | PK | `savings_goals(status,target_date)`; `goal_movements(goal_id,occurred_at)` |
| `medications`, `medication_schedules` | PK; `(medication_id)` schedules | `medications(is_active)`; `medication_schedules(is_active,start_date)` |
| `dose_occurrences`, `dose_events` | PK; `UQ(schedule_id,scheduled_at)`; `UQ(dose_events.idempotency_key)` | `dose_occurrences(status,scheduled_at)`; `dose_events(occurrence_id,acted_at)` |
| `medication_stock_movements`, `refill_rules` | PK; `UQ(refill_rules.medication_id)`; partial `UQ(dose_event_id)` where nonnull | `medication_stock_movements(medication_id,occurred_at)` |
| `vault_items`, `vault_item_versions` | PK | `vault_items(item_type,updated_at)`; `vault_item_versions(vault_item_id,created_at)` |

For active-only uniqueness of favorites and polymorphic links, choose whether soft-deleted rows retain uniqueness or release it by using a `WHERE deleted_at IS NULL` unique index. Tests must cover delete/recreate behavior. Index selection must be validated with `EXPLAIN QUERY PLAN` on realistic dataset sizes.

### 4.8 Foreign key deletion policy

- `ON DELETE RESTRICT` for financial journal → accounts, transactions → splits/ledger, approved recurring occurrence → transaction, dose history → schedules, stock movement → medicine and Vault versions → item until explicit purge workflow is approved. Preserve audit and financial evidence.
- `ON DELETE CASCADE` only for structurally dependent **nonhistorical** children such as task checklist items upon an explicitly authorized hard purge of the parent. Soft delete normally leaves rows intact.
- `ON DELETE SET NULL` for optional pointers where safe, e.g., `tasks.parent_task_id`, `folders.parent_folder_id`, `savings_goals.linked_envelope_id`, only if UX supports detachment. Avoid automatic hard deletes of linked independent records.
- Polymorphic reference tables do not have native FKs to targets: transactional validation and orphan cleanup on target deletion are mandatory. A deleted Note must not delete a linked Task, Calendar event, or folder.
- For bidirectional `recurring_occurrences.posted_transaction_id` and `financial_transactions.source_ref` references, only the former is an actual FK; `source_ref` is a typed external/idempotent source label. No cascade back into posted finance records.

## 5. Domain rules, invariants, edge cases

### 5.1 Identity and session

| Rule / invariant | Handling |
|---|---|
| Password mandatory for initial enrollment (C) | Derive secure key via approved KDF; no plaintext password or static hardcoded key. |
| Biometric optional, user chooses to enable (C) | Check device enrollment/hardware before offering; password remains usable after cancel/unavailability. |
| Lock after 60 seconds outside app (C) | Persist app-background timestamp in protected local session metadata; if elapsed >= 60 s on foreground, mask UI and require unlock. Lock on process restart by default (P). |
| Clock manipulation/background timing | Use monotonic duration while process survives; conservative lock if process was killed, timestamp invalid, or clock moved unexpectedly. |
| Multiple failed attempts | Rate-limit locally, avoid destructive wipe; exact cooldown schedule P. |
| Device biometrics changed | Invalidate affected biometric wrapper when platform signals invalidation; password recovery remains available. |

### 5.2 Productivity

- Independent modules with optional links (C). Folder membership and Favorites are references, not ownership. Removing a link preserves both endpoints.
- No folder or task-parent cycles. Detect by ancestor traversal within a transaction before commit. Prevent moving a folder under itself or its descendants.
- Task completion must commit status and timestamp together. Repeated completion command returns existing result rather than duplicating effects.
- Calendar start/end time and time zone validated. All-day entries use selected civil date; recurring series expand only in a bounded horizon. Editing recurring series behavior is P.
- Autosave conflicts on one device: version/updated_at compare or serialized writes; reject/merge stale draft by explicit policy. Notes never silently overwrite newer content.
- Accessibility: labeled controls, ≥44×44 dp touch target preferred, scalable text, sufficient contrast, no information conveyed only by color, clear destructive action confirmations.

### 5.3 Finance

- Account balance is computed from immutable opening balance and posted ledger entries. Envelope availability is computed from allocations, rollover and posted expense splits. These are different quantities.
- A posted expense consumes account funds and budget envelope availability **once**. Splits must sum to transaction total and match account currency. A transfer must be balanced (net zero) and same-currency in v1.
- Overspending is **permitted only after explicit warning** showing expected negative remainder (C). Warning acknowledgement must be included in the posting command; recompute projected balance in the write transaction to prevent stale-UI bypass (P implementation).
- Positive unspent envelope balance carries to next period (C). Require unique `(envelope_id,budget_period_id)` and idempotent rollover source. Whether negatives carry as negative, remain prior-period deficits, or are settled first remains P.
- Due recurring expenses create Pending occurrences, not posted expenses. `Approve` creates exactly one transaction and changes occurrence status in the same transaction; `Skip` creates no ledger entries. No background auto-approval.
- Account insufficient funds: warn vs hard block is **not defined** by the overspending decision, which applies to envelope allocation. Record as open policy. Do not conflate negative envelope with negative physical account.
- Edits of posted transactions require a correction/reversal strategy rather than destructive mutations. Void semantics and signed reversing splits require sign-off.
- Budget divider must preview every envelope allocation and confirm a single atomic movement batch; do not multiply wallet balance by reallocation.
- Report totals are recomputable and never independently authoritative. For currencies that differ, show separated totals, not inaccurate global sums.
- Prevent duplicated transaction submissions by durable idempotency key and disable/reconcile UI submit while transaction is pending.

### 5.4 Medication

- Notifications fire locally where OS permits, including offline. Neither app nor user should be told that delivery is guaranteed after force-stop, permission revocation, Do Not Disturb or exact-alarm restriction.
- Only a user-confirmed **Taken** action consumes stock, and consumption is idempotent. Skipped, snoozed, missed and mere notification delivery consume zero stock.
- `Snooze` logs an event and reschedules; it does not finalize an occurrence. `Taken` and `Skipped` finalize, except a separately logged correction workflow.
- Reconcile dose occurrence uniqueness by `(schedule_id,scheduled_at)` on reboot, app resume, time-zone change or schedule edit; do not duplicate history.
- Inventory must define stock unit and dose conversion before enabling automatic decrement. Stock can go negative only under an approved manual correction policy; threshold reminders give no medical advice.
- Late dose, missed-dose grace window, DST overlap/gap and schedule editing after historical doses are unresolved, listed in §8.

### 5.5 Backup and restore

- Backup output is a **versioned, authenticated encrypted archive** containing the DB, eligible encrypted attachments and a minimal authenticated manifest; use a separate export passphrase derived key. Do not rely on file extension or unkeyed checksum for authenticity.
- Export from a consistent snapshot: coordinate WAL/database backup and attachments, verify manifest against payload, then mark history success. Interrupted exports are not usable by default.
- Restore preview requires successful decryption and authentication, schema version compatibility, file integrity, available storage and summary counts. No replacement before explicit confirmation.
- Stage and validate fully, then swap atomically where filesystem permits, with a recoverable old-copy checkpoint. On power loss/mid-restore failure, current data must remain usable or rollback must complete safely.
- Wrong backup passphrase yields safe failure, no overwrite. Export passphrase is never stored or logged. Recovery after forgotten app password is bounded by what the approved encryption/recovery model allows.
- Backup history tracks metadata and outcomes; the list does **not** imply that deleted external files are still available. Restore preview masks Vault contents.

## 6. Security and consistency: explicit control mapping

| Asset/operation | Threat or failure | PoLP / security control | ACID / consistency control | Verification |
|---|---|---|---|---|
| Local DB | Lost/stolen phone, database copying | SQLCipher, key protected by OS and password path; avoid app-level plaintext dumps | Single transactional writer for multi-table changes; `foreign_keys=ON` | Device extraction attempt; integrity checks |
| App session | Shoulder surfing, background previews | 60 s lock, mask Android recents, sensitive screen protections, optional biometric | On resume query fresh committed state | Background/restart/device lock E2E |
| Android permissions | Overcollection | No contacts/location/internet permission unless a feature requires it; notifications only when needed; scoped file picker | Permission denied returns safe state | Manifest and denial tests |
| Finance posting | Partial update, duplicated payment | Authenticated local session, explicit overspend confirmation; no unrestricted external endpoints | ACID transaction for transaction + ledger + splits; unique idempotency | Crash/retry/concurrency tests |
| Transfer | Money created or lost | Validate source/target ownership and currency | Paired signed entries sum to zero before commit | Property-based ledger tests |
| Envelope rollover | Double credit | No arbitrary direct balance edits | Unique period envelope + rollover marker, transaction | Repeated close/open and restart tests |
| Recurring approval | Silent deduction or duplicate | Require user approval, notification minimal content | Occurrence status and posted transaction commit together | Double-tap, process kill, skipped tests |
| Dose marking | Duplicate consumption | No unneeded health data sharing; protect lock-screen details | Dose event + status + stock movement atomic/idempotent | Repeated Taken, correction tests |
| Local notifications | Sensitive content on lock screen | Generic lock-screen text by default; user controls notifications | DB job intent plus OS scheduling reconciliation | Notification permission/reboot tests |
| Vault secrets | Clipboard leakage, injection, plaintext | Step-up auth, AEAD per record, clear sensitive UI when locked, no secrets in logging | Versioned encrypted records with transactional metadata | Cryptography review, copy/paste tests |
| Backup/restore | Tampered archive, partial replacement | User-chosen destination; AEAD passphrase encryption; minimal manifest; no backup credentials retained | Snapshot, authenticated preview, staged atomic replacement | Tamper/wrong key/corruption/power-loss tests |
| Attachments | Unauthorized file reads | App-private encrypted storage and scoped picker | Record/attachment link changes transactional; garbage-collect only unreferenced blobs | URI and delete/restore tests |
| Migrations | Schema drift, orphan keys | Signed app package, least-privilege file access | Transactional migration where supported, checksum and FK verification | Upgrade matrix / rollback tests |

**Crypto implementation gate:** Expo SecureStore by itself is not proof of SQLCipher integration, robust password-derived DB key recovery, or authenticated export. Before product features, demonstrate key bootstrap, optional biometric enable/disable, process death, password unlock, and backup restore on the actual Android development build. Do not use Expo Go as proof that required native modules work.

**ACID interpretation:** Atomicity/consistency/isolation/durability apply to the SQLite transaction boundary, not external OS notifications or filesystem replacement. Use an intent-and-reconciliation pattern for those external effects. Notification scheduling is eventually reconciled, not part of a distributed transaction.

## 7. State, read models, caching and operational behavior

| Concern | Design |
|---|---|
| Authoritative persistence | Encrypted SQLite data, with app-private encrypted attachment blobs; key envelopes protected separately |
| Ephemeral state | Zustand stores current screen, draft form inputs, modal state, unlock/session flags, filters; never persistent monetary balances as competing truth |
| Writes | UI action → validated TypeScript command → domain use case → repository `BEGIN IMMEDIATE` → constraints/invariants → commit → scoped invalidation → UI query refresh |
| Reads | Repository queries → feature read model → Dashboard composition. Pagination and indexed date/status filters for large histories |
| Caching | Optional short-lived in-memory projections keyed by query and data version; invalidate after commit, unlock, restore or migration. No remote API cache in v1 |
| Notifications | `notification_jobs` stores intent; scheduler is an OS side effect; reconcile on startup/resume/boot where supported |
| Failures | Rollback transaction, retain user draft, show actionable message. Log sanitized error code only |
| Offline | All core actions work without internet. OS-level clock and notification conditions remain subject to Android behavior |
| Data refresh | No polling a server. Query subscriptions/explicit invalidation after local mutation; invalidate all on restore |
| Search | Local indexed search; no plaintext Vault search index. Consider SQLite FTS only after encryption/retention review |

### 7.1 Suggested read-model contracts (not tables)

- `DashboardSummary`: today's open/due tasks, next events, selected account balance per currency, current-envelope availability, due recurring approval count, upcoming medication reminders (only installed modules participate).
- `EnvelopeCard`: allocated, spent, rollover, remaining, overspent flag, period and currency.
- `AccountCard`: account type, currency and derived balance.
- `MedicationToday`: scheduled occurrence, resolution state, next reminder and stock warning, masked while locked.
- `BackupPreview`: version, creation time, counts by module, compatibility, attachment count, integrity status, confirmation requirements. No secret values in preview.

## 8. Unresolved business/domain questions and decision owners

These are genuine **open questions**, not retroactive changes to user-approved behavior. Unless stated otherwise, owner is the product owner (user), advised by the architect. Priority **P0** is needed before foundation freeze, **P2** before Finance, **P3** before Medication and **P4** before Vault.

| ID | Question | Proposed safe default (not approved) | Required by | Impact if unresolved |
|---|---|---|---|---|
| Q-01 | What happens if the app password is forgotten? Is backup-passphrase-based recovery sufficient? | No bypass, restore only from valid export/recovery secret | P0 | Lockout/crypto key model |
| Q-02 | How many failed unlock attempts and what lockout schedule? | Progressive local cooldown, no data wipe | P0 | Auth UX and brute-force defense |
| Q-03 | What is the exact deleted-record retention and purge policy? | Soft-delete, no hard purge until reviewed | P0/Phase 1 | Storage, restore, privacy |
| Q-04 | Should lock occur immediately after process restart even if less than 60 s elapsed? | Yes, conservative lock | P0 | Session threat model |
| Q-05 | Which editor, autosave debounce and conflict behavior? | Plain/Markdown; preserve draft, warn on conflict | Phase 1 | Notes data loss |
| Q-06 | What happens to one instance versus a recurring Calendar series when edited? | Ask this and future vs entire series | Phase 1 | Calendar recurrence model |
| Q-07 | What are default budget period and currency? | Calendar month, PHP display preference, per-account ISO currency | P2 | Budget periods, reports |
| Q-08 | How should prior-period negative envelope deficits be treated? | Preserve visible debt, not silently erase | P2 | Rollover formula and UX |
| Q-09 | Which accounts count as available for budgeting? Are debt/negative accounts excluded? | User-selected eligible accounts, per currency | P2 | Unallocated calculation |
| Q-10 | If physical account funds are insufficient, block or warn? | Warn, but distinct from envelope warning | P2 | Posting rules |
| Q-11 | What is the immutable correction/reversal representation? | Compensating journal transactions, never destructive edit | P2 | Ledger/schema sign convention |
| Q-12 | Can recurring incomes auto-post, or do all recurring entries require approval? | All recurring instances require approval initially | P2 | Recurring approval UX |
| Q-13 | What is the notification behavior for missed recurring approvals? | Remain pending until action | P2 | Queue retention |
| Q-14 | Are savings goals independent allocations or always backed by linked envelopes? | Link to envelope where money is reserved | P2 | Double-counting control |
| Q-15 | Which budget division methods exist: fixed amounts, percentages, equal split, or all? | Fixed and percentages first; validate totals | P2 | Calculator workflow |
| Q-16 | How should dose amount map to pill/ml/other inventory units? | Require explicit user-defined conversion, no inferred dosage | P3 | Stock correctness |
| Q-17 | When is an unresolved dose marked missed, and may users log it late? | User-configured grace interval; corrections logged | P3 | History and notification status |
| Q-18 | How are DST nonexistent/duplicate local reminder times handled? | Civil-time schedule policy with documented shift/first instance | P3 | Reminder correctness |
| Q-19 | What are snooze interval and maximum repeats? | User-selected interval with safe upper bound | P3 | Notification load |
| Q-20 | Does medication stock support negative inventory after manual correction? | Warn, require explicit confirmation | P3 | Inventory truth |
| Q-21 | How long should Vault revisions remain and what step-up authentication is required? | No revision history initially; re-auth for secret reveal | P4 | Exposure and retention |
| Q-22 | Must export include security logs, deleted records, and Vault versions? | All current user data, minimal optional diagnostics | P0/Phase 4 | Archive versioning |
| Q-23 | If file export passphrase is lost, what support path is acceptable? | No recovery of that export without passphrase | P0 | User-facing recovery disclosure |
| Q-24 | Should app backup restore replace all records or support selective merge? | Full restore only; no merge in v1 | P0 | Referential integrity |
| Q-25 | Which Android OS/device API baseline and exact-alarm eligibility? | Test on physical phone, choose supported min SDK and fallback | P0/P3 | Native support, reminder guarantees |

## 9. Delivery sequencing and verification gates

| Gate | Scope | Exit evidence |
|---|---|---|
| Phase 0: foundation & security spike | Expo dev build on physical Android; native SQLCipher feasibility; password/optional biometric key path; migrations; backup snapshot/restore proof; notification permissions spike | Cold-start unlock, 60 s background lock, encryption-at-rest verified, corrupt backup rejected, offline launch |
| Phase 1: productivity MVP | Dashboard, Tasks, Notes, Calendar, Folders, optional links, accessibility and core settings | Task/note/calendar CRUD, nested folder cycle rejection, safe delete, reminders, UI accessibility checks |
| Phase 2: finance | Account ledger, splits, envelopes, budget divider/calculator, overspend confirmation, positive rollover, recurring approvals, reports | Balanced transfer, unique approval, no double-counting, crash/retry, rollover once, business sign-offs Q-07..15 |
| Phase 3: medications | Schedules, occurrences, actions, reminders, stock ledger, refill warnings | No stock debit on Snooze/Skip, unique Taken consumption, permissions/reboot/time-zone tests, Q-16..20 |
| Phase 4: Vault and Favorites | AEAD Vault, password generator, Favorites and optional revisions | Secrets absent from logs/notifications, locked preview masking, crypto review |
| Phase 5: stabilization/private APK | Full backup validation, migration upgrades, performance, accessibility, release signing, offline regression | Reproducible signed APK/AAB as appropriate, install/upgrade/export/restore validation |
| Phase 6: optional later | Python/FastAPI, sync, multiple devices, web, external bank integrations | **Out of current scope**; requires separate privacy/threat/architecture review |

### 9.1 Testing policy

- **Unit:** pure money calculations (including centavo precision), ledger signs, splits, envelope rollover, overspending flag, recurrence expansion, task/folder cycle detection, dose transitions, stock conversion, key-derivation validation adapters.
- **Integration on real SQLite:** FK/CHECK violations, migration checksums, duplicate idempotency, post/rollback on injected failure, account transfers, recurring approvals, dossier soft-delete and orphan check, attachment backup metadata.
- **E2E on physical Android:** unlock by password and enabled biometrics, 60 s background timeout, offline CRUD, notification permission denied/allowed, snooze/Taken/Skipped, kill/relaunch, reboot/time change where feasible, encrypted export/tamper/wrong passphrase, restore preview and successful rollback.
- **Accessibility:** screen reader ordering and labels, keyboard/focus where applicable, large text, contrast, motor accessibility/touch targets, non-color overspend indicator.
- **Security:** no plaintext keys/secrets in logs, database/external files encryption test, incorrect passphrase, Keystore key invalidation, APK manifest permission review, dependency auditing, recovery adversarial tests.

## 10. Constraints and explicit out-of-scope

- No required internet, cloud login, remote server, Firebase/hosted database or remote API in the initial app. Do not create fake API-query/cache requirements.
- No synchronization across devices, multiuser workspaces, linked banking, payment initiation, currency exchange, predictive medical advice, drug-interaction advice, prescription fulfillment or guaranteed alarms under every Android condition.
- Python/FastAPI is **future optional**, not a local “backend” daemon and not necessary for CRUD, calculations or scheduling.
- The inspiration reference is a design direction, not authorization to copy Tarsi branding/assets or assume authenticated screens were inspected.
- Backups/export depend on user-chosen secure file handling and user-controlled credentials. Android OS behavior, device hardware, storage availability and notification policy are external constraints.
- Database specs above are **design contracts**: generation of executable SQL migrations, ORM adapters and API surfaces belongs to implementation after approval of open decisions and Phase 0 proof-of-concept.

## 11. Traceability and acceptance checklist

| Confirmed user requirement | Design location | Primary acceptance evidence |
|---|---|---|
| Offline local storage | §§3–4, 7 | Airplane-mode CRUD and relaunch |
| Password + optional biometric | §§4.2, 5.1, 6 | Unlock paths and disabled biometrics fallback |
| 60 s outside app lock | §§1, 5.1 | Background timeout E2E |
| Independent modules + unified Dashboard | §§2, 4.3, 7 | Optional links never cascade delete content |
| Envelope budgets + divider/calculator | §§2, 4.4, 5.3 | Correct minor-unit projections |
| Overspending warning and continuation | §§1, 5.3 | Shortfall confirmation test |
| Positive rollover | §§1, 4.4, 5.3 | Carry-forward exactly once |
| Recurring approval before charge | §§1–2, 4.4, 5.3 | No ledger entry until approval |
| Taken/Skipped/Snoozed | §§2, 4.5, 5.4 | Correct event and stock impact |
| Encrypted backup, history, restore preview | §§2, 4.2, 5.5–6 | Tampered archive rejected, no partial overwrite |
| ACID/PoLP | §§4, 6 | Transaction, permissions, security tests |
| Accessible Android UI | §§3, 5.2, 9 | Screen reader, text scale, contrast checks |

**Approval checkpoint:** Confirm or adjust the open decisions relevant to each phase before migration freeze. No listed proposal overrides the confirmed choices at the start of this document.
