# TECHNICAL_PLAN.md

**Project:** Personal OS (working title)  
**Document type:** Technical Architecture and Implementation Plan  
**Version:** 1.1 (layer boundaries and naming revision)  
**Date:** 2026-11-21  
**Status:** Proposed technical implementation based on confirmed product decisions. This is not an implementation or an approved SRS.

## 0. Executive architecture decision

Build a **single-user, Android-first, offline-first mobile application** using **React Native + Expo Development Builds + TypeScript**, with **SQLite as the authoritative persistence layer**. Do **not** deploy or require a backend for the initial product. Keep a `backend/` placeholder for a possible future **Python + FastAPI** service, but never make local core workflows depend on it.

The UI will take **design inspiration** from the supplied reference video and Tarsi (https://web.tarsi.cloud/), especially the Budgeter. Implement an original interface, not a direct clone. The exact video screens and any authenticated Tarsi screens are **not specified** by this document. Validate visual details during design review rather than assuming their contents.

### 0.1 Confirmed product decisions

| Area | Confirmed requirement |
|---|---|
| Ownership/platform | Personal, single user; Android first; physical Android phone for testing |
| Development | VS Code; Expo Development Builds |
| Offline | All normal app workflows function without internet; local phone storage is authoritative |
| Authentication | Password required; biometric unlock optional and user-enabled; lock after 60 seconds outside app |
| Security | Least privilege, secure defaults, encrypted sensitive data and encrypted manual exports |
| Backup | Manual encrypted export; backup history; restore preview |
| UI | Mobile-first, accessible, visual inspiration from reference video and Tarsi |
| Module model | Independent modules with optional cross-links; unified Dashboard |
| Phase 1 | Dashboard, Tasks, Notes, Calendar, Folders plus foundational auth/settings/storage |
| Finance | Income, expenses, wallets/accounts, envelope budget allocations, budget divider/calculator, recurring transactions, savings/goals, reports |
| Overspending | Allowed after explicit warning and confirmation; negative envelope balance visible |
| Rollover | Positive unspent envelope balance carried into next budget period |
| Recurring expenses | Scheduled instances await user approval before posting or affecting balances |
| Medication | Scheduled reminders; Taken, Skipped, Snooze; dose history, inventory, refills in later phase |
| Other modules | Vault, password generator, Favorites; additional utilities as defined in later SRS |
| Engineering | SOLID, DRY, KISS, composition over inheritance, ACID transactions, single source of truth, a11y; mandatory separation of logic, UI, and design; consistent file naming and folder organization |

### 0.2 Explicitly proposed technical defaults, pending acceptance

- Use **Philippine peso (PHP)** only as an initial *display preference* if chosen at onboarding. Store an ISO 4217 currency code for each financial account and monetary transaction. Avoid assuming all balances share a currency.
- Default budget period: **calendar month**, in the user's selected local time zone.
- **Rollover:** carry positive remaining envelope amounts into the next period, and preserve negative deficits as outstanding negative balances until explicitly covered. Never silently erase deficits. Exact carry-forward behavior for deficits and income allocation remains subject to SRS sign-off.
- When a recurring transaction is due, create a **pending approval** record. Skipping it records the outcome without deducting funds; approvals produce one posted transaction.
- Medication inventory decreases **only when a Taken event is confirmed**, not when a reminder fires or is snoozed. A separate manual stock-adjustment action is permitted.
- Password recovery is **not guaranteed** without the correct password/recovery secret. This follows from encryption: do not implement an insecure bypass. Final recovery UX requires approval.
- Default database schema uses integer UTC timestamps (epoch milliseconds), ISO date strings for date-only concepts, and a separately stored IANA time zone for scheduled local times.
- Future public-release, cloud-sync, multi-user, and bank integrations are out of initial scope.

---

## 1. System context, runtime boundaries, and trust model

```text
                    Android phone (offline-capable)
┌─────────────────────────────────────────────────────────────┐
│ React Native screens (Expo Router)                          │
│  └─ feature-specific view models / hooks                     │
│      └─ application use cases and domain validation          │
│          └─ repositories and unit-of-work / transactions     │
│              └─ SQLCipher-encrypted SQLite local database    │
│                                                             │
│ Shared adapters: Keystore, biometrics, notifications,        │
│ file import/export, encrypted attachments, clock, logging    │
│                                                             │
│ Zustand: ephemeral UI/session state only                     │
│ SQLite: source of truth for persistent records               │
└─────────────────────────────────────────────────────────────┘
              │                       │
              ▼                       ▼
     Android notification OS   User-selected encrypted
     (device constraints)      backup file via SAF/share

Future only, separately approved:
Optional Python FastAPI backend (sync or server-side services)
```

**Zero required remote API requests.** No login provider, cloud database, internet subscription, telemetry endpoint, AI API, or network service is needed for daily use. Expo/EAS may require network access for **development/build workflows**, not for operation of an installed production app.

**Trust boundaries:** untrusted import files; external file providers; Android notification intents; untrusted deep links; user-supplied text; app process memory; local database files; encrypted backup exports; and future server connections. Validate inputs at every boundary. Assume a lost or rooted device is a higher-risk environment; do not claim perfect physical-device compromise resistance.

### 1.1 Technology decision record

| Concern | Choice | Rationale / guardrails |
|---|---|---|
| Framework | React Native + Expo SDK compatible with tested dependencies | Cross-platform path, Android-first delivery, native integration via Development Builds |
| Language | TypeScript in strict mode | End-to-end type safety for app/application layers |
| Navigation | Expo Router | Screen-level routing, nested layouts, deep-link controls |
| UI | React Native components plus controlled design tokens; optionally NativeWind | Accessibility and consistent design. Avoid a second competing UI library without need |
| Persistence | `expo-sqlite` with SQLCipher enabled in native build | Relational, transactional, device-local encryption. Verify SQLCipher initialization in actual development/release builds |
| Query/schema | Typed repository layer, parameterized SQL, versioned SQL migrations; optional Drizzle after spike | Explicit transaction control for money and backups. No ORM dependency required for first iteration |
| Forms | React Hook Form + Zod | Reusable input handling and boundary validation |
| Session/UI state | Zustand | Store unlock state, active filters, transient editor/draft state, not duplicate canonical entities |
| Local data queries | Repository-based hooks with invalidation; optionally TanStack Query configured strictly for local persistence | Query cache is derived and disposable, **never** authoritative. No network fetch assumption |
| Biometrics | `expo-local-authentication` and/or Keystore-backed gated secret access | Opt-in unlock with password fallback; biometric prompt alone is not encryption |
| Secrets | Android Keystore through supported secure-storage/native crypto adapters | Keystore-protected key material. Verify API and invalidation behavior |
| Notifications | `expo-notifications`, with native Android exact-alarm adapter if justified | Local schedules; exact delivery depends on Android permission and background policy |
| Backup | Authenticated encryption using audited crypto implementation + Storage Access Framework (SAF) | Portable encrypted export, clear format/version, integrity and restore preview |
| Testing | Jest/Vitest-compatible pure TS tests, React Native Testing Library, Detox or Maestro Android E2E | Isolate domain logic; exercise native storage/biometric/notification paths on device |
| Optional backend | Python 3 + FastAPI + Pydantic + PostgreSQL, **not deployed initially** | Only after a future requirement, with explicit sync/conflict/security design |

**Security feasibility gate:** Expo Go does not support the SQLCipher-enabled configuration. This application therefore uses **Expo Development Builds** from the first persistent-data milestone. Encryption integrations must be tested on a physical Android device. Native crypto, alarms, and SAF may require config plugins or small custom native modules. If an SDK dependency prevents the security model, change the adapter/library or use a custom native module before shipping; never silently remove encryption.

---

## 2. Repository and directory structure

Use a small monorepo without adding an unnecessary build orchestrator at first.

```text
personal-os/
├── README.md
├── TECHNICAL_PLAN.md
├── docs/
│   ├── SRS.md
│   ├── ADR/                        # architectural decision records
│   ├── threat-model.md
│   ├── data-dictionary.md
│   ├── backup-format.md
│   ├── ui-design-system.md
│   └── test-matrix.md
├── mobile/
│   ├── app/                        # Expo Router routes, thin screen wrappers
│   │   ├── _layout.tsx
│   │   ├── (auth)/{setup,unlock}.tsx
│   │   └── (main)/
│   │       ├── _layout.tsx
│   │       ├── index.tsx           # Dashboard
│   │       ├── tasks/
│   │       ├── notes/
│   │       ├── calendar/
│   │       ├── folders/
│   │       ├── finance/
│   │       ├── medicine/
│   │       ├── vault/
│   │       ├── favorites/
│   │       └── settings/
│   ├── src/
│   │   ├── core/
│   │   │   ├── db/{migrations,connection,transactions,integrity}/
│   │   │   ├── crypto/{keys,encryption,derivation}/
│   │   │   ├── auth/{session,unlock,lock-policy}/
│   │   │   ├── backup/{export,preview,restore,format}/
│   │   │   ├── notifications/{scheduler,channels,permissions}/
│   │   │   ├── files/{attachments,import-export}/
│   │   │   ├── clock/
│   │   │   ├── errors/
│   │   │   └── observability/
│   │   ├── modules/
│   │   │   ├── dashboard/
│   │   │   ├── tasks/
│   │   │   ├── notes/
│   │   │   ├── calendar/
│   │   │   ├── folders/
│   │   │   ├── finance/
│   │   │   │   ├── accounts/
│   │   │   │   ├── income-expenses/
│   │   │   │   ├── envelopes/
│   │   │   │   ├── recurring/
│   │   │   │   ├── goals/
│   │   │   │   └── reports/
│   │   │   ├── medicine/
│   │   │   ├── vault/
│   │   │   ├── favorites/
│   │   │   └── settings/
│   │   ├── shared/
│   │   │   ├── ui/{components,tokens,accessibility}/
│   │   │   ├── domain/{ids,result,money,date-time}/
│   │   │   ├── validation/
│   │   │   └── hooks/
│   │   └── composition-root/      # wire adapters to use cases
│   ├── assets/{fonts,icons,illustrations}/
│   ├── tests/{unit,integration,e2e,fixtures}/
│   ├── app.config.ts
│   ├── eas.json
│   ├── package.json
│   ├── tsconfig.json
│   └── metro.config.js
├── packages/
│   ├── contracts/                  # pure TS DTOs/errors if sharing becomes necessary
│   └── tooling/                    # lint, format, test config only if useful
├── backend/                        # FUTURE ONLY. No runtime dependency in v1.
│   ├── README.md
│   ├── pyproject.toml
│   ├── app/{api,application,domain,infrastructure,settings}/
│   └── tests/{unit,integration}/
└── .github/workflows/{quality.yml,android-build.yml}
```

Each module follows a **strict, feature-first directory structure**. Create only files needed for implemented behavior, but do not collapse the layer boundaries:

```text
mobile/src/modules/tasks/
├── domain/                         # pure business rules and entities
│   ├── entities/task.ts
│   ├── policies/task-status.policy.ts
│   └── value-objects/task-id.ts
├── application/                    # use cases and abstract dependencies
│   ├── use-cases/create-task.use-case.ts
│   ├── use-cases/complete-task.use-case.ts
│   ├── ports/task.repository.ts
│   └── dto/task.dto.ts
├── infrastructure/                 # SQLite and platform adapters
│   ├── repositories/sqlite-task.repository.ts
│   └── mappers/task-row.mapper.ts
├── presentation/                   # feature-facing rendering and interaction
│   ├── screens/TaskListScreen.tsx
│   ├── components/TaskCard.tsx
│   ├── hooks/useTasks.ts
│   └── view-models/task-list.view-model.ts
├── design/                         # styles only, no domain decisions
│   ├── task-card.styles.ts
│   └── task-list.styles.ts
└── index.ts                         # explicit public interface
```

Cross-cutting component styles and tokens live in `mobile/src/shared/design/`, reusable UI primitives in `mobile/src/shared/ui/components/`, and native integrations in `core/`. `mobile/app/` contains **routing and composition only**, never business calculations, queries, or style definitions. The module's `presentation/` renders components and calls application operations through hooks; `design/` supplies style objects/tokens. Avoid creating placeholder files without a concrete consumer.

See Section **4.4–4.8** for the mandatory separation, naming, organization, import boundaries, and automated enforcement rules.

---

## 3. Module scaffolding and ownership

| Module | Core responsibility | Owns key entities | Depends on shared ports | Phase |
|---|---|---|---|---|
| Auth & session | Setup, password unlock, optional biometric, 60-second background lock | `auth_profile`, `auth_security_events` | key vault, clock, app state | 0–1 |
| Settings | Preferences, accessibility, security settings | `app_settings` | preferences repository | 0–1 |
| Dashboard | Read-only cards and summaries, quick actions | no canonical business tables | module summary interfaces | 1 onward |
| Tasks | Tasks, status, subtasks, checklists, due dates | `tasks`, `task_checklist_items` | notifications, links | 1 |
| Notes | Markdown/plain rich text MVP, autosave, search | `notes`, `note_revisions` (optional history) | attachments, links | 1 |
| Calendar | Personal events and optional task-linked entries | `calendar_events`, `event_reminders` | notifications, links | 1 |
| Folders | Organize allowed record types | `folders`, `folder_memberships` | link registry | 1 |
| Links | Optional cross-module relationships | `record_links` | record-type validation | 1 |
| Finance/accounts | Wallets, balances, money movement | `financial_accounts`, `financial_transactions`, `transaction_splits` | transactional unit of work | 2 |
| Finance/envelopes | Allocation, rollover, warnings, spending | `budget_periods`, `budget_envelopes`, `envelope_periods`, `envelope_movements` | financial ledger | 2 |
| Finance/recurring | Approval queue, due schedules | `recurring_rules`, `recurring_occurrences` | clock, notifications | 2 |
| Finance/goals | Savings targets and contributions | `savings_goals`, `goal_movements` | financial ledger | 2 |
| Finance/reports | Calculated spending, comparison, charts | derived projections only | finance read models | 2 |
| Medicine | Schedule, logging, stock, refill reminders | `medications`, `medication_schedules`, `dose_occurrences`, `dose_events`, `medication_stock_movements`, `refill_rules` | local alarms | 3 |
| Vault | Encrypted credential/secret records | `vault_items`, `vault_item_versions` | crypto, re-auth | 4 |
| Password generator | Generate locally with CSPRNG; optional save to Vault | no entity unless saved | platform CSPRNG | 4 |
| Favorites | Bookmarks across modules | `favorites` | record registry | 4 |
| Backup | Export, history, validate, preview, restore | `backup_history`, `restore_history` | encryption, SAF, DB integrity | foundation + 4 UI polish |
| Attachments | Local binary attachments and cleanup | `attachments`, `attachment_links` | encrypted file store | 1 onward |
| Notifications | Local reminder schedule state | `notification_jobs` | Android notifications/alarm adapter | 1 onward |

**Scope note:** The final visual treatment follows an original design system influenced by the reference materials. No copying of Tarsi assets, branding, proprietary code, or unlicensed images.

---

## 4. Design patterns and principle enforcement

### 4.1 SOLID, DRY, KISS and composition

- **Single Responsibility:** Finance posting services do not render screens; UI components do not execute SQL; notification scheduling does not modify financial balances.
- **Open/Closed:** Add a new notification provider or export format through a port/adapter without rewriting use cases. Avoid speculative plugin frameworks.
- **Liskov Substitution:** All implementations of `TransactionRepository`, `Clock`, `CryptoProvider`, and `NotificationScheduler` honor the same tested contract.
- **Interface Segregation:** Small ports (`TaskReader`, `TaskWriter`, `BudgetPosting`, `SecureKeyStore`) instead of one `AppService` interface.
- **Dependency Inversion:** Use cases depend on interfaces/contracts. SQLite and Android APIs are bound in a composition root.
- **DRY:** Shared currency math, date/time rules, permission requests, accessibility primitives, migrations and error mapping. Keep domain-specific flows separate when business rules differ.
- **KISS:** Start with one app, one DB, no server, explicit SQL and transactions, one navigation stack, and a small state store.
- **Composition over inheritance:** Compose hooks, feature components, adapters and use cases. Avoid base-screen classes and deep repository inheritance.

### 4.2 Applied patterns

1. **Ports and adapters (lightweight hexagonal architecture):** domain/application logic independent of Expo/SQLite; adapters wrap platform APIs.
2. **Repository pattern:** strongly typed SQL access for aggregates; parameterized queries only.
3. **Unit of Work:** related finance changes occur inside a single DB transaction; fail atomically.
4. **Command/query separation (not full CQRS):** writes go through use cases; views read projections from DB.
5. **Outbox-like local scheduling:** DB is authoritative for intended reminders. A reconciliation service schedules/cancels OS notifications and records result; never treat OS notification queue as primary state.
6. **Idempotency:** recurring approvals, medication responses, import/restore steps have stable identifiers and uniqueness constraints.
7. **State machine:** recurring `pending → approved|skipped|cancelled`; medication `scheduled → taken|skipped|missed` with snooze events; explicit permitted transitions.
8. **Adapter + policy:** hardware biometrics, secure storage, OS alarm permissions and file import/export handled behind tested adapters.

**Examples of prohibited shortcuts:** direct SQL inside route components; parallel Zustand copies of full task lists; floating-point money; storing a plaintext Vault; logging secrets/medication contents; silently posting recurring expenses; performing multi-row financial changes without a transaction; user-visible balances derived from stale in-memory counters.

### 4.3 Accessibility and design enforcement

- Target **WCAG 2.2 AA** where applicable, alongside Android accessibility guidance.
- Support font scaling and screen readers, semantic roles/labels, meaningful focus order, descriptive validation errors, high contrast, non-color status cues and reduced-motion settings.
- Minimum **48 × 48 dp** Android touch targets for primary interactive controls when feasible.
- Responsive phone layouts and safe-area/inset handling. Larger-screen adaptation is desirable, but tablet-specific layouts are deferred.
- Use design tokens for colors, spacing, font sizes, radii, elevation, dark/light modes and state colors.
- **Budgeter screen hierarchy:** balance summary → envelope availability → transactions → add expense/divide budget actions → reports. Financial figures always show currency, labels and clear positive/negative semantics.
- Explicit accessible confirmation for overspending, destructive actions, restore, and sensitive Vault access.

---

### 4.4 Mandatory separation of Logic, UI, and Design

**Non-negotiable rule:** Every feature must keep (1) business logic, (2) UI composition, and (3) visual styling in separately owned files and folders. This applies to new work and refactoring. Neither an attractive UI nor fewer files justifies crossing these boundaries.

| Concern | Authorized location | Responsibilities | Never place here |
|---|---|---|---|
| Business/domain logic | `modules/<feature>/domain/` | Business rules, pure calculations, entities, invariants, state transitions | React/JSX, hooks, SQLite, CSS/styles, Expo APIs |
| Use-case orchestration | `modules/<feature>/application/` | Input validation coordination, commands, query contracts, repository ports, transaction intents | Screens, styling, direct SQLite/platform calls |
| Persistence/platform implementation | `modules/<feature>/infrastructure/`, `core/` | Parameterized SQL, mapping, transactions, device adapters and notifications | Screen layout, colors, domain policy duplicated in SQL callers |
| UI/presentation | `modules/<feature>/presentation/`, `shared/ui/` | Render accessible content, compose screens, handle user events, display view state | SQL statements, monetary arithmetic, encryption, policy decisions, hard-coded design constants |
| Visual design | `modules/<feature>/design/`, `shared/design/` | Theme tokens, style definitions, typography, spacing, elevation, component variants | JSX trees, data fetching, mutations, state machines, domain validation |
| Routing | `mobile/app/` | URL-to-screen mapping, layout shells, navigation guards | Feature logic, component styling, direct database access |
| Composition/wiring | `composition-root/` | Construct repositories, adapters and use cases with explicit dependencies | User-facing rendering and business rules |

**Required dependency direction:** `presentation -> application -> domain`; `infrastructure` implements application ports; `design` is imported by presentation but never imports presentation or domain; route files import exported feature screens. Domain must have no runtime imports from any other app layer. Infrastructure may depend on domain types and application ports but must not import React screens. Dependency inversion is enforced through injected ports, not by placing everything in one `services.ts` file.

**Feature example, Add Expense:** `AddExpenseScreen.tsx` owns accessible fields and confirmation dialog; `useAddExpense.ts` coordinates form submission and maps status to view state; `post-expense.use-case.ts` enforces eligibility, confirmation and atomic posting via ports; `sqlite-finance.repository.ts` persists all changes in one transaction; `add-expense.styles.ts` handles spacing/colors only. No balance computation or SQL in `.tsx` files. No button labels, palette logic, or JSX in `.use-case.ts` files.

**Acceptable exception:** tiny presentational-only inline properties required by React Native (e.g., `flex: 1` for a wrapper) are discouraged; create or reference design styles for maintained screens. Dynamic values must be derived from design tokens or typed component variants. Data-dependent *semantics* (e.g., overspending status) are determined outside `design/`; visual mapping of semantic states to styles lives within `design/`.

### 4.5 File and folder naming standard

| Artifact | Convention | Good examples | Avoid |
|---|---|---|---|
| Directories, features and non-React modules | `kebab-case` lowercase | `income-expenses/`, `use-cases/`, `data-mappers/` | `IncomeExpenses/`, `misc/`, `helpers2/` |
| React components and screens | `PascalCase.tsx` | `BudgetOverviewScreen.tsx`, `EnvelopeCard.tsx` | `budgetOverview.tsx`, `Screen1.tsx` |
| React hooks | `usePascalCase.ts` | `useEnvelopeBalance.ts`, `useTasks.ts` | `hooks.ts`, `use_tasks.ts` |
| View models, repository/adapter implementations, policies, services, DTOs | `kebab-case.<role>.ts` | `budget-overview.view-model.ts`, `sqlite-envelope.repository.ts`, `rollover.policy.ts`, `task.dto.ts` | `utils.ts`, `service.ts`, `data.ts` |
| Use cases | `kebab-case.use-case.ts` | `approve-recurring-expense.use-case.ts` | `doFinance.ts` |
| Form / feature style modules | `kebab-case.styles.ts` | `budget-overview.styles.ts`, `envelope-card.styles.ts` | `styles.ts` at app root, `CSS.tsx` |
| Shared token/theme files | descriptive `kebab-case.ts` | `color-tokens.ts`, `typography-tokens.ts`, `light-theme.ts` | `themeFinal2.ts` |
| Expo Router route files | Expo Router conventions; lowercase `kebab-case` for path segments | `app/(main)/tasks/[taskId].tsx`, `app/(auth)/unlock.tsx` | component-driven route names changing public paths |
| SQLite migrations | sortable zero-padded sequence + `snake_case` | `0001_create_core_tables.sql`, `0002_add_task_links.sql` | `latest.sql`, `update.sql` |
| Tests | colocated or mirrored `*.test.ts(x)`, E2E `*.e2e.ts` | `post-expense.use-case.test.ts`, `TaskCard.test.tsx` | `test1.ts` |
| DB identifiers | `snake_case`; primary key `id`; FKs `<entity>_id` | `envelope_id`, `created_at` | `EnvelopeID`, `userId` |

Use named exports for shared modules and components unless the framework requires a default export (Expo Router route entries). Put a single primary concept in each file. Public `index.ts` files must use **explicit exports**, not indiscriminate `export *` barrels. Do not encode implementation phases, author names, `new`, `final`, or dates in feature file names. Acronyms should not create inconsistent naming; use `SqliteTaskRepository` for TS class names, and `sqlite-task.repository.ts` for file paths.

### 4.6 Folder ownership and growth rules

1. Organize by **feature first**, then by **layer**. Do not group every feature's business code in one global `services/` directory or every screen in one global `screens/` folder.
2. `shared/` holds genuinely reusable, feature-agnostic primitives only. Promote code to `shared/` after at least two valid consumers with the same behavior, not preemptively.
3. `core/` owns device-level adapters and security/persistence foundations. No feature-specific business policies in `core/`.
4. `design/` is the exclusive home for feature style definitions. `shared/design/` contains versioned tokens, themes, semantic colors, and reusable variants. `design_guidelines.md` remains the source document for approved visual standards; proposed tokens are not final until approved.
5. Module-specific hooks remain under that feature's `presentation/hooks/`. Generic hooks without a domain dependency belong under `shared/hooks/`.
6. Screen wrappers in `mobile/app/` should be minimal, importing a feature screen and applying a route guard. Routing paths are defined by Expo Router; code internals must not determine public route names.
7. The future `backend/app/` follows the same conceptual separation (`api/`, `application/`, `domain/`, `infrastructure/`, `settings/`) and keeps HTTP handlers thin. No backend is required in v1.
8. No circular dependencies, cross-feature deep imports, duplicate representations of canonical DB state, or `common/`, `misc/`, `temp/`, `old/` dumping grounds.

### 4.7 Guardrails: import boundaries and review automation

- Configure strict TypeScript, ESLint import boundary rules (for example `eslint-plugin-boundaries` or equivalent), path aliases, unused-export checks, and Prettier for stable formatting. Exact compatible plugin versions are a Phase 0 selection.
- Reject imports from `domain/` into React Native, Expo, styles or SQLite. Reject `application/` imports from UI/design/platform implementations. Reject `design/` imports from domain, application, repositories or state stores.
- Reject direct `expo-sqlite` imports outside DB adapters and direct key-store/notification APIs outside authorized `core/` adapters. Route files must not import infrastructure repositories.
- Reject deep imports across module boundaries. Other modules import only documented public interfaces (`modules/<feature>/index.ts` or `application/ports/`). The Dashboard consumes summary/read-model contracts, not private feature tables.
- Require automated filename/path linting or a CI script to check case, suffix, forbidden root `utils.ts`, and migration naming. Enforce case-sensitive paths in CI to prevent Android/Linux differences.
- Pull-request template checks: owner module identified; logic/UI/design separated; no styles embedded in business code; no business logic in `.tsx`; no direct persistence in screens; correct filenames and folder placement; tests and accessibility reviewed.

### 4.8 Definition of done for new screens and feature modules

- A feature has an owning folder and documented public surface. UI, logic and design each have correctly named files when applicable.
- Domain calculations/state transitions have **pure unit tests**; application commands have use-case tests with mock ports; repository writes have SQLite integration tests; screens have interaction/a11y tests.
- UI receives preformatted or typed view-state data, displays loading/empty/error states, and delegates writes to use cases. Design uses tokens and accessible semantic variants, not hard-coded colors in screens.
- No forbidden imports or circular dependencies; lint, type-check, formatting, naming and boundary checks pass in CI.
- Any exception to a rule above requires an Architecture Decision Record (ADR), owner, reason, and follow-up date. Security and data consistency requirements are not waived by an ADR alone.

## 5. Database architecture and naming conventions

Use **SQLite with SQLCipher enabled** at the native layer. Configure `PRAGMA foreign_keys = ON` for every connection. Use WAL journaling if compatible with encryption, backup, and restoration workflows; confirm with device tests. Enable appropriate `busy_timeout`. Use migration versions and indexed foreign keys. Ensure all user content tables are part of encrypted-at-rest storage; particularly sensitive files need per-file authenticated encryption.

### 5.1 Type legend and cross-cutting fields

- `TEXT PK`: UUIDv7/ULID string, generated locally. Chosen ID strategy must stay consistent. Avoid personally identifying IDs.
- `INTEGER`: 64-bit SQLite signed integer. Times are UTC epoch milliseconds where name ends `_at`; day-only fields are `TEXT` formatted `YYYY-MM-DD`.
- `INTEGER BOOL`: `0` or `1` with `CHECK (value IN (0,1))`.
- `TEXT ENUM`: constrained by `CHECK`, validated in domain and migration tests.
- `BLOB`: bytes; use only as part of an audited encrypted storage format.
- All user-editable primary records generally include `id TEXT PRIMARY KEY`, `created_at INTEGER NOT NULL`, `updated_at INTEGER NOT NULL`, and `deleted_at INTEGER NULL` for recoverable soft deletion. Tables below abbreviate these as **BASE**; junction and event tables may omit soft deletion.
- Monetary values are **signed integer minor units**, stored as `_minor INTEGER NOT NULL`. `currency_code TEXT NOT NULL` uses ISO 4217. Conversion between currencies is **not supported in v1**; prevent cross-currency envelope allocations unless an explicit exchange-rate workflow is introduced.
- `record_type` references always use an allowlist. SQLite cannot enforce a polymorphic foreign key directly; application-level validation and orphan cleanup are mandatory.
- Index frequently filtered dates, status, foreign keys, (`parent_id`, `sort_order`) and unique idempotency keys. For deleted rows, use partial unique indexes where appropriate.

### 5.2 Full entity inventory and field specifications

The following is the **planned logical schema** covering all confirmed feature modules, including deferred features. Data dictionary types are physical SQLite types. `?` indicates nullable. `FK` denotes foreign key; `UQ` denotes unique constraint. Every `BASE` entity has the shared fields specified above. A separate SQL migration file defines actual DDL, checks, indexes, and delete actions.

#### A. Identity, preferences, security and maintenance

| Entity | Fields (in addition to BASE, if marked) | Key constraints / purpose |
|---|---|---|
| `auth_profile` | `id TEXT PK` fixed single-user ID; `password_verifier BLOB`; `password_kdf TEXT`; `password_kdf_params TEXT` JSON; `password_salt BLOB`; `wrapped_db_key BLOB`; `biometric_enabled INTEGER BOOL`; `created_at INTEGER`; `updated_at INTEGER` | One local profile; never store plaintext password or raw DB key. Details finalized by crypto threat model. |
| `auth_security_events` | `id TEXT PK`; `event_type TEXT`; `occurred_at INTEGER`; `result TEXT`; `metadata_json TEXT?` | Store minimal, redacted security events; no passwords, tokens or Vault contents. |
| `app_settings` | `key TEXT PK`; `value_json TEXT`; `updated_at INTEGER` | Typed allowlisted settings: theme, currency display, time zone, lock timeout fixed default 60 s, notification opt-ins, accessibility. No secrets. |
| `schema_migrations` | `version INTEGER PK`; `name TEXT`; `checksum TEXT`; `applied_at INTEGER` | Forward-only auditable schema migrations. |
| `backup_history` | BASE; `format_version INTEGER`; `created_for_schema INTEGER`; `display_name TEXT`; `destination_label TEXT?`; `result TEXT ENUM`; `file_size_bytes INTEGER?`; `file_sha256 TEXT?`; `completed_at INTEGER?` | History is **metadata only**. No stored backup passwords or unsecured file paths. |
| `restore_history` | BASE; `backup_hash TEXT`; `format_version INTEGER`; `result TEXT ENUM`; `restored_at INTEGER?`; `failure_code TEXT?` | Log restore attempts without contents. |
| `notification_jobs` | BASE; `owner_type TEXT`; `owner_id TEXT`; `kind TEXT`; `fire_at INTEGER`; `timezone TEXT`; `payload_ref TEXT?`; `os_notification_id TEXT?`; `state TEXT ENUM`; `generation INTEGER` | Durable intent and reconciliation status; indexed by due time and owner. |
| `attachments` | BASE; `display_name TEXT`; `mime_type TEXT`; `size_bytes INTEGER`; `encrypted_local_uri TEXT`; `content_sha256 TEXT`; `encryption_version INTEGER` | App-owned encrypted files, no public plaintext paths. |
| `attachment_links` | `id TEXT PK`; `attachment_id TEXT FK`; `target_type TEXT`; `target_id TEXT`; `created_at INTEGER`; `UQ(attachment_id,target_type,target_id)` | Cross-module attachment link, allowlisted targets. |

**Crypto note:** If using SQLCipher, provisioning/opening the DB must be possible before reading `auth_profile`. Store only the minimum protected key envelope needed to unlock the DB in Keystore-backed storage (plus an encrypted recovery wrapper, if approved). `auth_profile` stores profile and verification metadata *after* DB opening. Do **not** introduce a circular dependency in which the DB key can only be found inside the locked database. A design spike must finalize recovery, key rotation, and lock semantics before schema freeze.

#### B. Productivity, organization and cross-links

| Entity | Fields | Constraints / purpose |
|---|---|---|
| `tasks` | BASE; `title TEXT NOT NULL`; `description TEXT?`; `status TEXT ENUM(open,in_progress,done,archived)`; `priority INTEGER`; `due_at INTEGER?`; `due_timezone TEXT?`; `completed_at INTEGER?`; `sort_order INTEGER`; `parent_task_id TEXT? FK tasks(id)` | Parent-child tasks; no cycles; index due/status. |
| `task_checklist_items` | BASE; `task_id TEXT FK`; `label TEXT`; `is_done INTEGER BOOL`; `sort_order INTEGER` | Ordered checklist items. |
| `notes` | BASE; `title TEXT`; `body TEXT`; `format TEXT ENUM(markdown,plain)`; `is_pinned INTEGER BOOL`; `last_edited_at INTEGER` | Text stored in encrypted DB, validated on rendering; no script injection. |
| `note_revisions` | `id TEXT PK`; `note_id TEXT FK`; `body TEXT`; `title TEXT`; `captured_at INTEGER` | **Optional** limited version history, subject to storage policy. |
| `calendar_events` | BASE; `title TEXT`; `description TEXT?`; `start_at INTEGER`; `end_at INTEGER`; `timezone TEXT`; `all_day INTEGER BOOL`; `location_text TEXT?`; `recurrence_rule TEXT?` | `end_at >= start_at`; local calendar only; recurrence parser versioned. |
| `event_reminders` | BASE; `event_id TEXT FK`; `offset_minutes INTEGER`; `enabled INTEGER BOOL` | Durable reminder definitions mapped into `notification_jobs`. |
| `folders` | BASE; `name TEXT`; `parent_folder_id TEXT? FK folders(id)`; `sort_order INTEGER`; `color_token TEXT?` | Tree with cycle prevention, explicit delete behavior. |
| `folder_memberships` | `id TEXT PK`; `folder_id TEXT FK`; `target_type TEXT`; `target_id TEXT`; `sort_order INTEGER`; `created_at INTEGER`; `UQ(folder_id,target_type,target_id)` | Supports optional foldering of allowed types. |
| `record_links` | `id TEXT PK`; `source_type TEXT`; `source_id TEXT`; `target_type TEXT`; `target_id TEXT`; `relation TEXT`; `created_at INTEGER`; `UQ(source_type,source_id,target_type,target_id,relation)` | Directed links, no cascading deletion of independent records. |
| `favorites` | BASE; `target_type TEXT`; `target_id TEXT`; `sort_order INTEGER`; `UQ(target_type,target_id)` | Cross-module saved items; excludes secret content from previews when locked. |

#### C. Finance: accounts, transactions, envelopes and recurrence

**Ledger design invariant:** Account balances derive from **posted transactions**, not from mutating a separate authoritative `balance` column. Envelope availability derives from **allocation/movement events and posted expense splits**. Materialized projections are optional and fully rebuildable. Never treat an income event and an envelope allocation as two increases in total assets.

| Entity | Fields | Constraints / purpose |
|---|---|---|
| `financial_accounts` | BASE; `name TEXT`; `account_type TEXT ENUM(cash,bank,ewallet,other)`; `currency_code TEXT`; `opening_balance_minor INTEGER`; `is_archived INTEGER BOOL`; `sort_order INTEGER` | Account balance = opening balance + posted flow. No bank credentials required. |
| `financial_categories` | BASE; `name TEXT`; `kind TEXT ENUM(income,expense)`; `parent_category_id TEXT? FK`; `color_token TEXT?`; `sort_order INTEGER` | Hierarchical classification; prevent cycles. |
| `financial_transactions` | BASE; `account_id TEXT FK`; `counterparty_account_id TEXT? FK`; `transaction_type TEXT ENUM(income,expense,transfer,adjustment)`; `status TEXT ENUM(posted,voided)`; `amount_minor INTEGER` **positive**; `currency_code TEXT`; `occurred_at INTEGER`; `memo TEXT?`; `merchant TEXT?`; `source_kind TEXT ENUM(manual,recurring,opening_correction)`; `source_ref TEXT?`; `idempotency_key TEXT UQ` | Posted immutable financial intent; corrections via reversals/linked adjustments, not destructive history edits. Transfer requires matching account currency in v1. |
| `transaction_splits` | `id TEXT PK`; `transaction_id TEXT FK`; `category_id TEXT? FK`; `envelope_period_id TEXT? FK`; `amount_minor INTEGER` **positive**; `memo TEXT?`; `sort_order INTEGER` | Expense/income category breakdown; sum of split amounts equals transaction total for applicable transaction types. Expense split points to envelope period when budgeted. |
| `budget_periods` | BASE; `label TEXT`; `start_date TEXT`; `end_date TEXT`; `currency_code TEXT`; `status TEXT ENUM(open,closed)`; `UQ(start_date,end_date,currency_code)` | Nonoverlapping periods for same currency, enforced through use case + tests. |
| `budget_envelopes` | BASE; `name TEXT`; `currency_code TEXT`; `category_id TEXT? FK`; `color_token TEXT?`; `is_archived INTEGER BOOL`; `sort_order INTEGER` | Logical spending bucket independent of actual account. |
| `envelope_periods` | BASE; `envelope_id TEXT FK`; `budget_period_id TEXT FK`; `opening_rollover_minor INTEGER`; `UQ(envelope_id,budget_period_id)` | Snapshot of signed rollover into this period, frozen after period creation. |
| `envelope_movements` | `id TEXT PK`; `envelope_period_id TEXT FK`; `movement_type TEXT ENUM(allocate,release,transfer_in,transfer_out,adjustment)`; `amount_minor INTEGER` **signed**; `occurred_at INTEGER`; `source_id TEXT?`; `transfer_group_id TEXT?`; `memo TEXT?`; `idempotency_key TEXT UQ` | Append-only allocation journal; paired transfers sum to zero. Check financial currency consistency. |
| `recurring_rules` | BASE; `name TEXT`; `account_id TEXT FK`; `category_id TEXT? FK`; `envelope_id TEXT? FK`; `transaction_type TEXT ENUM(income,expense)`; `amount_minor INTEGER` **positive**; `currency_code TEXT`; `schedule_rule TEXT`; `timezone TEXT`; `next_due_at INTEGER?`; `is_active INTEGER BOOL`; `approval_required INTEGER BOOL DEFAULT 1` | User-controlled schedule; no automatic posting. |
| `recurring_occurrences` | BASE; `recurring_rule_id TEXT FK`; `due_at INTEGER`; `status TEXT ENUM(pending,approved,skipped,cancelled)`; `approved_at INTEGER?`; `posted_transaction_id TEXT? FK`; `UQ(recurring_rule_id,due_at)` | Approval is transactional and idempotent. |
| `savings_goals` | BASE; `name TEXT`; `target_minor INTEGER`; `currency_code TEXT`; `target_date TEXT?`; `status TEXT ENUM(active,completed,archived)`; `linked_envelope_id TEXT? FK` | A goal is an allocation target, not an additional bank balance. |
| `goal_movements` | `id TEXT PK`; `goal_id TEXT FK`; `amount_minor INTEGER` **signed**; `occurred_at INTEGER`; `note TEXT?`; `source_envelope_movement_id TEXT? FK` | Goal progress journal; must avoid double counting against account/envelope totals. |

**Required calculations (all in integer minor units):**

```text
account_balance = opening_balance + Σ(posted incoming flows) − Σ(posted outgoing flows)
spent_in_period(envelope) = Σ(posted expense split amounts assigned to envelope period)
allocated_net = Σ(signed envelope movements in envelope period)
envelope_remaining = opening_rollover + allocated_net − spent_in_period
unallocated_available = sum(eligible account funds) − sum(allocations represented by envelope commitments)
```

For `unallocated_available`, define **eligible account funds**, treatment of debt/negative wallet balances, allocations held in goals, and transfers before release. Do not present a global “available” figure across different currencies without conversion policy. When a spending category becomes negative, warn and confirm, then post the transaction once. Budget rollover occurs exactly once for each new period; repeated attempts must be idempotent. **An overspending warning is not a hard block.**

**Important ledger interpretation:** the `financial_transactions` table above is a simplified event model. Before implementing finance, explicitly validate its direction and transfer semantics with a double-entry style posting matrix. A stronger design can use `ledger_entries(transaction_id, account_id, signed_amount_minor)` with an enforced zero-sum per transfer. This is a Phase 2 architecture gate, not an invitation to defer ACID correctness.

#### D. Medication schedules and inventory

| Entity | Fields | Constraints / purpose |
|---|---|---|
| `medications` | BASE; `display_name TEXT`; `form TEXT?`; `strength_label TEXT?`; `instructions TEXT?`; `is_active INTEGER BOOL`; `notes TEXT?` | Store names only as user-entered values; no clinical decision engine. |
| `medication_schedules` | BASE; `medication_id TEXT FK`; `dose_label TEXT`; `schedule_rule TEXT`; `timezone TEXT`; `start_date TEXT`; `end_date TEXT?`; `is_active INTEGER BOOL`; `reminder_lead_minutes INTEGER DEFAULT 0` | User-entered schedule; use civil-time/DST policy. |
| `dose_occurrences` | BASE; `schedule_id TEXT FK`; `scheduled_at INTEGER`; `status TEXT ENUM(scheduled,taken,skipped,missed)`; `resolved_at INTEGER?`; `UQ(schedule_id,scheduled_at)` | Stable scheduled instance; never duplicate on app restart. |
| `dose_events` | `id TEXT PK`; `occurrence_id TEXT FK`; `action TEXT ENUM(taken,skipped,snoozed,corrected)`; `acted_at INTEGER`; `snooze_until INTEGER?`; `notes TEXT?`; `idempotency_key TEXT UQ` | Full action history; separate snooze from final resolution. |
| `medication_stock_movements` | `id TEXT PK`; `medication_id TEXT FK`; `change_units INTEGER` **signed**; `movement_type TEXT ENUM(restock,consumed,correction,discarded)`; `dose_event_id TEXT? FK`; `occurred_at INTEGER`; `note TEXT?` | Stock = sum of movements; consumed only after Taken confirmation; unit model must be set per medicine. |
| `refill_rules` | BASE; `medication_id TEXT FK UQ`; `threshold_units INTEGER`; `lead_days INTEGER?`; `enabled INTEGER BOOL`; `preferred_reminder_time TEXT?` | Refill reminder is advisory, not medical advice. |

Schedules should not attempt to decide safe doses, interactions or therapeutic substitutions. Time-critical delivery is **best effort within Android policy** unless exact-alarm access is legitimately approved and tested. Always display a fallback guidance state when permission is unavailable. Reconcile future notification jobs after app start, time-zone changes, app upgrade and reboot where platform support permits; Android force-stop behavior is outside app control.

#### E. Vault and password generator

| Entity | Fields | Constraints / purpose |
|---|---|---|
| `vault_items` | BASE; `item_type TEXT ENUM(login,secure_note,card,other)`; `title_ciphertext BLOB`; `payload_ciphertext BLOB`; `nonce BLOB`; `key_version INTEGER`; `is_favorite INTEGER BOOL` | Authenticated encryption at record level, even inside encrypted DB, where feasible; no plaintext URL/username/password indexes. |
| `vault_item_versions` | `id TEXT PK`; `vault_item_id TEXT FK`; `payload_ciphertext BLOB`; `nonce BLOB`; `key_version INTEGER`; `created_at INTEGER` | **Optional** limited encrypted history, with explicit retention policy. |

Password generator uses an OS-backed cryptographically secure random source, unbiased character selection, configurable length/character sets and a strength/entropy estimator. Generated secrets are ephemeral until explicitly saved to Vault. Do not log, persist to ordinary clipboard history without warning, or send them to network services.

### 5.3 Relationships, deletion and integrity

- Real `FK` constraints for ordinary links. Use `ON DELETE RESTRICT`, `SET NULL`, or `CASCADE` based on approved semantics, not convenience. Transaction and dose histories generally require archival/correction rather than accidental cascade deletion.
- For polymorphic references (`record_links`, `favorites`, `folder_memberships`, `notification_jobs`), validate type/ID in application transactions and run periodic orphan checks.
- Soft delete editable content for an agreed retention window. Explicitly define hard purge and attachment cleanup. A deleted Note must not delete a linked Task.
- Add `CHECK` constraints for nonnegative amounts where appropriate, booleans, status enums and event date ordering.
- All high-risk commands use idempotency keys and unique indexes: recurring approvals, initial rollover, expense save, dose marking, restore execution.
- Schema migrations run in controlled transactions when supported, preflight storage space and take a recoverable migration checkpoint; test upgrades from every supported prior schema.

---

## 6. State management, query strategy and data flow

### 6.1 Sources of truth

| State type | Authority | Examples |
|---|---|---|
| Persistent domain data | Encrypted SQLite | notes, tasks, calendar, ledger, med schedules, links |
| Persistent file contents | Encrypted app-private file store | attachments |
| Encryption secrets | Android Keystore-protected key envelope | DB/content encryption keys |
| Ephemeral UI/session | Zustand + local component state | active tab, temporary form draft, unlock state, filters |
| Read cache | Optional TanStack Query in-memory | derived task list, budget summary; disposable |
| OS reminders | Android scheduling service as **derived side effect** | visible notifications, alarms |
| Backup file | Externally selected encrypted snapshot | portable recovery artifact; never source of live state |

### 6.2 Write path

```text
User gesture → React Hook Form + Zod validation
  → application use case → domain invariants + authz/re-auth policy
  → repository/unit-of-work → SQLite BEGIN/COMMIT or ROLLBACK
  → DB change marker / narrow cache invalidation
  → query re-read from SQLite → UI re-render
  → notification reconciler / background platform side effect
```

Do not issue side-effect notifications *inside* an in-progress DB transaction as though they could roll back. Persist desired `notification_jobs` in the transaction and reconcile afterward.

### 6.3 Read path and querying/caching

- Presentation hooks request typed read models from repositories and subscribe to relevant table/record invalidations.
- Dashboard is a composition of module-owned read-only selectors. It does not own copied financial/task/medication data.
- For Phase 1, prefer direct SQLite query hooks and explicit re-query on focus/write. Introduce TanStack Query only if the amount of read caching warrants it. If introduced, supply local query functions, `staleTime`/invalidations, and disable remote retry/fetch assumptions.
- Avoid duplicating durable records in Zustand. Use Zustand for session and UI-only state.
- Write all complex totals in tested domain selectors or SQL read projections; ensure calculation behavior is shared across UI cards and reports.
- Queries use parameters and pagination. Notes search may use local SQLite FTS, but encrypt/search trade-offs must be assessed: FTS content lives inside encrypted DB, and search is available **only after unlock**. Vault secrets must not enter FTS.
- **No API fetching/caching in v1:** a future backend gets separate typed API clients, network cache, auth and conflict resolution. It must not be inserted into the local read/write path until sync is explicitly designed.

### 6.4 Critical workflows

**A. Lock/unlock:** app background event stores monotonic/background timestamp where possible → on foreground compare elapsed 60 s → show locked overlay → password unlock or optional enrolled biometric path → decrypt/unlock key access → rehydrate screen from DB. Active foreground use should not trigger idle lock under the chosen 60-second outside-app rule. Process death returns locked. Handle device clock changes defensively. Cover Android recents-screen privacy (`FLAG_SECURE`/screenshot policy if approved).

**B. Add expense:** choose account, amount, date, envelope/category → calculate projected remaining → if negative show amount and require affirmative confirmation → post once atomically → invalidate account/envelope/report queries. Never subtract twice when retrying or when a confirmation modal rerenders.

**C. Budget divider:** user selects available amount → distributes integer minor units among chosen envelopes → validate allocations and residual → atomic append of movements → the underlying account balance stays unchanged. For percentage division, use deterministic largest-remainder rounding to ensure allocations sum exactly.

**D. Period rollover:** when next period is first accessed/created, in one transaction read previous closing amounts, insert target `envelope_periods` with a unique constraint, and record an audit event. Re-running must return existing period without reapplying rollover. Confirm negative-deficit policy at SRS approval.

**E. Recurring payment:** deterministic schedule creates one pending occurrence → notification prompts review → user edits/approves/skips → approved occurrence posts exactly one financial transaction in the same DB transaction; unapproved occurrences never affect balances.

**F. Medicine reminder:** create unique dose occurrence → scheduler manages notification → Taken/Skipped/Snoozed action saved as event → final state updated transactionally → if Taken, inventory movement recorded in same transaction → notification reconciler reschedules or cancels. Disallow duplicate stock consumption on repeated taps.

**G. Backup:** authenticate → consistent DB snapshot plus referenced encrypted attachments and manifest → derive an encryption key using a memory-hard, salted KDF → authenticated-encrypt content and manifest → export via user-selected destination → record metadata history. Never write plaintext intermediate files to shared storage.

**H. Restore:** user selects file → authenticate/enter backup passphrase → verify format/version/MAC/decryption → inspect content counts/schema & estimated size → render restore preview and explicit destructive confirmation → restore to isolated temporary store → run integrity checks and migrations → atomic swap/controlled commit with rollback capability → reconcile notifications; do not auto-merge in v1.

---

## 7. Security and privacy architecture

1. **At rest:** SQLCipher DB encryption enabled and verified in *both debug and release*. Sensitive attachments use authenticated encryption. Use random nonces/IVs and a maintained algorithm/library (for example, AES-256-GCM via a vetted native crypto package). Do not implement custom cryptographic primitives.
2. **Key management:** Distinguish DB key, optional per-record Vault key and backup export key. Wrap device keys using Android Keystore-backed capabilities. Define precisely how password and biometric unlock release the same protected key material; a mere successful biometric prompt is insufficient without key gating. Test biometric enrollment changes and Keystore invalidation.
3. **Password storage:** Use a modern memory-hard verifier/KDF such as Argon2id when a maintained native implementation is available and performant. A random salt is mandatory; tune work factors on target phone. Never use unsalted SHA-256 for a password.
4. **Backups:** Independent, user-entered backup passphrase; authenticated encryption and a versioned manifest; unique salt and nonce per export. Do not include the device-bound Keystore private key or plaintext passwords. Document impossibility of restoring without the passphrase.
5. **Authentication:** Lock after 60 s background; opt-in biometric unlock; password always available as fallback. Rate-limit repeated failures locally; clear sensitive screens when locked.
6. **Least privilege:** No Internet permission in release unless a proven feature needs it; notification permission only when user enables reminders; exact-alarm permission only when justified; file access via SAF picker, not broad storage permissions; biometric capability invoked only if opted in. Review merged AndroidManifest, not only Expo config.
7. **Privacy:** No analytics or crash upload by default. Redact logs; disable development menus and debug logging in release. Hide secrets from notifications and recents preview. Secure clipboard handling for Vault copy actions with Android caveats.
8. **Validation:** Zod at input boundaries, domain guards inside use cases, SQL constraints at persistence boundary. Imports are hostile input: bound file sizes, record counts, decompression ratio, payload types and supported schema versions.
9. **Threat-model tests:** stolen locked phone; exported backup theft; copied SQLite file; biometric re-enrollment; rooted device; malicious backup; corrupted DB; replayed notification intent; memory pressure/process death.
10. **Dependencies:** Pin versions via lockfile, scan dependencies, inspect native package maintenance, and track advisories. No secret keys in app source, repo, CI output or APK resources.

**Critical unresolved technical decision:** SQLCipher database initialization, password-based unlock and biometric Keystore key release must be prototyped together in Phase 0. If the OS cannot securely enforce both chosen unlock paths with the selected adapter, adjust the key-management design before implementation. Document the authenticated restore and password-loss behavior in the SRS.

---

## 8. Android notification, scheduling and time rules

- All recurrence and reminders store a canonical time zone and a clear local-time interpretation. Handle DST, time-zone changes, 12/24-hour settings, edited schedules and device clock changes.
- Android 13+ notification runtime permission is separate from scheduling privileges. Android 12+ exact alarms have dedicated policy and permissions, with additional restrictions on newer versions. Do not promise minute-exact delivery when permission is denied or device policy defers work.
- Use on-device local notifications, not cloud push. For health reminders, evaluate exact-alarm policy eligibility and use only legitimate APIs. Expose delivery limitations in UI.
- Rebuild upcoming schedule from SQLite after supported restart/reboot/resume paths. Handle Android force-stop as a known OS limitation, not a bug hidden from the user.
- Medication notifications must avoid disclosing sensitive dose details on lock screens by default. Use neutral notification titles until privacy choice is specified.

---

## 9. Sequenced implementation backlog and exit gates

Priority labels: **P0** required for phase exit, **P1** high-value, **P2** later enhancement. Every phase exit requires test evidence on a physical Android device.

### Phase 0 — discovery, proof of security and project foundation

| ID | Priority | Deliverable / work item | Acceptance gate |
|---|---|---|---|
| P0-01 | P0 | Finalize SRS, UI reference review, data dictionary, ADRs | Sign off every remaining business rule, including deficits and recovery |
| P0-02 | P0 | Initialize Expo TypeScript app, Development Build, EAS config | Install and run on physical Android handset |
| P0-03 | P0 | Security spike: SQLCipher + Keystore + password + optional biometrics | DB unreadable without key; both unlock modes tested; enrollment changes handled |
| P0-04 | P0 | SQLite migrations, transactions, FK checks, restore-safe initialization | Failure rolls back; migration repeatable on test fixture |
| P0-05 | P0 | Design tokens, accessible navigation, error boundaries and quality tooling | A11y baseline; lint/type/test pass |
| P0-06 | P0 | Local reminder spike, permission probes, reboot/force-stop tests | Document supported and unsupported delivery behaviors |
| P0-07 | P0 | Encrypted backup/restore proof of concept | Round trip, wrong passphrase and tamper tests pass |
| P0-08 | P1 | CI with typecheck, lint, unit tests and Android build | Reproducible build with pinned deps |

### Phase 1 — private core productivity MVP

| ID | Priority | Deliverable / work item | Acceptance gate |
|---|---|---|---|
| P1-01 | P0 | Onboarding, password setup/unlock, optional biometric opt-in, 60 s lock | Process restart and background lock pass on device |
| P1-02 | P0 | Dashboard shell and responsive navigation | Works offline, screen reader labels and focus order verified |
| P1-03 | P0 | Notes create/edit/delete/search; autosave | Survives force close, handles large inputs and null states |
| P1-04 | P0 | Tasks and checklist, status, due date | No invalid state or duplicate reminders |
| P1-05 | P0 | Calendar events, local reminders | Date/time and notification permissions covered |
| P1-06 | P0 | Folders and optional links between Notes/Tasks/Calendar | Links survive edits; deletions do not cascade unexpectedly |
| P1-07 | P0 | Settings, theme, accessibility, permission management | Large text and TalkBack QA pass |
| P1-08 | P0 | Manual encrypted backup/restore minimal viable UI | Export, preview and restore work with Phase 1 records |
| P1-09 | P0 | Private release APK and real-device regression | Device install/upgrade and offline smoke tests pass |

### Phase 2 — finance and Tarsi-inspired Budgeter

| ID | Priority | Deliverable / work item | Acceptance gate |
|---|---|---|---|
| P2-01 | P0 | Ledger posting spec, money math, transfer double-entry review | Conservation and idempotency property tests pass |
| P2-02 | P0 | Financial accounts/wallets, income, expense, transfer, categories | Correct balance after edits/corrections |
| P2-03 | P0 | Envelope create/allocate/reallocate and Budget Divider | Allocation does not alter assets; sum exact to centavo |
| P2-04 | P0 | Overspend warning and explicit proceed action | No silent overspend; confirmation posts once |
| P2-05 | P0 | Monthly budget periods and positive rollover; deficit policy | Rollover exactly once under concurrency/retry |
| P2-06 | P0 | Recurring expense rules and pending approval queue | Unapproved items never hit balances |
| P2-07 | P0 | Spending calculator and finance Dashboard cards | Calculations match DB ledger under all fixtures |
| P2-08 | P1 | Savings goals, report filters, transaction search | No double counting of allocated savings |
| P2-09 | P0 | Backup migration and financial integrity recovery | Restore reconciles balances and schema |

### Phase 3 — medication system

| ID | Priority | Deliverable / work item | Acceptance gate |
|---|---|---|---|
| P3-01 | P0 | Medication entries and recurring schedules | Time-zone and recurrence edge tests pass |
| P3-02 | P0 | Local reminders; Taken, Skipped, Snooze | Notification and in-app actions idempotent |
| P3-03 | P0 | Dose timeline/history, missed-dose policy | No duplicate occurrence; history remains auditable |
| P3-04 | P0 | Inventory/restock/consumption and refill thresholds | Stock decreases only on confirmed Taken event |
| P3-05 | P0 | Permission-degraded UX and restart reconciliation | Clear behavior when alarms/notifications unavailable |
| P3-06 | P0 | Privacy and backup coverage | Sensitive content absent from lockscreen/logs |

### Phase 4 — secure Vault, Favorites, polish

| ID | Priority | Deliverable / work item | Acceptance gate |
|---|---|---|---|
| P4-01 | P0 | Vault encrypted CRUD, re-auth, clipboard policy | Secrets not logged, indexed in plaintext, or displayed locked |
| P4-02 | P0 | Cryptographic password generator with save-to-Vault | Randomness and input-boundary tests pass |
| P4-03 | P1 | Favorites across modules | Broken references cleaned on deletion |
| P4-04 | P1 | Backup history, preview refinements and key rotation policy | Restore and wrong-passphrase UX pass |
| P4-05 | P1 | Dashboard widgets for finance and medicine | Read-only projections reflect DB immediately |

### Phase 5 — stabilization and release hardening

| ID | Priority | Deliverable / work item | Acceptance gate |
|---|---|---|---|
| P5-01 | P0 | Full migration matrix and corrupted-backup drills | No unrecoverable partial restore |
| P5-02 | P0 | Android security/permission audit, accessibility audit | Agreed security and WCAG/Android acceptance checks pass |
| P5-03 | P0 | Performance, battery, storage and reminder load tests | Meets device budgets agreed during Phase 0 |
| P5-04 | P0 | Signed standalone offline APK, upgrade test, release notes | Installed app runs without Expo dev server or internet |
| P5-05 | P1 | Internal beta checklist and support/recovery guide | Backup/recovery documented in human-readable steps |

### Phase 6 — optional future expansion, **not committed**

CSV import/export, advanced analytics, richer recurring rules, home-screen widgets, Android tablet layouts, optional local AI, encrypted cloud backup, secure cross-device sync, iOS build, public Play Store release. Any feature requiring a backend triggers a new ADR, privacy/security review and conflict-resolution design.

---

## 10. Testing strategy and quality gates

### 10.1 Unit tests

- Domain use cases are pure TS with injected clock, ID generator, repositories, random source and crypto adapter.
- Finance: integer-currency arithmetic; splits sum exactly; account transfer conservation; overspend warning; signed rollover; idempotent occurrence approval; reverse/correction rules; mixed-currency rejection.
- Task/Notes/Folders: nesting-cycle checks; soft delete; links; sorting; search; autosave boundaries.
- Medication: schedules around midnight, DST transitions and zone travel; repeated Taken tap; snooze; stock adjustments and refill threshold.
- Security: password KDF parameters, lock timing, failed attempts, key invalidation, redaction.
- Backup: format version, manifest limits, wrong password, tamper detection, unsupported future schema.

### 10.2 Integration tests

- Run SQL migrations on a real SQLite/SQLCipher-equivalent native integration environment, not solely an in-memory mock.
- Verify foreign keys, transaction rollbacks, unique indexes, concurrent retry/idempotency, WAL behavior and encryption.
- Restore to a temporary DB, run `PRAGMA integrity_check` and `foreign_key_check`, verify counts/references and attachment hashes, then swap safely.
- Validate notification job reconciliation against a mock OS adapter and the real Android scheduling adapter in device tests.
- Verify credentials and secrets never appear in DB plaintext inspection, logs, exported archive plaintext or UI previews.

### 10.3 E2E and device tests

- Automated Android E2E using Maestro/Detox as supported by SDK, plus a physical-device manual matrix.
- Journeys: setup → lock/unlock → create Task/Note/Event → link them → backup → uninstall/reinstall → restore → verify content.
- Finance journey: add account → income → envelope allocation → overspending confirmation → transaction → rollover → recurring expense approval → confirm consistent totals.
- Medicine journey: create schedule → receive local reminder → snooze → take → stock decrease → refill alert; repeat after reboot/clock/time-zone changes.
- Vault journey: opt-in biometrics → lock → re-auth → reveal/copy secret → biometric invalidation → password fallback.
- Offline matrix: airplane mode, cold start, force close, no Wi-Fi, low storage, power saving, background restrictions, OS permission denial.
- Accessibility checks: TalkBack, increased font scale, display scaling, color contrast, focus traps, landscape where relevant, reduced motion.

### 10.4 Release quality gates

| Gate | Target |
|---|---|
| Type safety | Strict TS compilation with zero errors |
| Static quality | Lint/format/check dependencies pass |
| Unit/integration | All P0 domain invariants covered and passing; coverage threshold set during Phase 0 |
| E2E | All critical user journeys pass on targeted physical Android OS versions |
| Security | Threat model mitigations verified; secrets encrypted; least-permission manifest |
| Data | Integrity checks, rollback, migration and restore drills pass |
| Accessibility | WCAG 2.2 AA target and Android TalkBack checklist reviewed |
| Offline | No production operation requires network access or dev server |
| Release | Signed, reproducible APK; upgrade installation preserves data |

---

## 11. Deployment and packaging strategy

### 11.1 Development workflow

1. Install Node.js LTS supported by the chosen Expo SDK, Java/Android SDK as required, VS Code and Android debugging tools. Pin SDK and package versions.
2. Bootstrap `mobile/`, create the Expo Development Build with the SQLCipher config/plugin and required native adapters.
3. Install the development APK on the physical Android phone. Use Metro/dev client during coding, with device debugging. Test native integrations in development builds, not Expo Go.
4. Commit migration files with code changes. Run typecheck, lint, domain tests and device integration tests before merging.
5. Create internal APK builds using EAS Build profiles or an equivalent reproducible local Android build. `APK` is appropriate for private installation; `AAB` is primarily for Play distribution.

### 11.2 Build profiles and channels

| Profile | Purpose | Notes |
|---|---|---|
| `development` | Dev client on physical phone | Debug-only tools, separate application ID/data directory if desirable |
| `preview` | Internal signed installable APK | No debug menu; production-like permissions/encryption |
| `production-apk` | Private offline release APK | Signed, release shrinker/proguard as appropriate, no Metro dependency |
| `production-aab` | Future Play Store submission | Not part of first release |

**Signing:** Maintain controlled keystore credentials, document recovery, and never commit signing secrets. Guard against accidentally replacing a release key and losing upgrade ability. Build artifacts from EAS are fetched during development/release, but the **installed app itself remains fully offline**.

**Migration and upgrade:** App updates preserve the encrypted DB if signing identity/package name remains consistent. Backups before major migrations are recommended. Verify restore compatibility across supported versions. No OTA JS update is assumed; adding any OTA service requires a new privacy/offline threat review.

**Permissions:** Keep AndroidManifest minimal and inspect the final merged release manifest. Permit notifications/alarms conditionally and on legitimate need. Do not request contacts, SMS, call logs, broad storage, microphone, camera, or location unless a later approved module requires them.

---

## 12. Assumptions, constraints and out-of-scope

### 12.1 Hard constraints

- Single user on one Android device at a time. No shared accounts, team roles, or server access.
- Offline by default, local database, no server-side auth or financial aggregation.
- Password unlock plus optional biometric unlocking, with automatic lock 60 s after backgrounding.
- Manual encrypted backups; restore preview and history.
- Module boundaries and data integrity are mandatory even if some modules ship in later phases.
- Security principles: PoLP, secure defaults, least exposure and encrypted sensitive content.
- Finance uses integer minor units and ACID DB transactions. State has one authority.
- Permission and OS restrictions mean **not all notifications are guaranteed exactly on time**.

### 12.2 Out of initial scope

Cloud sync; online login/accounts; browser/web app; iOS build; multi-user profiles; bank/e-wallet account connections; automatic bank transaction ingestion; payment initiation; financial advice; prescription validation/medical advice; clinical decision support; guaranteed delivery of critical medical alerts; external AI APIs; public social/sharing; analytics telemetry; custom Python backend deployment; Play Store publication; automatic backups to cloud; live exchange-rate conversion.

### 12.3 Remaining decisions requiring explicit sign-off

| Decision | Proposed default | Must be settled before |
|---|---|---|
| Deficits carried across periods | Preserve signed negative deficit until explicitly funded | Finance schema and rollover UI |
| Available-to-budget definition | Sum user-selected eligible accounts minus current allocations; distinguish allocations from expenses | Finance reporting |
| Accounting corrections | Immutable posted history with reversal/correction entry | Finance ledger |
| Currency support | One currency per account/envelope; reject unsupported cross-currency moves | Finance schema |
| Password loss/recovery | No insecure bypass; recovery only from backup with export passphrase or approved recovery mechanism | Security implementation |
| Exact-alarm policy | Request only if legitimately eligible; otherwise best-effort reminder with clear warning | Medicine rollout |
| Medication units | User selects unit and dose-to-stock conversion; no automated clinical interpretation | Inventory implementation |
| Missing dose | Missed classification at a defined grace period, not automatically consumed | Medication history |
| Soft-delete retention | Establish policy before irreversible purge | Backup/restore and privacy testing |
| Note editor | Markdown/plain text MVP; rich editor deferred | Phase 1 UI |
| Lock previews | Mask app recents and sensitive notification contents by default | Phase 1 auth/UI |
| Backup packaging | One versioned encrypted archive with verified manifest and attachments | Phase 0 backup spike |

---

## 13. Definition of done and traceability

Every implementation item must include: separation-of-logic/UI/design verification, naming and folder-boundary lint checks, SRS reference; owning module; domain invariant(s); schema migration if needed; unit/integration tests; Android-device E2E check for core paths; a11y acceptance evidence; threat-model impact; offline and permission-denial behavior; rollback/recovery consideration; and updated documentation. Nothing is complete solely because the UI looks correct.

Recommended traceability identifiers: `FR-AUTH-*`, `FR-PROD-*`, `FR-FIN-*`, `FR-MED-*`, `FR-VAULT-*`, `NFR-OFFLINE-*`, `NFR-SEC-*`, `NFR-A11Y-*`, `NFR-DATA-*`, and `TEST-*`. Maintain a mapping of requirement → use case → schema → tests → phase exit.

## 14. Reference documentation and verification anchors

These are implementation research sources, not substitutes for testing the selected Expo SDK and device:

- Expo SQLite and SQLCipher: https://docs.expo.dev/versions/latest/sdk/sqlite/
- Expo notifications: https://docs.expo.dev/versions/latest/sdk/notifications/
- Expo Local Authentication: https://docs.expo.dev/versions/latest/sdk/local-authentication/
- Expo SecureStore: https://docs.expo.dev/versions/latest/sdk/securestore/
- Expo Android development builds: https://docs.expo.dev/tutorial/eas/android-development-build/
- Expo Android APK packaging: https://docs.expo.dev/build-reference/apk/
- Android alarm scheduling: https://developer.android.com/develop/background-work/services/alarms
- Tarsi product reference: https://web.tarsi.cloud/

---

**Implementation order:** Approve the SRS and unresolved policies → prove crypto/storage/notifications on the target Android phone → build Phase 1 → add a ledger-correct Finance module → add medication schedules/inventory → add Vault/Favorites → harden and package a standalone offline APK.


## 15. Revision history

| Version | Date | Change |
|---|---|---|
| 1.0 | 2026-11-20 | Initial technical architecture and implementation baseline |
| 1.1 | 2026-11-21 | Made separation of business logic, presentation UI, and design mandatory; standardized naming and folderization; added dependency-boundary enforcement and CI review gates |
