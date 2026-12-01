# CODING_PRINCIPLES.md

**Project:** Personal OS (working title)  
**Document:** Coding Principles, Conventions, and Engineering Quality Gates  
**Version:** 1.0  
**Date:** 2026-11-21  
**Status:** Proposed enforceable engineering standard. Product decisions marked **Confirmed** below are established. Tool selections and examples marked **Proposed** require Phase 0 verification.  
**Normative companions:** `TECHNICAL_PLAN.md` v1.1, `SYSTEM_DESIGN.md`, `SCREEN_FLOWS.md`, `design_guidelines.md` v1.1, `API.md`, `CI_CD_ROADMAP.md`.

## 1. Purpose and scope

This document defines how contributors and code-generation assistants must structure, write, review, test, and maintain code for Personal OS. It applies to every mobile module, native adapter, SQL migration, test, build script, and any separately approved future backend.

**Confirmed product boundaries:** One user, Android first, React Native + Expo Development Builds + TypeScript, fully functional offline, local encrypted SQLite, password unlock with optional opt-in biometrics, lock after 60 seconds in the background, manual encrypted exports with history and restore preview, and an original purple-themed interface inspired by the supplied video and Tarsi. Phase 1 prioritizes Dashboard, Tasks, Notes, Calendar, and Folders. Finance, Medicine, Vault, and Favorites follow in later phases.

### 1.1 Normative language

- **MUST / MUST NOT:** Non-negotiable code review and CI criteria.
- **SHOULD:** Default approach; deviations require a documented reason.
- **MAY:** Optional when justified by an actual requirement.
- **ADR:** Architecture Decision Record for a consequential change.
- **Confirmed:** Directly agreed product behavior.
- **Proposed:** Recommended implementation policy pending technical verification or approval.

**Precedence:** Confirmed product requirements take priority. `SYSTEM_DESIGN.md` owns domain invariants/schema proposals, `SCREEN_FLOWS.md` owns routes/workflows, `design_guidelines.md` owns design tokens/accessibility, `API.md` owns logical service contracts, and `TECHNICAL_PLAN.md` owns architecture/phase sequencing. If documents conflict, stop the affected implementation and document the discrepancy. Never silently introduce a new rule.

## 2. Non-negotiable principles

1. **Separate Logic, UI, and Design.** Domain and application operations MUST stay out of screen and style files. Rendering MUST stay out of business rules. Style definitions MUST stay out of domain and persistence code.
2. **Feature-first folder ownership.** Every feature owns its domain, application, infrastructure, presentation, design, and tests. Cross-feature access MUST use public contracts.
3. **SOLID with composition over inheritance.** Use small interfaces, dependency injection, and composable functions/components. Avoid shared base classes and broad service objects.
4. **DRY without premature abstraction.** Centralize truly shared validation, formatting, tokens, security, and transaction primitives. Do not merge different business rules solely because their code looks similar.
5. **KISS.** Implement the smallest auditable solution meeting current requirements. No mandatory backend, distributed events, microservices, generalized plugin architecture, or redundant state system in version 1.
6. **One source of truth.** SQLite is authoritative for persistent records. Zustand holds session and transient UI state only. Any cache is disposable.
7. **ACID at mutation boundaries.** Use one transaction for a business action touching several relational rows. Database constraints and idempotency protect against duplicate writes.
8. **Secure by default and least privilege.** Encrypt sensitive data, minimize permissions, authenticate protected actions, avoid exposing secrets in logs, and validate every input boundary.
9. **Accessible by design.** Semantics, TalkBack, contrast, text scaling, touch targets, and motion preferences are release requirements, not optional polish.
10. **Test behaviors and edge cases.** Test pure rules, transaction atomicity, route interactions, and Android-native functions on a physical device.
11. **Make changes reviewable.** Prefer small, cohesive commits, explicit names, descriptive error codes, documented migrations, and reproducible build steps.
12. **Never assume a future backend exists.** HTTP-style paths in `API.md` are logical contracts, not deployed endpoints. Backend code and Docker are deferred.

## 3. Mandatory architecture and dependency direction

```text
mobile/app/ (Expo Router entry points)
       |
       v
feature/presentation/ -----> feature/design/ -----> shared/design/
       |
       v
feature/application/ -----> feature/domain/
       ^
       | ports implemented by
feature/infrastructure/ -----> core/database + core/platform

shared/ui/ ---------> shared/design/
composition-root/ binds use cases, repositories, and adapters
```

| Layer | Owns | Allowed dependencies | Forbidden examples |
|---|---|---|---|
| `domain/` | Entities, value objects, pure policies, invariants, state transitions | Pure TypeScript, approved pure shared-domain helpers | React hooks, Expo, SQLite, JSX, visual tokens |
| `application/` | Commands, queries, use cases, ports, input/output DTOs, transaction coordination | Domain and small abstract ports | UI components, route files, raw SQLite, Android APIs |
| `infrastructure/` | Repository implementations, DB mappings, adapters | Application/domain contracts, core adapters | Layout decisions, React render functions, duplicated business policies |
| `presentation/` | Screens, hooks, view models, accessible interaction | Application interfaces, design tokens/styles, shared UI | SQL, encryption, wallet calculations, business status transitions |
| `design/` | Feature style modules, component visuals | Shared design tokens, static style utilities | Data fetching, JSX, domain validation, services |
| `app/` | Expo Router routes, layouts and guards | Public feature exports, navigation wiring | Queries, direct storage access, domain calculations, hard-coded styles |
| `shared/ui/` | Reusable visual primitives and accessible behavior | Shared design and generic typed props | Feature-specific finance/medication policies |
| `shared/design/` | Authoritative tokens, themes, typography, spacing, elevation | Pure static definitions | Database or session access |
| `core/` | Database, crypto, Keystore, alarms, files, platform integration | Small platform interfaces | Feature-specific UI and finance rules |
| `composition-root/` | Dependency wiring | Implementations and ports | Hidden business behavior |

**Import invariants:** Dependencies flow inward, not outward. Domain MUST NOT import application/presentation/infrastructure. Application MUST NOT import infrastructure/presentation/design. Design MUST NOT import application/domain/infrastructure. Deep imports into another module's private folders are forbidden. Detect circular imports in CI.

### 3.1 Feature structure: canonical example

```text
mobile/src/modules/tasks/
├── domain/
│   ├── entities/task.ts
│   ├── policies/task-status.policy.ts
│   └── value-objects/task-id.ts
├── application/
│   ├── dto/task.dto.ts
│   ├── ports/task.repository.ts
│   └── use-cases/
│       ├── create-task.use-case.ts
│       └── complete-task.use-case.ts
├── infrastructure/
│   ├── mappers/task-row.mapper.ts
│   └── repositories/sqlite-task.repository.ts
├── presentation/
│   ├── components/TaskCard.tsx
│   ├── hooks/useTasks.ts
│   ├── screens/TaskListScreen.tsx
│   └── view-models/task-list.view-model.ts
├── design/
│   ├── task-card.styles.ts
│   └── task-list.styles.ts
└── index.ts
```

Create only files that have an actual consumer. `mobile/app/(main)/tasks/index.tsx` is a thin route wrapper. Shared design belongs in `mobile/src/shared/design/`; shared accessible UI belongs in `mobile/src/shared/ui/components/`. Platform-native implementations belong in `core/` and module adapters, not screens.

### 3.2 API and boundary contract example (illustrative)

```ts
// modules/tasks/application/ports/task.repository.ts
export interface TaskRepository {
  getById(id: string): Promise<TaskRecord | null>;
  save(task: TaskRecord): Promise<void>;
}

// modules/tasks/application/use-cases/complete-task.use-case.ts
export function makeCompleteTask(deps: { tasks: TaskRepository; clock: Clock }) {
  return async (id: string) => {
    const task = await deps.tasks.getById(id);
    if (!task) return { ok: false as const, error: 'TASK_NOT_FOUND' };
    const completed = completeTaskPolicy(task, deps.clock.now());
    await deps.tasks.save(completed);
    return { ok: true as const, value: completed.id };
  };
}
```

The example illustrates interfaces and injection only. The actual `TaskRecord`, `Clock`, status policy, transaction boundaries, and error contracts MUST match the approved system schema and API contracts. No real SQLite calls or styles appear in the use case.

## 4. File names, identifiers, and folderization

| Artifact | Convention | Valid example | Avoid |
|---|---|---|---|
| React component or screen | `PascalCase.tsx` | `EnvelopeCard.tsx`, `TaskListScreen.tsx` | `taskcard.tsx`, `Screen2.tsx` |
| React hook | `usePascalCase.ts` | `useBudgetOverview.ts` | `budgetHook.ts` |
| Domain entity / policy / DTO | `kebab-case.ts` with role suffix where useful | `expense.policy.ts`, `budget-summary.dto.ts` | `helpers.ts`, `thing.ts` |
| Use case | `kebab-case.use-case.ts` | `post-expense.use-case.ts` | `doEverything.ts` |
| Repository adapter | `kebab-case.repository.ts` | `sqlite-task.repository.ts` | `DatabaseManager.ts` |
| View model | `kebab-case.view-model.ts` | `budget-overview.view-model.ts` | `view.ts` |
| Style file | `kebab-case.styles.ts` | `envelope-card.styles.ts` | `styles.ts` at project root |
| Theme/token module | Descriptive `kebab-case.ts` | `color-tokens.ts`, `dark-theme.ts` | `colorsFinal.ts` |
| Migration | Zero-padded counter + snake_case `.sql` | `0001_create_core_tables.sql` | `new_migration.sql` |
| Unit / UI test | `*.test.ts` / `*.test.tsx` | `post-expense.use-case.test.ts`, `TaskCard.test.tsx` | `test1.ts` |
| Android E2E | `*.e2e.ts` or framework-standard equivalent | `unlock.e2e.ts` | `test-flow.ts` |
| Route | Expo Router path conventions and kebab-case segments | `app/(main)/tasks/[taskId].tsx` | Dynamic paths tied to class names |
| Database column/table | `snake_case`; FK as `<entity>_id` | `created_at`, `envelope_id` | `createdAt` in SQL |
| Public TypeScript types | `PascalCase`; variables/functions `camelCase` | `CreateTaskInput`, `postExpense` | `create_task_input` in TS |
| Constants | Descriptive `UPPER_SNAKE_CASE` for true constants | `MAX_TITLE_LENGTH` | Magic numbers in screens |

**Folder rules:**

- Use lowercase kebab-case for feature directory names. Group by feature then layer, not by global `screens/`, `services/`, or `styles/` buckets.
- A module may export only its documented public surface through `index.ts`, using explicit named exports. Expo Router may use required default route exports.
- Keep tests adjacent to the implementation or in a consistent mirrored tree. Choose one convention per test type and enforce it.
- No `misc/`, `common/`, `temp/`, `old/`, `v2-final/`, author-specific folders, or unused placeholder scaffolding.
- A component normally has one clear responsibility. Split when it contains separate workflows or becomes difficult to test, not by arbitrary line-count quotas.
- Move a helper to `shared/` only when at least two consumers genuinely share identical semantics.
- Native/platform-specific files follow React Native conventions such as `.android.ts` only where needed.
- Make filenames and imports case-exact. CI runs on a case-sensitive environment.

## 5. TypeScript and React Native conventions

- Enable TypeScript `strict`; avoid `any`, unsafe type assertions, and unchecked non-null assertions. Parse untrusted values with runtime validation at boundaries.
- Prefer functions and discriminated unions for domain transitions, typed results for recoverable errors, and immutable updates for view state.
- Define input/output types at application boundaries. Do not pass raw SQLite row objects into screens.
- Use composition, typed props and controlled components. Avoid inheritance-based base screens and broad global contexts.
- Hooks MUST obey React hook rules. Hooks manage lifecycle and interaction, not domain invariants.
- Never perform writes during rendering. Trigger commands from deliberate actions, scheduled reconciliation services, or lifecycle effects with idempotency guards.
- Keep sensitive values out of component props and navigation parameters unless strictly needed. Do not persist secrets in Redux/Zustand/devtools or error messages.
- Async screens MUST expose meaningful loading, empty, error, and success states. Avoid duplicate submit via disabled/busy state plus backend-side idempotency.
- Keep navigation route files thin. Validate deep-link and notification parameters before accessing protected records.
- Prefer explicit interfaces and dependency injection over singletons with hidden mutable state.

## 6. State, data access, caching, and consistency

**Source of truth:** SQLite is the only authority for persisted Tasks, Notes, Events, Folders, finances, medicines, Vault metadata, and backup history. In-memory copies are derived view state.

**Write path:** `UI intent → view-model/hook → application command → domain validation → transaction-capable repository/unit-of-work → SQLite COMMIT → invalidate affected read models → UI refresh`.

**Read path:** `screen → query hook → application query → repository projection → mapper → view model → UI`. Zustand stores ephemeral UI state, navigation filters, theme/session state. If TanStack Query is adopted, use it only as a *local* query cache, never an external API dependency or second source of truth.

- Parameterize all SQL. Never concatenate user text into query syntax. Validate sortable columns against allowlists.
- Enable and test `PRAGMA foreign_keys = ON` on each connection. Version migrations and test upgrades on actual encrypted databases.
- Use transactions for multi-row mutations. An operation must either commit completely or leave no persisted partial state.
- Define uniqueness/idempotency keys for recurring approvals, rollovers, dose responses, restore operations, and retry-prone commands.
- Treat external side effects such as notification scheduling and file exports as non-transactional. Persist intended state, then reconcile adapters. Do not claim an OS notification participates in a SQLite transaction.
- Keep timestamps and schedules explicit: UTC epoch milliseconds for instants, ISO civil dates where appropriate, IANA zones for user schedules; handle time-zone and DST changes with tested policies.
- Handle cancellation, app process termination, storage full, and retry paths without silently duplicating records.
- Database migrations MUST be forward-only in a released build unless a verified reversible strategy exists. Back up safely and verify migration integrity on upgrade.

### 6.1 Finance invariants (Phase 2)

- Money MUST use integer minor units, with explicit ISO currency codes. Never use floating-point for balance arithmetic.
- Accounts represent actual funds; envelopes represent allocation constraints. Moving funds between envelopes MUST NOT create income or change total wallet funds.
- Posting, transfer splits, and allocation journals MUST commit atomically and be idempotent.
- Overspending is **allowed only after an explicit warning and confirmation**. Show negative envelope remainder clearly.
- Positive unused envelope amounts **roll forward** to the next period, exactly once. Do not silently erase deficits; exact deficit semantics remain a pending design decision.
- A recurring occurrence stays **pending** until the user approves or skips it. Approval posts once; skipped occurrences never debit funds.
- The `SYSTEM_DESIGN.md` proposed `ledger_entries` refinement MUST be resolved before shipping finance posting, rather than implementing conflicting ledgers in parallel.

### 6.2 Medicine invariants (Phase 3)

- The user enters schedules. Taken, Skipped and Snoozed are distinct actions with auditable history.
- Do not mark doses Taken because an alarm fired. Stock decrements only on an approved Taken action or an explicit manual stock adjustment, subject to final inventory policy.
- Reconstruct pending schedule jobs after restart or permission changes using persisted intent. Delivery time is subject to Android OS restrictions.
- Never offer automated clinical dosage decisions or assume missed doses should be doubled.

## 7. Security, privacy, and least privilege

1. **Password and biometric flow:** password setup is mandatory, biometric unlock is user-enabled and optional. Require unlock after 60 seconds in the background. Protect sensitive content immediately when locked, including app switcher previews where feasible.
2. **Encryption:** verify SQLCipher integration in actual Expo Development Builds. Protect key material with audited Android Keystore-backed mechanisms. Biometric success alone is not proof of data-at-rest encryption.
3. **Vault:** use authenticated encryption for secrets, re-auth for sensitive reads when required, short exposure windows, and no plaintext credential logs, backups, or clipboard persistence beyond documented behavior.
4. **Backups:** export authenticated encrypted archives, record history, validate schema and integrity, preview proposed restoration, then restore atomically with a recovery path. Never overwrite the live database before validation.
5. **Permissions:** request only when a relevant feature is first used. Notifications, exact alarms, biometrics, and file selection require individual rationale and platform-specific behavior. No blanket file-system access.
6. **Secrets:** do not commit passwords, encryption keys, signing credentials, or production secrets. `EXPO_PUBLIC_*` build variables are public and MUST NOT hold secrets.
7. **Logging:** redact passwords, Vault data, medication details, full note bodies, private paths, and backup contents. Debug builds MUST NOT weaken release encryption.
8. **Boundaries:** validate imported backups, URI/deep-link data, user input, notification actions, and storage errors. Reject corrupted/incompatible imports safely.
9. **Least privilege across code:** modules import minimal ports, platform adapters request minimal permissions, and future server identities receive narrowly scoped credentials.
10. **Sensitive threat model:** maintain `docs/threat-model.md`; document data loss, device compromise, key invalidation, lock bypass, notification disclosure, and restore rollback threats.

**Do not invent a password-recovery bypass.** Recovery semantics remain open until approved; encryption must not be weakened to enable convenience recovery.

## 8. Purple visual system, a11y, and interaction standards

- The **purple theme is confirmed**. Actual hex values and font details in `design_guidelines.md` v1.1 are **proposed**, pending contrast checks and visual approval.
- All component colors, typography, spacing, radii, shadows, elevations, and motion timing MUST reference `shared/design/` tokens or approved feature design modules. No arbitrary colors/sizes in screen `.tsx` code.
- Light and dark modes MUST both maintain readable semantic status colors. Purple communicates brand/action, not profit, medication safety, or warnings.
- Target WCAG 2.2 AA where applicable. Support Android TalkBack, descriptive roles/labels, logical focus, scalable text, error announcements, and reduced-motion preferences.
- Aim for touch targets of at least 48×48 dp. Avoid reliance on color or icons alone for budgets, dose status, form validation, and danger confirmations.
- Screen navigation MUST handle safe areas, keyboard overlap, large text, narrow phones, and orientation changes where applicable.
- Sensitive actions require clear copy and deliberate confirmation: overspending, deleting records, Vault disclosure, encrypted restore, and recurring posting.
- Component definitions and variants belong in reusable UI primitives; screen-specific styling belongs in feature `design/`. Business thresholds, money logic, and medication logic MUST NOT appear in style variants.
- Inspiration from Tarsi/video informs hierarchy only. Do not copy external branding, proprietary assets, or authenticated screen designs without rights.

## 9. Error handling and observability (offline-first)

- Use typed error codes at application boundaries. Map low-level SQLite/crypto/Android errors to safe human-readable UI messages, preserving diagnostic codes without secrets.
- Distinguish validation errors, authentication failures, permissions unavailable, corrupt/locked database, storage exhaustion, expired schedules, and user cancellation.
- Surface retry only for safe and idempotent operations. If write outcome is uncertain, query persisted state before offering a second commit.
- Keep diagnostics local by default. Any future analytics or crash upload requires a separate privacy decision and opt-in policy.
- Do not silently swallow exceptions or show success before persistence and required postconditions have been checked.

## 10. Testing and verification pyramid

| Layer | Scope | Examples | Gate |
|---|---|---|---|
| Pure unit | Domain policies, value objects, mapping | Task transitions, PHP centavo math, rollover calculations, input validation | Every business rule and edge case |
| Application unit | Use cases with mock ports/clock | Recurring approval idempotency, permission denial, confirmation required | All mutating use cases |
| SQLite integration | Real DB and migrations | FK failures, rollback, posting atomicity, encrypted reopen, backup restore | All persistent modules |
| Component/UI | Accessible interaction | TalkBack labels, error states, disabled submit, theme variants | Every interactive screen |
| Android E2E | Dev/release-like build on physical phone | Unlock/relock, cold start, reminders, app restart, offline edits, encrypted backup | Each phase release gate |
| Nonfunctional | Security, reliability, accessibility | Key invalidation, malformed import, large font, reduced motion, low storage | Pre-release audit |

Testing rules:

- Given/When/Then cases for confirmed business rules. Include failure, cancellation, retries and duplicate events.
- Test transitions and DB invariants rather than private implementation details. Use deterministic clocks and seeded temporary DBs.
- Mock the platform only for unit tests. Use a real encrypted database/native adapters for relevant integration and device tests.
- Never run tests against a user's live database or overwrite their backups.
- New bug fixes SHOULD include a regression test. Migrations require upgrade/restore test fixtures.
- Suggested coverage policy (**Proposed**): 100% of critical decision branches for finance/auth/backup/medicine, with meaningful suite-wide coverage goals decided in Phase 0. Coverage percentage alone is not the release gate.

## 11. Formatting, static analysis, and CI gates

**Proposed tools (pin versions after SDK compatibility review):** ESLint with React/React Hooks/TypeScript rules, import-boundary plugin or equivalent, Prettier, strict `tsc --noEmit`, dependency-cycle detector, file-naming validator, Vitest or Jest as chosen for Expo compatibility, React Native Testing Library, Maestro or Detox for Android E2E. Use one consistent package manager with a committed lockfile.

Every pull request MUST pass:

- [ ] Formatting, type-checking, lints, React Hooks rules, import-boundary checks, cycle checks, filename/path conventions.
- [ ] Unit tests and affected integration tests, including negative and retry cases.
- [ ] No direct SQL, security key handling, or domain arithmetic in presentation/design/route files.
- [ ] All new styles use centralized design tokens; both themes and accessibility states considered.
- [ ] Relevant schema migrations are versioned, reviewed, and upgrade-tested.
- [ ] No plaintext secrets, debug-only security bypasses, or unauthorized permissions.
- [ ] Updated service contracts, relevant docs, and architectural decision records when behavior or dependency direction changes.
- [ ] Android device smoke tests for changed native integrations; release signing and backup recovery validated before distribution.

GitHub Actions MUST block merge/release when required checks fail. Do not use CI to publish private phone data. Release APK builds must use protected signing credentials and explicit versioning. Optional future Python/FastAPI lint, tests, Docker, and VPS checks apply only after Phase 6 approval.

## 12. Code review and change-management checklist

Before implementation:

1. Identify feature owner and impacted modules.
2. Link to the requirement, domain rule, route, and logical operation in companion docs.
3. Identify any unresolved business choice. Do not encode an unapproved assumption as final behavior.
4. Decide if schema or permissions change. Define migration/rollback and user-data safety.

During implementation:

5. Build pure domain policy and application contract first for rule-heavy features.
6. Implement repositories/platform adapters behind interfaces and transactional boundaries.
7. Add thin view models/hooks, accessible UI components, and separate design styles.
8. Implement error, cancellation, duplicate-submit and offline paths.
9. Add focused tests for the layers changed.

Before merge:

10. Confirm correct names, folder placement, public exports, and no forbidden imports.
11. Confirm SQLite persistence and cache consistency, mutation side effects, secure handling, and a11y.
12. Record an ADR for new architectural conventions. Update companion docs and tests.
13. Attach test evidence and device results for security-critical/native changes.

**Reject a change if:** It adds business calculations to a `.tsx` screen; executes raw SQL in a hook; creates a second persistent source of truth; hardcodes styling outside the design system; bypasses auth to simplify testing; posts recurring expenses without approval; silently discards financial deficits; introduces a new HTTP runtime dependency to ordinary offline use; or lacks error handling for a risky mutation.

## 13. Phase-specific implementation standards

| Phase | Engineering gate |
|---|---|
| Phase 0: Foundation | Repo structure, naming and boundary lints, TypeScript strict mode, device-verified SQLCipher, password/key/biometric feasibility, migration runner, CI baseline, purple tokens |
| Phase 1: Core productivity | Layer-separated Tasks/Notes/Calendar/Folders/Dashboard, read-only Dashboard projections, optional links, local search, accessible navigation, offline correctness |
| Phase 2: Finance | Approved ledger architecture, integer-money model, ACID posting and allocations, warning-confirmed overspend, positive rollover, recurring approval idempotency, finance regression suite |
| Phase 3: Medication | Auditable Taken/Skipped/Snoozed history, schedule/inventory invariants, permission-aware alarm reconciliation, reboot/time-zone scenarios |
| Phase 4: Vault/utilities | Encrypted records, CSPRNG password generation, explicit authentication gates, Favorites and secure backup UX |
| Phase 5: Hardening | Device E2E suite, a11y contrast review, encrypted restore drills, performance, security test matrix, signed private APK |
| Phase 6: Optional backend | Separate ADR/threat model/API design, versioned server contracts, CI secrets, isolated staging/production, container/VPS runbooks. Never prerequisite for offline app. |

## 14. Open implementation decisions

These items MUST be resolved by the owning phase before code depending on them is finalized:

| Decision | Why it matters | Owner/gate |
|---|---|---|
| Exact SQLCipher/Keystore and biometric key-recovery integration | Native compatibility, security, loss-of-access handling | Phase 0 security spike |
| Password recovery behavior and invalidation after biometric changes | Data-loss and unlock semantics | Phase 0/SRS approval |
| Precise purple token values, font and icon library | Contrast and visual consistency | UI review before screen polish |
| Query cache adoption vs repository-only hooks | Avoid two sources of truth | Phase 0–1 ADR if introduced |
| Ledger posting model and negative envelope carry-forward | Cross-table finance invariants | Phase 2 domain sign-off |
| Recurring occurrence due-generation cadence and approval UX details | Notification/idempotency behavior | Phase 2 flow review |
| Dose stock units, missed-dose thresholds, time-zone/DST behavior | Accurate stock and reminder semantics | Phase 3 domain sign-off |
| Backup recovery format, passphrase rules, and failed-restore behavior | Recoverability and confidentiality | Phase 0 foundation; Phase 4–5 UX |

## 15. Definition of done

A code change is **done** only if its behavior matches agreed requirements, its UI/logic/design are correctly separated, naming and folderization follow this standard, data is transactionally consistent, security/a11y requirements are met, tests pass at appropriate layers, affected specifications stay synchronized, and the code works offline on the target Android device.

This is a coding standard and implementation policy, not evidence that the app, encryption, tests, or CI workflows have already been implemented.
