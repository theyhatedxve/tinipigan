# SCREEN_FLOWS.md

**Project:** Personal OS (working title)  
**Document:** Mobile Navigation, Screen Inventory, and Interaction Flows  
**Version:** 1.0, proposed design baseline  
**Date:** 2026-11-21  
**Status:** Proposed UX/navigation specification, subject to sign-off  
**Companions:** `TECHNICAL_PLAN.md` v1.0; `SYSTEM_DESIGN.md` v1.0

## 1. Basis, scope, and design-status legend

This document implements the previously specified **single-user, Android-first, offline-first** application, built with React Native, Expo Router, TypeScript, and encrypted SQLite. The visual direction is an **original** Personal OS interface inspired by the supplied reference video and Tarsi; it does not copy their protected assets or UI verbatim.

- **C (confirmed):** Password unlock, optional user-enabled biometrics, background lock after 60 seconds; separate modules with optional links and unified read-only Dashboard; Phase 1 Dashboard/Tasks/Notes/Calendar/Folders; Phase 2 envelope finance with warning-confirmed overspending, positive rollover, approval-first recurring expenses; Phase 3 medication Taken/Skipped/Snoozed and inventory/refills; encrypted export/history/restore preview; VS Code + Expo Development Build + physical Android phone.
- **P (proposed):** Concrete paths, tab/menu placement, draft-save policy, confirmation copy, wizard steps, error details, and defaults. These require UX acceptance and must not silently become business rules.
- **D (deferred):** Screens/features not available until their phase ships. Routes for D modules must be gated, not displayed as empty functional screens.

**Design contract:** Screens are presentation only. Domain use cases own mutations and validation. SQLite is the persistent single source of truth; Zustand holds ephemeral UI state. Offline is the normal operating mode, not an error banner. Secure local operations must not require a remote API.

## 2. Navigation architecture

### 2.1 Route conventions

- Expo Router file-system routes use route groups `(auth)` and `(main)`; groups are not visible in URLs. Paths below show the **user-visible route**. Root `/` resolves to Dashboard only after initialization and unlock; otherwise it redirects to setup/unlock.
- IDs in paths (`[taskId]`, `[noteId]`, etc.) identify local SQLite records. Route params are untrusted input. Validate UUIDv7/ULID format based on the identifier strategy approved in Phase 0 and load authorized live records through repositories. Never interpolate raw route strings into SQL.
- Navigation entry points: Dashboard, Tasks, Notes, Calendar, Folders in the initial shell. **P:** Five destinations may use a bottom bar if accessibility testing validates usability; otherwise Dashboard/Tasks/Notes/Calendar are tabs and Folders is in a visible More/menu destination. Finance, Medicine, Vault, Favorites, and Password Generator join the module launcher when available. Avoid overfilling the bottom bar.
- Each feature owns its route segment; the app shell owns global lock, menu, quick-add, settings, error/not-found, and lifecycle blockers. Details and editors use stack navigation; pickers and confirmations use accessible modal sheets/dialogs.
- Back on create/edit returns to the previous screen only after save/discard/draft decision. Back from a detail returns to originating list with filters/scroll restored when feasible. A cold deep link goes to unlock first and resumes safely after success (P), without leaking sensitive detail in previews.
- Search operates on indexed local eligible modules, not plaintext Vault secrets. Locked app is never navigable via deep link, notification action, widget, or Android back stack.

### 2.2 Route map and hierarchy

```text
/                                           → session gate → /setup | /unlock | /dashboard
├── /setup                                  P0/P1: initial local profile/password onboarding
│   ├── /setup/password                     create + confirm password, provision key
│   ├── /setup/biometrics                   optional opt-in; skip allowed
│   └── /setup/finish                        complete local setup
├── /unlock                                 password unlock / optional biometric
├── /dashboard                              P1: unified home and module launcher
├── /tasks                                  P1: list + filter
│   ├── /tasks/new                          create task
│   ├── /tasks/[taskId]                     task details and checklist
│   └── /tasks/[taskId]/edit                edit task
├── /notes                                  P1: list + local search
│   ├── /notes/new                          create note
│   ├── /notes/[noteId]                     read note
│   └── /notes/[noteId]/edit                edit note
├── /calendar                               P1: month/agenda
│   ├── /calendar/new                       create event
│   ├── /calendar/[eventId]                 event details
│   └── /calendar/[eventId]/edit            edit event
├── /folders                                P1: folder tree/list
│   ├── /folders/new                        create folder
│   ├── /folders/[folderId]                 folder contents
│   └── /folders/[folderId]/edit            rename/move folder
├── /links/select                           P1: optional target picker (modal)
├── /search                                 P1: eligible cross-module search (P)
├── /finance                                P2: finance home
│   ├── /finance/accounts                   account list
│   │   ├── /finance/accounts/new           create account
│   │   └── /finance/accounts/[accountId]   account detail/ledger
│   ├── /finance/transactions               transaction history
│   │   ├── /finance/transactions/new       manual income/expense/transfer
│   │   └── /finance/transactions/[id]      detail; reverse/correct (policy P)
│   ├── /finance/budgets                    period/envelope overview
│   │   ├── /finance/budgets/periods        period selector and close/open
│   │   ├── /finance/budgets/envelopes/new  add envelope
│   │   ├── /finance/budgets/envelopes/[id] envelope detail
│   │   └── /finance/budgets/divide         allocate/divide funds
│   ├── /finance/calculator                 budget/spend calculator
│   ├── /finance/recurring                  recurring rules and approval queue
│   │   ├── /finance/recurring/new          create recurring rule
│   │   └── /finance/recurring/[id]         rule and due-instance details
│   ├── /finance/goals                      savings goals (P detail route)
│   └── /finance/reports                    charts/category trends
├── /medicine                               P3: today/doses overview
│   ├── /medicine/new                       add medication
│   ├── /medicine/[medicationId]            medication detail/history/stock
│   ├── /medicine/[medicationId]/edit       edit medication
│   ├── /medicine/[medicationId]/schedule   schedule editor
│   ├── /medicine/[medicationId]/stock      inventory/refill ledger
│   └── /medicine/history                  historical dose log
├── /vault                                  P4: locked/masked secure list
│   ├── /vault/new                          create encrypted item
│   ├── /vault/[itemId]                     masked item + step-up reveal
│   └── /vault/[itemId]/edit                edit encrypted item
├── /password-generator                     P4: offline CSPRNG generator
├── /favorites                              P4: eligible saved items
├── /settings                               P1: settings hub
│   ├── /settings/security                  password and biometric preferences
│   ├── /settings/notifications             permissions and privacy
│   ├── /settings/appearance                typography/theme/accessibility (P)
│   ├── /settings/backup                    encrypted export + history
│   │   ├── /settings/backup/export         passphrase and destination flow
│   │   ├── /settings/backup/history        export/restore outcomes
│   │   ├── /settings/backup/import         choose encrypted archive
│   │   └── /settings/backup/preview        validated preview + restore confirmation
│   └── /settings/about                     app version, privacy, licenses
└── /not-found                              controlled missing/invalid route
```

**Implementation mapping:** Place the corresponding thin route wrappers under `mobile/app/(auth)/` and `mobile/app/(main)/`; route directory names and dynamic segments mirror this map. A global root layout checks setup state, session state, migration/restore readiness, and module availability before rendering nested screens. The `/(auth)` spelling is a filesystem grouping convention, not a URL prefix.

### 2.3 Navigation guards and transient states

| Guard/state | Trigger | UX/route behavior | Security/data behavior |
|---|---|---|---|
| First install | No valid local profile/key envelope | `/setup` only | No app data exposed before secure provisioning |
| Locked | Startup/restart or ≥60 s elapsed while backgrounded | `/unlock`, hide underlying screen and Android recents | Dispose sensitive in-memory data, clear reveal state |
| Biometric unavailable | Not configured, sensor unavailable, lockout, cancelled | Password remains visible | No key recovery bypass; biometric optional |
| Pending draft | User backs out of dirty editor | P: Save / Keep draft / Discard sheet | No silent data loss; never persist unencrypted sensitive drafts |
| In-progress mutation | Save/approve/restore pending | Disable repeat action, show progress and outcome | Use idempotency key and transactional command |
| Missing/deleted target | Invalid ID, removed record, stale link | Inline not-found + Back to list | Do not render cached record after restore/deletion |
| Locked deferred feature | Phase not installed or gated | Hide launcher item; safe feature-unavailable fallback for old link | No placeholder write path |
| OS notification denied | User denies Android runtime permission | Nonblocking explanation with settings link | Domain schedules persist; no false delivery guarantee |
| Migration/integrity failure | Startup DB validation fails | Recovery screen, masked data, restore option if possible | Never reset/recreate DB without explicit informed consent |
| Restore completed | Database replaced successfully | Clear navigation stack, lock, reinitialize projections | Revalidate sessions, references, scheduled jobs |

## 3. Shared UI patterns and a11y contract

- **Visual hierarchy:** screen title → compact summary → primary action → content → contextual actions. Finance adopts a Tarsi-inspired card and envelope-progress approach, adapted to mobile and original branding.
- **Global header:** destination title, contextual search/filter, secure overflow menu. **P:** floating quick-add opens an accessible action chooser for installed modules. No hidden essential actions.
- **Forms:** explicit labels, helper text, inline errors announced to screen readers, logical focus order, submit enabled only after client validation, server-independent commands. Numeric finance fields use a decimal-friendly localized keyboard but convert precisely to integer minor units before use cases.
- **Touch and text:** target WCAG 2.2 AA, sufficient contrast, scalable text, accessible touch targets, reduced-motion support, and do not rely on color or progress-bar fill alone to convey budget status. Screen-reader descriptions announce amounts and remaining/overspent values.
- **Loading/empty/error:** local loading skeleton if necessary; action-oriented empty states; reversible inline errors where safe. Offline is normal, not a failure label. On fail, preserve input; do not claim persistence before commit.
- **Destructive or high-risk actions:** accessible confirmation dialog with impact preview; folder deletion preserves items; budget overspend requires a distinct second confirmation; restore is an explicit high-impact full-data replacement (P).
- **Privacy:** hide secrets on overview and Android recents, mask sensitive notification content by default, sanitize errors/logging, and clear clipboard exposure according to validated platform behavior (P). Screen-reader announcements never disclose Vault secret without successful step-up authentication.
- **Read model:** list/detail values derive from repository queries. Dashboard aggregates read-only module projections, and never maintains duplicate money or dose truth.

## 4. Screen specifications: foundation and productivity (Phase 0–1)

Each row gives route, purpose/components, actions, and relevant data/use-case boundaries. Screen paths are **P** unless the capability was explicitly confirmed.

| Route | Purpose and key components | Main actions / navigation | Read/write model and validations |
|---|---|---|---|
| `/setup` | First-run intro, local-only/privacy notice, setup progress | Begin → `/setup/password` | Check whether secure profile exists; never overwrite existing data |
| `/setup/password` | Password and confirmation, strength/requirements, show/hide toggle | Create local secure profile; Next | Phase 0 key bootstrap outside locked DB; approved password KDF; rollback setup on error |
| `/setup/biometrics` | Optional opt-in explanation, device capability check | Enable or Skip → `/setup/finish` | Create biometric-wrapped key only after OS authentication; password remains valid |
| `/setup/finish` | Setup completion, local-only status | Enter Dashboard | Commit setup state then unlock; no network/account requirement |
| `/unlock` | Masked gate, password input, biometric action when enabled, error/lockout feedback | Unlock → intended destination; retry password | Session use case, monotonic background timeout evaluation, no stored plaintext password |
| `/dashboard` | Today summary, upcoming tasks/events, pinned notes, modules and quick-add, future finance/medicine cards | Open cards, module launcher, quick-add | Read-only composed projections from currently installed modules; redact on lock |
| `/tasks` | Open/due/completed filters, sortable list, search, empty state | Add, open, complete/reopen, archive (P), filter | `tasks`, checklist; completion idempotent, timestamps consistent |
| `/tasks/new` | Title, description, priority, due date/time and optional links/folder | Save, cancel, add optional link | Validate title, date/time; transactionally insert task and selected relationships |
| `/tasks/[taskId]` | Task header, completion state, checklist, due date, linked records | Toggle status/checklist, edit, link/unlink, delete | Each mutation via use case; deleted targets do not crash views |
| `/tasks/[taskId]/edit` | Prefilled task form | Save, discard, change due date | Validate parent no cycles; last-write/draft conflict policy P |
| `/notes` | Searchable notes, pinned/recent sorting, folder filter | Add, open, pin/unpin, search | `notes`; encrypted DB full-text behavior/FTS proposal needs review |
| `/notes/new` | Title and plain/Markdown body editor, optional folder/links | Save, cancel, attach if available | Autosave/debounce and draft recovery P; no save success before commit |
| `/notes/[noteId]` | Accessible sanitized renderer, title, modification time, links | Edit, pin, favorite when Phase 4, delete | Never run untrusted HTML/scripts in note preview |
| `/notes/[noteId]/edit` | Editor, save status, stale-content notification | Save, keep/discard draft | P: optimistic concurrency using `updated_at`; optional `note_revisions` later |
| `/calendar` | Month/agenda toggle, today jump, events and tasks-as-linked references where relevant | New event, date select, open event | `calendar_events`; show user locale with stored IANA time zone |
| `/calendar/new` | Title, start/end, all-day, time zone, reminders, optional task link | Save, reminder permission explainer | `end_at >= start_at`; persist event/reminder intent before OS scheduling |
| `/calendar/[eventId]` | Date/time, reminders, description, optional related task | Edit, remove, link/unlink, reschedule | No notification-delivery guarantee; stale OS jobs reconciled |
| `/calendar/[eventId]/edit` | Event form and recurrence scope prompt if applicable | Save this / future / entire series (P), cancel | Recurrence edit semantics unresolved (SYSTEM_DESIGN Q-06) |
| `/folders` | Hierarchical folders and root items, counts | Create, expand, reorder (P), open | `folders`; tree depth/cycle protection |
| `/folders/new` | Name, optional parent/color | Save, cancel | Trim nonempty name; validate parent; prevent cycles |
| `/folders/[folderId]` | Folder contents from memberships, linked item badges | Add/remove membership, open record, add nested folder | Folder membership does not own or delete item |
| `/folders/[folderId]/edit` | Name/parent/color; delete action | Rename, move, delete with preview | Delete unlinks/reparents per approved policy, does not erase notes/tasks |
| `/links/select` | Modal type-filtered local search for related items | Select target and relation, Confirm, Cancel | `record_links`; reject self/unsupported/duplicate links; stale-target check |
| `/search` | Local cross-module search with privacy filter | Search, filter, navigate | P: Phase 1 eligible notes/tasks/events; no locked Vault plaintext |
| `/settings` | Security, backup, notifications, appearance, app status | Open settings category | Render only supported settings; local state persistence |
| `/settings/security` | Password change, biometric status/toggle, lock policy information | Verify current password, enable/disable biometric | 60-second background lock is C; password rotation/rekey flow P and must be tested |
| `/settings/notifications` | Permission state, upcoming reminder behavior, private preview controls | Request permission, open Android settings | Permission denial preserves scheduling intent |
| `/settings/appearance` | Theme, text preferences, reduced motion preview | Change display preference | P: UI-only preferences; do not override system accessibility settings |
| `/settings/about` | Version/build, offline/privacy declaration, licenses | View info | No analytics/online account required |
| `/not-found` | Invalid/unavailable destination with clear explanation | Back, Home | No record metadata leakage while locked |

## 5. Finance screens (Phase 2, gated until delivered)

| Route | Purpose and key components | Main actions / navigation | Data, validation, and safety |
|---|---|---|---|
| `/finance` | Tarsi-inspired overview: per-currency balance, income/expenses, current budget, upcoming approvals, account cards | Add expense/income, divide budget, view reports | Derived balances; never sum disparate currencies silently |
| `/finance/accounts` | Cash/bank/e-wallet account cards; balance and archive indicators | Add account, open detail, archive | `financial_accounts`, ledger projection; filter/archive cannot erase history |
| `/finance/accounts/new` | Name, account type, currency, opening balance | Create account | Currency immutable or migration-required P; no duplicate opening balance posting |
| `/finance/accounts/[accountId]` | Account ledger, balance, transaction filters | Open transaction, add entry, archive | Posted history immutable; initial balance counted exactly once |
| `/finance/transactions` | Income, expense, transfer list; date/account/category filters | New, inspect, search | Transaction header + signed ledger + splits; indexed pagination |
| `/finance/transactions/new` | Type selector; account, amount, category/envelope, date, memo, optional split preview | Review and post; cancel; warning override | Revalidate account/currency, amount >0, splits sum; explicit envelope shortfall acknowledgement bound to current calculation |
| `/finance/transactions/[id]` | Immutable detail, signed account effects, envelope splits, provenance | Reverse/correct (P), share sanitized summary (P) | P ledger reversal model; no destructive silent edit |
| `/finance/budgets` | Period selector, available-to-allocate amount, envelope progress/remaining/overspent | Open envelope, divide budget, close/open period | Availability not equivalent to account total; negative envelope displayed distinctly |
| `/finance/budgets/periods` | History and current period, rollover preview | Create/close period, inspect rollover | Positive balances roll exactly once; negative carry policy P |
| `/finance/budgets/envelopes/new` | Name/category/currency and optional color | Add envelope | Valid category kind and currency; no money changes on name creation |
| `/finance/budgets/envelopes/[id]` | Allocated/spent/rolled/remaining, per-envelope expenses | Allocate/release/transfer, open expense | Calculated from movements, splits and rollover; no stored mutable balance |
| `/finance/budgets/divide` | Amount to distribute, fixed amount/percentage rows, running unallocated remainder, allocation preview | Add/remove row, calculate, confirm allocations | P division modes; reject negative/overallocated totals per approved policy, atomic batch and idempotency |
| `/finance/calculator` | Budget calculator for planned spending and projected envelope/account remainder | Enter amounts, choose envelope, copy result, optionally proceed to draft expense | Calculator never posts automatically; precise minor-unit arithmetic |
| `/finance/recurring` | Recurring rule list and pending approval inbox with due dates | Approve, Skip, open rule, create | Pending occurrences have no ledger impact; only approved ones post |
| `/finance/recurring/new` | Rule name, type, cadence, account, amount, category/envelope, start date | Save rule and preview upcoming occurrences | Time zone, interval and uniqueness validated; no immediate silent posting |
| `/finance/recurring/[id]` | Rule info, future occurrences, statuses, pending decision details | Approve/skip due occurrence, pause/edit rule | `recurring_occurrences` uniqueness; exactly one posting per approval; skipped amount zero impact |
| `/finance/goals` | Savings goal cards, progress and linked envelope (P) | Create goal, contribute/adjust via approved domain flow | Avoid counting savings allocations as new money |
| `/finance/reports` | Period spend by category, trends, totals per currency, accessible tabular alternatives | Filter dates/account/categories, inspect category | Reports are requeryable projections, not independent ledgers |

**Finance navigation safety:** `Add expense` always opens a draft, then review, then confirmation, then committed result. A budget calculator is informational until the user explicitly chooses to use its figures. Account shortage and envelope overspend are separate conditions; the former is an unresolved policy, not covered by the confirmed overspend rule.

## 6. Medication screens (Phase 3, gated until delivered)

| Route | Purpose and components | Actions | Consistency/privacy |
|---|---|---|---|
| `/medicine` | Today schedule, due/overdue list, stock alerts, next dose | Log Taken/Skipped/Snooze, open medication, add | Only durable occurrence/action data drives status; notification alone is not dose confirmation |
| `/medicine/new` | Name, form, strength as entered, units, optional stock information | Save and continue to schedule | No app-generated medical dosing recommendations |
| `/medicine/[medicationId]` | Details, active schedule, recent dose history, stock summary | Edit, log dose, view stock/history | Mask medical information on locked previews/notifications |
| `/medicine/[medicationId]/edit` | Name, metadata, inactive/archive controls | Save, archive | Historical dose records retained; edit does not retroactively rewrite history |
| `/medicine/[medicationId]/schedule` | Local times, weekdays/cadence, time zone, user-entered quantity and unit | Add/edit/disable schedule, test reminder settings | Unique occurrences per schedule/time, missed-time/DST policies P |
| `/medicine/[medicationId]/stock` | Starting stock, unit conversion, consumption ledger, refill threshold | Add refill, correct stock with reason, set threshold | Only Taken auto-consumes; Skipped/Snoozed do not; stock corrections auditable |
| `/medicine/history` | Dose events by date/medication/status | Filter, open occurrence, correction flow (P) | Duplicate Taken taps must not decrement twice; late/missed rules P |

**Medication UI limitation:** Local notifications are best effort under Android permission, battery, force-stop, restart, and exact-alarm constraints. No interface may promise guaranteed delivery or infer a dose was taken from notification dismissal.

## 7. Vault, Favorites, Password Generator (Phase 4, gated until delivered)

| Route | Purpose and components | Actions | Security conditions |
|---|---|---|---|
| `/vault` | Masked secure item list, type filter, search over allowable metadata only | Create/open item, re-authenticate | No secret values in list cache, analytics, logs, Android previews |
| `/vault/new` | Secret type, labels, username, password/secret fields, optional notes | Save encrypted item | AEAD at rest; sensitive draft kept only as necessary |
| `/vault/[itemId]` | Masked secret and explicit reveal/copy controls | Step-up auth, Reveal, Copy, Edit/Delete | Re-auth on reveal; lock hides content and clears reveal flags |
| `/vault/[itemId]/edit` | Auth-gated sensitive editor | Save or cancel | P: no version history initially; errors must not expose secrets |
| `/password-generator` | Length and character-set options, strength hint (P), generated result | Generate with Android CSPRNG, copy, save to Vault | No network requests, no insecure `Math.random`, no persistent generated result unless explicitly saved |
| `/favorites` | Cross-module saved records with type filters | Open, remove favorite | `favorites` stores references; missing targets handled gracefully, Vault previews masked |

## 8. Backup, restore, and app security screens (foundation; UI maturity by Phase 4–5)

| Route | Purpose and components | Actions | Security/consistency |
|---|---|---|---|
| `/settings/backup` | Backup status, last successful export, storage explanation | Export, import/restore, history | No hidden cloud sync or permission to broad external storage |
| `/settings/backup/export` | Backup contents summary, passphrase + confirmation, Android file destination | Create encrypted export, cancel | Consistent DB snapshot + attachments; authenticated archive; never save passphrase |
| `/settings/backup/history` | Metadata for export/restore operations with success/failure and destination labels | Inspect entry, start new export/import | Historical record does not prove file still exists at destination |
| `/settings/backup/import` | Android document picker, encrypted file selection, passphrase | Verify and preview | Wrong password/tampered archive fails safely, no data replacement |
| `/settings/backup/preview` | Archive date, app/schema compatibility, per-module record counts, attachments, replacement warning | Confirm replace, cancel | No secret previews; stage/validate first; atomic replacement/recovery then force lock |
| `/settings/security` | Security controls and change-password journey | Verify old password, change password, toggle biometrics | Phase 0 proof of password and biometric independent key unwrap paths |

## 9. Multi-step flow catalog

Notation: **UI → Command → SQLite transaction → invalidate local queries → refreshed screen**. A notification/file-system action occurs after committed intent and is reconciled separately; it is **not part of SQLite's ACID boundary**.

### F-01. First-run creation and local onboarding (P0/P1)

1. Launch → detect no valid local profile → `/setup`; explain offline-only storage and backup responsibility.
2. User enters and confirms password at `/setup/password`; local validator checks agreed policy (minimum length/KDF thresholds P).
3. Provision random database key and password-derived wrapping envelope in device-protected storage; initialize/migrate encrypted SQLite; write single-user profile. If any step fails, clean up incomplete artifacts without deleting a previously valid installation.
4. `/setup/biometrics` checks Android capability; choose **Enable** (OS biometric prompt and independent key wrapping) or **Skip**. Biometric is opt-in; password path remains operational.
5. Finish → unlock session → `/dashboard`; default modules available, no sign-in/API/Internet requirement.
6. **Error paths:** incompatible/absent biometric → Skip; key bootstrap failure → explain retry without marking setup complete; app kill mid-setup → recover or restart idempotently.

### F-02. Unlock, background auto-lock, and resume

1. App starts locked → `/unlock`; user submits password or taps biometric if previously enabled.
2. Auth use case unwraps key and opens encrypted DB; session gate routes to Dashboard or validated pending deep link.
3. On background transition store monotonic/clock time reference and immediately mask sensitive app snapshots; while foregrounded, normal interaction does not trigger 60-second background timeout.
4. If background duration ≥60 seconds, clear sensitive state and show `/unlock` on return. On process restart, **P:** conservatively lock immediately even if elapsed time is shorter.
5. **Error paths:** biometric failed/cancelled → password fallback; wrong password → retry/lockout per open policy; invalid deep link → not-found after successful unlock; app logout/restart never exposes cached secret UI.

### F-03. Create/edit/complete task and optional links

1. `/tasks` → New → `/tasks/new`; enter title, due date, checklist and optional folder.
2. Optional Link → `/links/select` → choose eligible Note/Calendar item; return with draft relation.
3. Save → validate → transactionally create task + checklist + relationships → commit → task detail or list; Dashboard's tasks summary invalidates.
4. Toggle Done on detail → idempotent update of `status` and `completed_at`; reloading shows durable state.
5. Edit task → change fields → save; optional links are independent records, no automatic overwrite of linked Note/Event.
6. **Error paths:** blank title, invalid due date, nonexistent link, duplicate submit, leave with unsaved form, deletion while editing. Keep draft and show actionable error.

### F-04. Create/edit/search Note

1. `/notes` → New → `/notes/new`; enter title/body and optional folder/link.
2. **P:** Save explicitly, with optional safeguarded draft/autosave feature only after crash-safe design sign-off.
3. Commit Note + memberships/links → navigate to detail; search query and Dashboard refresh from SQLite.
4. Edit and Save → validate expected version (`updated_at`) under proposed concurrency policy → update; optionally write bounded `note_revisions` if approved.
5. **Error paths:** back with unsaved edits → Save/Discard/Keep draft; invalid target link; Markdown sanitation failure falls back to plain text, without executing HTML.

### F-05. Calendar event and reminder

1. `/calendar` → select date → New → choose title, start/end, time zone and optional reminder.
2. Save → validate time and recurrence, write `calendar_events`, `event_reminders`, and durable `notification_jobs` intent → commit.
3. OS scheduler attempts local notification registration; UI reflects permission/scheduling status without claiming delivery.
4. Optional Task link is explicit; editing the task does not silently change event time.
5. **Error paths:** permission denied → preserve event and show nonblocking explanation; device time-zone change → reconcile future schedules; recurring series edit prompts scope once policy is decided.

### F-06. Create/move/delete Folder without deleting content

1. `/folders` → New → enter name/parent → Save; domain service rejects cycles and invalid parent.
2. Open folder → Add existing Note/Task/Event using picker → create membership only.
3. Move folder → preview target parent → transactionally reparent after ancestor check.
4. Delete folder → show item counts and effect preview → remove folder relationships / apply approved child-folder policy → commit.
5. **Invariant:** underlying Notes, Tasks, Calendar events remain intact. **P:** child-folder reparent vs recursive folder deletion needs explicit approval.

### F-07. Create account, record income, expense or transfer (Phase 2)

1. `/finance/accounts/new` → create named account with currency and opening balance metadata; return to finance overview.
2. `/finance/transactions/new` → choose type, account(s), positive amount, date and category/split; for expense optionally choose envelope(s).
3. Review projected account/envelope result; app checks correct currency and sum of splits.
4. For envelope shortfall, present a **specific projected overspend warning** with Cancel / Continue. User must explicitly confirm; confirmation includes the calculated state/version to prevent stale warnings.
5. Post use case begins SQLite write transaction, rechecks all constraints and shortfall, writes `financial_transactions` header + signed `ledger_entries` (proposed schema) + `transaction_splits`, commits once, then invalidates finance and Dashboard projections.
6. Receipt/detail appears only after durable commit. **Error paths:** double-tap idempotency, failure rollback, stale envelope shortfall requires new confirmation, distinct account-insufficient-funds warning/block policy remains unresolved, currency mismatch rejected.

### F-08. Divide budget and roll forward (Phase 2)

1. Finance → Budgets → Divide → select budget period and eligible available funds, add envelopes and allocations (fixed/percentage modes **P**).
2. UI computes assigned vs unallocated amount precisely in integer minor units; preview each line, amounts and resulting balances.
3. Confirm → single SQLite transaction writes a uniquely keyed allocation batch into `envelope_movements`; no account ledger is credited by allocation.
4. Close period → preview available positive balances → confirm new period creation and **exactly-once** `opening_rollover_minor` for each envelope.
5. **Error paths:** retry cannot duplicate allocations/rollovers; insufficient unallocated authority follows policy P; negative prior balances remain visible and treatment is pending; changed period state triggers revalidation.

### F-09. Recurring expense rule, approval, and skip (Phase 2)

1. `/finance/recurring/new` → enter cadence, account, amount, category/envelope, next due date → Save rule.
2. Deterministic scheduler materializes unique `recurring_occurrences` with **Pending** status. Due reminder is a local notification intent and never a charge.
3. `/finance/recurring` pending inbox → open due occurrence → review current amount/account/envelope and financial warnings.
4. **Approve** → transaction revalidates approval and creates one posted transaction, ledger, splits, then marks occurrence Approved/Posted atomically. **Skip** marks occurrence Skipped, with **no** money impact.
5. **Error paths:** repeated Approve after success returns existing result; missed notification leaves Pending; expired account/envelope asks for user correction rather than silent remap; app force-stop cannot silently post.

### F-10. Medication create, dose confirmation, snooze, and refill (Phase 3)

1. `/medicine/new` → enter medication metadata and explicit stock unit → Save → schedule editor.
2. Set local scheduled times, cadence and IANA time zone → write schedule/occurrence and `notification_jobs` intent; ask for notification permission only at feature-use time.
3. On a due occurrence, `/medicine` or notification action shows **Taken**, **Skipped**, **Snooze**. Notification firing/dismissal does not mark Taken.
4. **Taken** → in one transaction append `dose_events`, resolve `dose_occurrences`, and add one stock-consumption movement only when conversion is defined. **Skipped** resolves without stock movement. **Snooze** appends a nonterminal event and reschedules.
5. Stock page → user adds refill quantity or auditable correction; threshold generates a local refill notice. History remains reviewable offline.
6. **Error paths:** duplicate tap no double decrement, absent unit conversion blocks auto-consumption with clear prompt, OS-notification denial leaves manual logging functional, time-zone/DST/missed-dose decisions remain P.

### F-11. Vault item and password generation (Phase 4)

1. `/vault` requires unlocked app; opening an item keeps secret fields masked.
2. Reveal/copy → step-up authentication → fetch and decrypt only selected secret → auto-mask on navigation/lock.
3. Generator sets character options and calls Android cryptographically secure RNG; generated value remains ephemeral unless explicitly saved to Vault.
4. Save → encrypt sensitive fields, persist metadata and ciphertext transactionally; refresh masked list.
5. **Error paths:** biometric cancellation falls back to password when policy allows; clipboard sensitivity warning, re-auth failure prevents reveal; no plaintext in backup preview or logs.

### F-12. Encrypted export and history (foundation)

1. Settings → Backup → Export; present eligible content, backup naming/destination and strong passphrase + confirmation.
2. Coordinate a consistent SQLite backup snapshot and eligible encrypted attachment files. Generate a versioned authenticated encrypted archive with minimal manifest; use Android document picker for selected output.
3. Verify archive integrity/authentication and record `backup_history` status only after success; show file size/date/destination label.
4. **Error paths:** cancellation, insufficient space, permission loss, app kill, wrong/weak passphrase; incomplete output is not marked successful. Never save passphrase or equate history entry with retained external file.

### F-13. Import preview, full restore, and post-restore lock

1. Settings → Backup → Import → Android document picker → user enters export passphrase.
2. Authenticate/decrypt into staging only; validate archive version, compatibility, file hashes, SQLite integrity/foreign keys, and free storage.
3. `/settings/backup/preview` shows masked counts/date and clear warning that a **full restore replaces current local records** (P, proposed v1 policy).
4. User confirms; stage encrypted DB/attachments and checkpoint old state; atomically replace or recover/rollback, reopen and verify, then invalidate projections and clear navigation/session.
5. Force `/unlock`, reconcile future notification jobs, show outcome in restore history after safe reinitialization.
6. **Error paths:** wrong passphrase, tampered/malformed file, newer unsupported schema, missing attachment, insufficient space, interrupted restore. Do not partially merge or overwrite current data on failed validation.

### F-14. Cross-module favorites and notification deep links

1. From eligible Task/Note/Event/Finance/Medicine detail, Phase 4 Favorite action stores `(target_type,target_id)` idempotently; Favorites shows safe titles only.
2. On favorite selection, validate target existence and module availability; navigate to its owned detail route, else offer Remove stale favorite.
3. Notification tap queues an opaque record reference, never a plaintext secret. If locked, go to `/unlock`; then validate module/target before opening its detail.
4. **Error paths:** deleted target, disabled module, malformed link, restore wiping old ID, biometric unavailable; never reveal content pre-authentication.

## 10. Mutation and state-transition reference

| User intent | Command/use case | SQLite records affected | Confirm/retry rules | UI result |
|---|---|---|---|---|
| Save Task | `CreateTask` | `tasks`, checklist, links/memberships | Validate; preserve draft; unique command ID P | Task detail and Dashboard invalidate |
| Complete Task | `SetTaskStatus` | `tasks` | Idempotent; timestamp consistent | Status/checklist UI refreshed |
| Save Note | `UpsertNote` | `notes`, optional revisions/links | Draft conflict policy P | Read view and search refresh |
| Save Event | `UpsertEventAndReminders` | `calendar_events`, `event_reminders`, `notification_jobs` | Validate time; OS side-effect reconciled | Event detail and agenda refresh |
| Delete Folder | `DeleteFolderKeepItems` | folder/membership/link records | Show impact preview, no content cascade | Parent folder list refresh |
| Post Expense | `PostFinancialTransaction` | header, ledger, splits | Overspend warning acknowledged; idempotency | Committed receipt; balances refresh |
| Divide Budget | `AllocateEnvelopeFunds` | `envelope_movements` | Preview + single atomic batch | New allocation summary |
| Roll Period | `CloseAndRollPeriod` | periods, envelope_periods | Exactly-once rollover | Next period with carried positives |
| Approve recurring | `ApproveRecurringOccurrence` | occurrence, transaction, ledger, splits | Explicit approval, exactly once | Pending removed; ledger updated |
| Skip recurring | `SkipRecurringOccurrence` | occurrence only | No charge created | Marked Skipped |
| Mark Taken | `ResolveDoseTaken` | `dose_events`, `dose_occurrences`, stock movements | Exactly once; conversion required | Taken + stock reduced |
| Snooze | `SnoozeDose` | event, notification job | Never consumes stock | Next reminder attempt shown |
| Create export | `ExportEncryptedBackup` | backup history + archive file | Verify before success | Export outcome |
| Restore archive | `RestoreBackup` | staged DB/attachments + restore history | Authenticate, preview, full confirmation, rollback | Forced lock, fresh app state |
| Reveal Vault | `RevealVaultItem` | No required persistent mutation | Step-up auth every defined interval (P) | Ephemeral decrypted display |

## 11. Screen-level test matrix and acceptance examples

| Area | Happy path | Required negative/edge acceptance test |
|---|---|---|
| Routing | Tapping Task card opens correct detail | Locked deep link cannot show content; invalid ID → safe not-found |
| Auth | Password unlock; optional enabled biometric succeeds | 60 s background lock; biometric denial/failure → password; process death locks |
| Tasks | Create, check off, reopen persists after restart | Double-tap cannot cause inconsistent completion timestamp |
| Notes | Create/edit/search offline | Kill app during editing; draft/revision behavior matches approved policy |
| Calendar | Create event with reminder | Denied notification permission preserves saved event and shows accurate state |
| Folders | Move and organize item | Delete folder leaves underlying content intact; cycles rejected |
| Budget | Post split expense, display per-envelope remaining | Double-submit, stale overspend warning, multi-currency rejection, crash rollback |
| Recurring | Pending → Approve exactly once | Skip charges zero; duplicate approval charges once; offline due works without internet |
| Rollover | Positive unspent amount carried once | Reopen/close or process restart never duplicates rollover |
| Medication | Taken updates history and stock once | Snooze/Skip no stock use; duplicate actions and notification denial |
| Vault | Authenticate, reveal, relock | Recents/notification/search must not leak secret; wrong auth blocks reveal |
| Backup | Encrypted export + valid preview + full restore | Wrong passphrase/tamper/unsupported schema cannot overwrite current data |
| Accessibility | TalkBack flows through form labels and actions | Large font, reduced motion, low contrast, focus trapping, error announcement |
| Offline | All installed feature CRUD works in airplane mode | No fetch/API dependency; app resume safely rebuilds local read models |

**Test tooling (from technical plan):** Jest/Vitest for pure domain rules; React Native Testing Library for accessible screen behavior; SQLite migration/repository integration tests; Maestro/Detox and manual Android physical-device tests for lock timers, notification delivery constraints, restoration, app kill/restart and biometric flows. E2E tests assert committed DB state, not just toast messages.

## 12. Unresolved decisions and flow impact

The following are documented **P** items in the companion system design. They must be resolved in their indicated phase; this file does not presume approval.

| ID / phase | Open decision | Affected routes and flow |
|---|---|---|
| Q-01 / P0 | Password policy/KDF thresholds and feasible recovery strategy | `/setup/password`, `/unlock`, Security settings, F-01/02 |
| Q-02 / P0 | Exact failed-unlock lockout/backoff | `/unlock`, F-02 |
| Q-03 / P0–1 | Soft-delete retention and purge policy | Task/Note/Calendar/Folder delete and restore |
| Q-04 / P0 | Restart less than 60 s backgrounded → conservative immediate lock proposed | Root gate, F-02 |
| Q-05 / P1 | Note editor autosave and conflict policy | `/notes/new`, `/notes/[noteId]/edit`, F-04 |
| Q-06 / P1 | Editing one versus future versus all recurring event instances | `/calendar/[eventId]/edit`, F-05 |
| Q-07 / P2 | Default budget month/currency | `/finance/budgets`, `/finance/budgets/periods` |
| Q-08 / P2 | Negative envelope deficit treatment at rollover | Budget close/roll, F-08 |
| Q-09–10 / P2 | Eligible budget funds, and handling insufficient account funds | Finance overview, new transaction, divide |
| Q-11 / P2 | Finance reversal/correction semantics | Transaction detail and ledger |
| Q-12–13 / P2 | Recurring income approval and missed approval reminder | Recurring inbox, F-09 |
| Q-14–15 / P2 | Savings goal funding and divider calculation methods | Goals, divider, calculator |
| Q-16–20 / P3 | Stock unit conversion, missed/late doses, DST, snooze policy, negative stock | Medication schedule, stock, today, history |
| Q-21 / P4 | Vault re-auth frequency and revision history | Vault reveal/edit |
| Q-22–24 / P0–4 | Backup content inclusion, lost passphrase, full vs merge restore | Export/history/import/preview, F-12/13 |
| Q-25 / P0–3 | Android API baseline, exact alarm entitlement/fallback | Notification settings, Calendar and Medicine reminders |
| UX-P1 / P1 | Bottom-bar final destinations, quick add, search entry and folder child deletion behavior | Global shell, folders, search |
| UX-P2 / P2 | Transaction edit/reversal UX, account shortage policy, breakdown/goal routes | Finance detail and forms |

## 13. Delivery mapping and done criteria

| Phase | Screen flows expected at exit | Gate |
|---|---|---|
| **0: feasibility** | Root guard, secure setup/unlock spike, encrypted DB + backup/restore prototype, navigation shell | Physical Android dev build proves crypto/key bootstrap, process death, biometric optionality, rollback |
| **1: core MVP** | `/dashboard`, Tasks, Notes, Calendar, Folders, optional links, Settings, offline search if accepted, foundational backup entry | End-to-end offline CRUD, auto-lock, a11y, safe deletion and local migrations |
| **2: Finance** | Finance overview/accounts/transactions/budgets/divider/calculator/recurring/goals/reports | Atomic ledger and envelope invariants; explicit overspend; recurring approval and rollover tests |
| **3: Medicine** | Today, medicine CRUD, schedule, history, stock/refill | Idempotent dose actions, denied-permission behavior, physical-device reminder reconciliation |
| **4: Vault & utilities** | Vault, generator, Favorites, mature backup/history UX | Secret masking, step-up auth, CSPRNG and backup validation |
| **5: hardening/private APK** | Navigation polish, device recovery, accessibility and failure-path coverage | Signed private APK; no crash/data-loss/privacy blockers |
| **6: optional only** | Any future sync/cloud-specific routes require new approval | Not committed; initial build has no backend/API dependency |

### Definition of done for every screen

1. Route is declared, guarded, reachable by an obvious entry point, and correctly handles Back/deep-link/lock lifecycle.
2. Empty, loading, success, validation, permission-denied, stale-target, and durable failure states are accessible.
3. All writes call typed domain commands and use SQLite transaction boundaries where multi-row consistency is required.
4. Persistent values are read from SQLite projections; Zustand cannot become a competing data store.
5. Touch targets, TalkBack names/hints, contrast, scalable text, error focus, and reduced motion are tested.
6. Offline operation, app background/resume, process termination, and duplicate taps are tested on a physical Android device where relevant.
7. Feature is hidden until phase gate passes; no deferred UI creates partial data structures.

---

**Traceability:** The feature phases and repository structure follow `TECHNICAL_PLAN.md` §§2–3, 6, 9. Domain entities, mandatory confirmation rules, auth behavior, data integrity, and unresolved Q-01–Q-25 follow `SYSTEM_DESIGN.md` §§1, 4–8. New navigation details are explicitly designated as proposed UX decisions rather than user-approved business rules.
