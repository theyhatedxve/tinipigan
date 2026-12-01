# ADR-0002: Feature-First Modular Architecture and Layer Boundaries

**Date:** 2026-11-30  
**Status:** Accepted  
**Related:** `CODING_PRINCIPLES.md` §2–§4, `TECHNICAL_PLAN.md` §2, `SRS.md` (`BR-06`)

## Context

The initial Expo scaffold placed prototype files under `tinipigan/src/features/` and `tinipigan/src/design/`. To prevent UI, styling, persistence, and business rules from coupling as modules grow (Tasks, Notes, Calendar, Folders, Finance, Medicine, Vault), a strict enforceable folder and import architecture is required.

## Decision

Align `tinipigan/src/` to the canonical layout in `CODING_PRINCIPLES.md`:

- `src/app/` — Thin Expo Router routes and layouts only (no queries, business logic, or inline style definitions).
- `src/core/` — Platform and infrastructure primitives (`db/`, `crypto/`, `auth/`, `backup/`, `notifications/`, `files/`, `clock/`, `errors/`, `observability/`).
- `src/modules/<feature>/` — Feature-owned vertical slices with strict layers:
  - `domain/` (pure TypeScript entities, policies, value objects)
  - `application/` (use cases, ports, DTOs)
  - `infrastructure/` (SQLite repositories, mappers)
  - `presentation/` (screens, components, hooks, view models)
  - `design/` (feature styles only)
  - `index.ts` (explicit public export surface)
- `src/shared/design/` — Authoritative theme tokens (purple theme, spacing, typography, radii).
- `src/shared/ui/` — Reusable accessible UI primitives.
- `src/composition-root/` — Dependency wiring binding adapters to use cases.

Dependencies flow strictly inward (`presentation` -> `application` -> `domain`; `infrastructure` implements `application` ports). Create files only when an actual consumer exists.

## Consequences

- **Positive:** Pure domain logic is fast to unit-test without React Native or SQLite; UI and design stay decoupled from persistence and security rules.
- **Migration Task:** Existing prototype files in `tinipigan/src/features/` and `tinipigan/src/design/` will be migrated to this structure during `P0-05`.
