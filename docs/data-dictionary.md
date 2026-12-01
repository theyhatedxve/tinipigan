# Data Dictionary — Tinipigan (Personal OS)

**Version:** 1.0 (Phase 0 Baseline)  
**Date:** 2026-11-30  
**Source of Truth:** `SYSTEM_DESIGN.md` §4 and `TECHNICAL_PLAN.md` §3  
**Persistence Engine:** Local SQLite with SQLCipher encryption (`PRAGMA foreign_keys = ON` per connection)

---

## 1. Global Column & Type Conventions

| Convention | Rule |
|---|---|
| Primary Keys (`id`) | Locally generated `TEXT` ID using **UUIDv7** (time-ordered, globally unique) consistently across all tables. |
| `BASE` Columns | `id TEXT PRIMARY KEY NOT NULL`, `created_at INTEGER NOT NULL`, `updated_at INTEGER NOT NULL`, `deleted_at INTEGER NULL`. |
| Timestamps (`*_at`) | UTC epoch **milliseconds** (`INTEGER`). |
| Date-Only Fields | ISO 8601 civil date `YYYY-MM-DD` (`TEXT`). |
| Time Zones | IANA time zone identifier (`TEXT`, e.g., `Asia/Manila`). |
| Booleans | `INTEGER NOT NULL CHECK (col IN (0, 1))`. |
| Money (`*_minor`) | Signed or positive 64-bit `INTEGER` in minor currency units (e.g., centavos) paired with `currency_code TEXT` (ISO 4217). Never floating-point. |
| Soft Delete | `deleted_at` populated with UTC epoch ms; retained 30 days per `SRS.md` (`BR-04`). |
| Naming | Tables and columns use `snake_case`; foreign keys use `<entity>_id`. |

---

## 2. Core System & Security Tables (Phase 0–1)

| Table | Key Columns | Purpose & Integrity Rules |
|---|---|---|
| `auth_profile` | `id TEXT PK`, `password_verifier BLOB`, `password_kdf TEXT`, `password_kdf_params TEXT`, `password_salt BLOB`, `biometric_enabled INTEGER`, `created_at`, `updated_at` | Local single-user auth metadata (`CHECK (id = 'local')`). Unlock envelope lives outside locked DB in device-protected storage. |
| `auth_security_events` | `id TEXT PK`, `event_type TEXT`, `occurred_at INTEGER`, `result TEXT`, `metadata_json TEXT?` | Redacted security audit log. No passwords, keys, or Vault data. |
| `app_settings` | `key TEXT PK`, `value_json TEXT`, `updated_at INTEGER` | Allowlisted user preferences (theme, a11y, 60s lock policy). |
| `schema_migrations` | `version INTEGER PK`, `name TEXT`, `checksum TEXT`, `applied_at INTEGER` | Forward-only versioned migration ledger with checksum verification. |
| `backup_history` | `BASE`, `format_version INTEGER`, `created_for_schema INTEGER`, `display_name TEXT`, `destination_label TEXT?`, `result TEXT`, `file_size_bytes INTEGER?`, `file_sha256 TEXT?`, `completed_at INTEGER?` | Tracks manual encrypted export attempts (`started/succeeded/failed`). Never stores passphrases. |
| `restore_history` | `BASE`, `backup_hash TEXT`, `format_version INTEGER`, `result TEXT`, `restored_at INTEGER?`, `failure_code TEXT?` | Tracks restore previews and outcomes (`previewed/succeeded/failed/cancelled`). |
| `notification_jobs` | `BASE`, `owner_type TEXT`, `owner_id TEXT`, `kind TEXT`, `fire_at INTEGER`, `timezone TEXT`, `payload_ref TEXT?`, `os_notification_id TEXT?`, `state TEXT`, `generation INTEGER` | Durable local reminder intent reconciled against Android OS scheduler. |
| `attachments` | `BASE`, `display_name TEXT`, `mime_type TEXT`, `size_bytes INTEGER`, `encrypted_local_uri TEXT`, `content_sha256 TEXT`, `encryption_version INTEGER` | AEAD-encrypted files stored in app-private storage (`size_bytes >= 0`). |
| `attachment_links` | `id TEXT PK`, `attachment_id FK`, `target_type TEXT`, `target_id TEXT`, `created_at INTEGER` | `UQ(attachment_id, target_type, target_id)`. Polymorphic target validated in app transaction. |

---

## 3. Productivity & Organization Tables (Phase 1)

| Table | Key Columns | Purpose & Integrity Rules |
|---|---|---|
| `tasks` | `BASE`, `title TEXT`, `description TEXT?`, `status TEXT`, `priority INTEGER`, `due_at INTEGER?`, `due_timezone TEXT?`, `completed_at INTEGER?`, `sort_order INTEGER`, `parent_task_id FK?` | `status IN ('open','in_progress','done','archived')`. No self/ancestor cycles. |
| `task_checklist_items` | `BASE`, `task_id FK`, `label TEXT`, `is_done INTEGER`, `sort_order INTEGER` | Ordered checklist items owned by a task; non-empty trimmed label. |
| `notes` | `BASE`, `title TEXT`, `body TEXT`, `format TEXT`, `is_pinned INTEGER`, `last_edited_at INTEGER` | `format IN ('markdown','plain')`. |
| `note_revisions` | `id TEXT PK`, `note_id FK`, `body TEXT`, `title TEXT`, `captured_at INTEGER` | Optional bounded note history. |
| `calendar_events` | `BASE`, `title TEXT`, `description TEXT?`, `start_at INTEGER`, `end_at INTEGER`, `timezone TEXT`, `all_day INTEGER`, `location_text TEXT?`, `recurrence_rule TEXT?` | `CHECK (end_at >= start_at)`. |
| `event_reminders` | `BASE`, `event_id FK`, `offset_minutes INTEGER`, `enabled INTEGER` | `CHECK (offset_minutes >= 0)`. |
| `folders` | `BASE`, `name TEXT`, `parent_folder_id FK?`, `sort_order INTEGER`, `color_token TEXT?` | Hierarchical organization; acyclic parent chain. |
| `folder_memberships` | `id TEXT PK`, `folder_id FK`, `target_type TEXT`, `target_id TEXT`, `sort_order INTEGER`, `created_at INTEGER` | `UQ(folder_id, target_type, target_id)`. |
| `record_links` | `id TEXT PK`, `source_type TEXT`, `source_id TEXT`, `target_type TEXT`, `target_id TEXT`, `relation TEXT`, `created_at INTEGER` | `UQ(source_type, source_id, target_type, target_id, relation)`. Cross-module links without destructive cascades. |
| `favorites` | `BASE`, `target_type TEXT`, `target_id TEXT`, `sort_order INTEGER` | `UQ(target_type, target_id)` for active favorites (Phase 4). |

---

## 4. Finance Tables (Phase 2 — Schema Gate Required Before Coding)

- `financial_accounts`, `financial_categories`, `financial_transactions`, `ledger_entries` (proposed signed journal refinement), `transaction_splits`, `budget_periods`, `budget_envelopes`, `envelope_periods`, `envelope_movements`, `recurring_rules`, `recurring_occurrences`, `savings_goals`, `goal_movements`.
- **Open Phase 2 Schema Note:** Finalize signed reversal representation on `transaction_splits` and confirm `ledger_entries` adoption at `P2-01` before writing Phase 2 migrations.

---

## 5. Medication & Vault Tables (Phase 3–4)

- **Phase 3 (Medication):** `medications`, `medication_schedules`, `dose_occurrences`, `dose_events`, `medication_stock_movements`, `refill_rules`.
- **Phase 4 (Vault):** `vault_items`, `vault_item_versions` (AEAD-encrypted payloads, never plaintext-indexed or logged).
