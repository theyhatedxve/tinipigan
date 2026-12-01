# CI_CD_ROADMAP.md

**Project:** Personal OS (working title)  
**Version:** 1.0, proposed delivery architecture  
**Date:** 2026-11-21  
**Status:** Planning specification; no CI, server, container image, or GitHub workflow is deployed  
**Companions:** `TECHNICAL_PLAN.md`, `SYSTEM_DESIGN.md`, `SCREEN_FLOWS.md`, `design_guidelines.md`, `API.md`

## 0. Decision record and scope

**Confirmed product baseline (C):** Single-user, Android-first, offline-first application using React Native, Expo Development Builds, TypeScript, and local encrypted SQLite (SQLCipher integration requires a Phase 0 proof). Password unlock, opt-in biometrics, background lock after 60 seconds, manual encrypted exports with history and preview, and a private Android APK. Development takes place in VS Code with a physical Android device. No production API, online accounts, cloud sync, or VPS is needed for version 1.

**Proposed delivery practices (P):** GitHub Actions for continuous integration, Expo Application Services (EAS) or reproducible local builds for private APK distribution, signed releases, staged channel promotion, protected environments, artifact checksums, and change-controlled migrations.

**Deferred architecture (D):** An optional Python/FastAPI backend on a VPS. The requested Dockerfile, Compose, staging/production orchestration, SSH deployment, and blue/green zero-downtime choreography are **conditional design specifications only**. Building or deploying a backend requires a separate approval and architecture decision record (ADR). The mobile app must remain useful with airplane mode on even if a backend is introduced.

**Non-negotiable separation:** Device SQLite is the mobile source of truth. A future server must use a separate persistence model (PostgreSQL proposed), a clearly specified sync/conflict protocol, and explicit authentication and consent. VPS migrations never modify a phone's SQLite database; mobile database migrations run in the installed application's startup/upgrade lifecycle.

Status notation throughout: **C** confirmed requirement, **P** proposed delivery choice, **D** deferred future capability, **N/A** not applicable to current mobile runtime.

## 1. Delivery topology

```text
GitHub repository (source, reviews, CI)
  ├─ PR checks: format / lint / TypeScript / unit / SQLCipher migration checks
  ├─ Android instrumented + physical-device security/recovery acceptance
  ├─ Protected preview builds: EAS development/preview APK (proposed)
  └─ Approved release: signed, versioned private Android APK + checksums
         └─ Physical Android phone
                ├─ UI / domain use cases
                ├─ Android Keystore + SQLCipher local DB
                ├─ local notifications + alarms
                └─ user-directed encrypted backup/export/import

DEFERRED (requires ADR, never needed for v1)
  GitHub Actions → container registry → VPS via restricted SSH
     ├─ HTTPS reverse proxy with health-based switching
     ├─ FastAPI blue and green slots, one active
     └─ PostgreSQL with externally backed-up persistent volume
```

Delivery environments are **build/test tiers**, not required internet-connected runtime environments:

| Tier | Mobile version 1 | Optional future VPS |
|---|---|---|
| Local development | VS Code, Expo Development Build, physical Android; fake/test data only | Docker Compose isolated dev stack |
| CI | Noninteractive, synthetic fixtures, no real secrets or personal data | Container build, API tests, scan, ephemeral DB |
| Preview / staging | Installable signed or controlled pre-release APK with separate package ID where useful; test-only DB | Private staging domain, separate credentials and PostgreSQL |
| Production | Signed APK, stable package ID/signing identity, real user local data, no backend dependency | Production host/domain, separate credentials, backups, health checks and deployment approval |

**Privacy boundary:** Never upload the user's plaintext Vault, finance records, medicine records, live encrypted DB, real recovery material, or backup passphrases to CI, artifact storage, log services, issue trackers, or a proposed VPS.

## 2. Twelve-Factor App checklist with applicability

The Twelve-Factor methodology was created for networked services. The table separates useful engineering ideas from factors which do not literally apply to an offline Android binary.

| Factor | Android app, current scope | Optional FastAPI on VPS | Evidence / acceptance gate |
|---|---|---|---|
| I. Codebase | **Adapted:** one version-controlled repository, tagged releases (P) | **Target:** one tracked backend codebase per deploy | Git tag/commit and artifact provenance |
| II. Dependencies | **Applicable:** lockfile, reproducible Expo/native dependencies | **Target:** pinned Python packages with lock/hashes | Fresh CI install succeeds; dependency audit |
| III. Config | **Adapted:** public build flags in app config; private runtime keys in Android Keystore, never env or bundle | **Target:** environment injection and secret-file/mounted-secret support | No secrets in app binary, repo, logs, or image |
| IV. Backing services | **N/A literally:** local embedded SQLite, not attached network service | **Target:** PostgreSQL attached via config, scoped credentials | DB connectivity and least privilege tests |
| V. Build/release/run | **Adapted:** separate APK build, signature/versioned release, install/run | **Target:** immutable image → promoted digest → container run | Same artifact promoted, no rebuild during deployment |
| VI. Processes | **N/A literally:** Android lifecycle, foreground/background rules and durable SQLite | **Target:** stateless API processes | Kill/restart API without data loss |
| VII. Port binding | **N/A:** no HTTP listener in v1 | **Target:** API binds internal configurable port | Reverse proxy routes only to ready service |
| VIII. Concurrency | **Adapted:** serialized local writes, jobs subject to Android scheduler constraints | **Target:** scale API workers, externalize state | Concurrent request/idempotency tests |
| IX. Disposability | **Adapted:** foreground interruption, crash-safe transactions, resume after unlock | **Target:** quick boot, SIGTERM drain, readiness state | Abrupt-kill/restart tests |
| X. Dev/prod parity | **Adapted:** same SQLCipher and native adapters in development builds and release builds, differing test data | **Target:** staging uses equivalent DB, image, proxy topology | Migration and smoke tests in staging |
| XI. Logs | **Adapted:** minimum redacted device diagnostics, no sensitive data leakage | **Target:** structured stdout/stderr forwarded by host | Scrub tests; retention/access policies |
| XII. Admin processes | **Adapted:** explicit local migration/restore maintenance pathways | **Target:** one-off migration jobs with deploy locking | Versioned reversible-or-forward-only migration drills |

Checklist convention: a row marked **Target** is a future condition, not evidence of compliance. No claim of full Twelve-Factor compliance for the offline mobile app.

## 3. Repository and build layout (proposed)

```text
personal-os/
├── mobile/
│   ├── app/                        # Expo Router screens
│   ├── src/
│   │   ├── core/                   # auth, crypto, database, scheduling
│   │   ├── modules/                # dashboard, tasks, notes, calendar, folders,
│   │   │                           # finance, medicine, vault, favorites
│   │   └── shared/                 # accessible UI, tokens, validation
│   ├── assets/
│   ├── migrations/                 # versioned SQLCipher SQLite migrations
│   ├── app.config.ts
│   ├── eas.json
│   └── package.json
├── backend/                       # D: do not implement in v1
│   ├── app/{api,domain,services,infra}/
│   ├── migrations/                 # D: Alembic PostgreSQL migrations
│   ├── tests/
│   ├── Dockerfile                  # D: sample in section 7
│   ├── compose.yaml                # D: local/staging reference
│   └── pyproject.toml
├── scripts/
│   ├── validate-release.sh         # P
│   └── device-migration-check.sh   # P
├── .github/workflows/
│   ├── ci.yml                       # P: PR checks
│   ├── android-preview.yml          # P
│   ├── android-release.yml          # P: approval required
│   └── backend-deploy.yml           # D: gated and absent until approved
└── docs/
    ├── TECHNICAL_PLAN.md
    ├── SYSTEM_DESIGN.md
    ├── SCREEN_FLOWS.md
    ├── design_guidelines.md
    ├── API.md
    └── CI_CD_ROADMAP.md
```

The paths are intended file mappings, **not** proof of existing source files. If documents stay at the repository root rather than under `docs/`, link them instead of maintaining duplicate divergent copies.

## 4. Environment variables and secret ownership

### 4.1 Mobile build-time reference (P)

| Key | Scope / examples | Secret? | Release control |
|---|---|---|---|
| `APP_ENV` | `development`, `preview`, `production` | No | Validate against EAS profile |
| `EXPO_PUBLIC_LOG_LEVEL` | `debug` dev, `warn` release | No | Strip PII and disable verbose security logs |
| `EXPO_PUBLIC_ENABLE_DEV_TOOLS` | `true` dev only, `false` release | No | CI rejects release if enabled |
| `ANDROID_APPLICATION_ID` | package ID per channel; exact ID TBD | No | Production ID remains stable across upgrades |
| `ANDROID_VERSION_CODE` | monotonic integer | No | Prevent downgrade/collision |
| `SQLCIPHER_ENABLED` | build assertion, required `true` | No | Native runtime proof, no plaintext fallback |
| `EAS_BUILD_PROFILE` | `development`, `preview`, `production` | No | Correct build distribution/format |
| `EXPO_TOKEN` | EAS authentication for approved CI builds | Yes | CI secret only, short-lived/least privilege when supported |
| Android signing keystore/password | Signing system or secure EAS store | Yes | Restricted release access; documented escrow/recovery |

Never configure `DATABASE_KEY`, `VAULT_KEY`, `USER_PASSWORD`, or `BACKUP_PASSPHRASE` in environment variables. They belong to local password-derived/Keystore-wrapped runtime flows. Any `EXPO_PUBLIC_*` value is bundled for clients and **is not secret**. No `API_BASE_URL` exists in v1; adding one requires an ADR and an offline behavior analysis.

### 4.2 Optional server configuration (D)

| Key | Development | Staging | Production | Handling |
|---|---|---|---|---|
| `APP_ENV` | `development` | `staging` | `production` | Strict validation |
| `APP_PORT` | `8000` | Internal `8000` | Internal `8000` | Do not expose on public host |
| `DATABASE_URL` | Isolated local PostgreSQL | Separate staging PG | Separate prod PG | Secret, injected at runtime |
| `LOG_LEVEL` | `debug` with synthetic fixtures | `info` | `warn`/`info` redacted | No sensitive payloads |
| `ALLOWED_ORIGINS` | Local test origins | Exact staging origins | Exact prod origins | Never unrestricted wildcard with credentials |
| `SECRET_KEY` or signing secrets | Local test secret | Staging-only | Production-only | Secret manager/mounted file, rotate |
| `API_IMAGE_DIGEST` | Built candidate | Approved tested digest | Same promoted digest | Immutable images |
| `RELEASE_ID` | Commit SHA | Commit/tag SHA | Approved tag SHA | Observability and rollback |

Avoid putting passwords in shell command arguments, Compose files, or GitHub logs. Use a VPS-side protected secret store or mounted secret files with strict host permissions; the Python app must explicitly support the chosen `_FILE`/secret-file loading contract. If a registry credential is necessary, prefer a restricted credential and avoid retaining it in world-readable Docker config.

## 5. Staging versus production orchestration

| Control | Mobile preview | Mobile production | Optional VPS staging | Optional VPS production |
|---|---|---|---|---|
| Data | Synthetic only | Private device SQLite | Synthetic/anonymous only | Separately protected server data if ever approved |
| Package/hostname | Distinct package ID proposed | Stable unique package ID | Separate domain and network | Production domain, HTTPS/HSTS |
| Secrets | Test signing and dev config | Protected signing key | Distinct secret set | Production secrets, least privilege |
| Tests | Device smoke/reinstall | Upgrade + restore drill before signing | Integration/migration/smoke | Readiness/error-rate checks after switch |
| Approvals | Developer initiated | Manual release approval | Restricted deploy branch | Protected GitHub environment + human approval |
| Rollback | Reinstall preview or restore test fixture | Old binary only if schema-compatible; else validated backup recovery | Revert image digest if schema-compatible | Traffic switch to previous slot if schema-compatible |
| Monitoring | Local redacted diagnostics | User-controlled private diagnostics only | Infra logs, synthetic probes | Infra and app readiness probes; retention policy |

**Staging/prod parity for future services:** Same major PostgreSQL version, same migration mechanism, same reverse proxy configuration family, same runtime Docker image digest and endpoints. Hostnames, credentials, data and capacity differ. Never connect staging to production data by default.

## 6. CI/CD workflows and quality gates

### 6.1 Event-to-job map (P)

| Trigger | Pipeline | Required gates | Result |
|---|---|---|---|
| PR into `main` | `ci.yml` | Checkout, Node/toolchain pinning, lockfile install, formatting, lint, TypeScript, unit/domain tests, React Native UI tests, schema checks, dependency and secret scans | Reviewable check report; no production secrets |
| PR touching DB/native crypto | Expanded CI + physical device acceptance | SQLCipher open/close, Keystore, password/biometric fallback, corrupted DB, prior-version migration, no plaintext fallback | Security sign-off |
| Merge to `main` | Preview build, manually controlled if cost constrained | All PR checks plus build-profile assertions | Development/preview APK |
| Manual pre-release | `android-preview.yml` | Release candidate version, synthetic E2E, install/smoke on physical phone, offline regression | Approved RC |
| Version tag `vX.Y.Z` + approval | `android-release.yml` | Tag/ref provenance, signed production APK, checksum, version code, package ID, permissions diff, upgrade/restore drill | Private distributable APK + release notes |
| Future backend PR (D) | Container CI | Static checks, Python tests, migration lint/drill, image scan, SBOM, API contract tests | Digest-pinned candidate image |
| Future backend deployment (D) | Protected staging→production workflow | Staging smoke, DB backup/checkpoint, approval, health-based switch and rollback gates | VPS deployment audit record |

### 6.2 Test pyramid and release gates

1. **Fast tests:** TypeScript formatting, linting, `tsc --noEmit`, domain unit tests (task state, budget amounts/rollover/overdraft confirmation, recurring approval idempotency, medication statuses), component tests and accessible labeling.
2. **Database integration:** Real SQLCipher-enabled SQLite on supported native runtime, foreign key checks, unique/index constraints, transaction interruption/rollback, migration checksum validation, re-run migrations safely, and large encrypted-backup tests.
3. **Android physical-device E2E:** First-run onboarding; password unlock; optional biometrics enable/disable; 60-second background lock; task/note/calendar/folder CRUD; offline/airplane-mode use; OS restart/resume; denied notification permission; alarm reliability limitations; secure export/preview/restore; low storage and corrupted archive behavior.
4. **Phase-specific additions:** Finance atomic ledger/envelope and overspend warning; recurring approval-before-post; medicine Taken/Skipped/Snooze + inventory/refill; Vault step-up authentication; safe document/file picker behavior.
5. **Release review:** Dependency/SBOM scan, secret scan, binary permission review, release-build SQLCipher assertion, backup compatibility matrix, accessibility audit (TalkBack, minimum targets, text scaling, WCAG 2.2 AA targets), manual install/upgrade and version/signature check.

**Merge policy (P):** Failed gates block merge; production release additionally needs explicit approval and a recorded tested APK hash. CI must never use a real private data backup as a fixture. Self-hosted GitHub runners require hardening and must not execute untrusted PR code with deployment secrets.

### 6.3 GitHub Actions workflow outline (illustrative, not yet implemented)

```yaml
# .github/workflows/ci.yml (P: adapt commands to actual package scripts)
name: CI
on:
  pull_request:
  push:
    branches: [main]
permissions:
  contents: read
jobs:
  mobile-checks:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@<PINNED_COMMIT_SHA>
      - uses: actions/setup-node@<PINNED_COMMIT_SHA>
        with:
          node-version-file: .nvmrc
          cache: npm
          cache-dependency-path: mobile/package-lock.json
      - run: npm ci
        working-directory: mobile
      - run: npm run lint && npm run typecheck && npm test -- --runInBand
        working-directory: mobile
      # Native SQLCipher/Keystore checks require the approved Android device job.
```

Pin third-party actions to immutable commits. The placeholder SHA values are intentionally not runnable until vetted versions are selected. No token or signing secret is exposed to PR jobs.

### 6.4 Android release workflow (P)

1. Freeze release candidate from reviewed commit and bump `version` plus monotonic Android `versionCode`.
2. Run CI and physical-device upgrade tests against prior supported application versions and preserved encrypted test data.
3. Confirm package ID, signing identity, permissions, encryption/native code present, backup compatibility and notifications behavior.
4. Build using an approved EAS profile or a reproducible local Gradle build. For a private installation, generate an APK; future Play publishing would use an AAB and is out of scope.
5. Record artifact SHA-256 checksum, build profile, Git commit/tag, EAS build identifier (if used), signing certificate fingerprint, release notes and migration range.
6. Publish only through private controlled distribution (restricted release asset/manual transfer). Avoid bundling or posting private data or keystores.
7. Install on the physical Android phone and run post-install offline smoke tests, including existing local data retention and 60-second app lock.
8. If release validation fails, stop distribution. Restoring an old APK may not reverse a forward-only DB migration; use an approved, tested backup/restore recovery procedure rather than assuming downgrade.

**Illustrative EAS intent** (`mobile/eas.json`, profiles and names subject to Expo SDK validation):

```json
{
  "build": {
    "development": { "developmentClient": true, "distribution": "internal", "android": { "buildType": "apk" } },
    "preview": { "distribution": "internal", "android": { "buildType": "apk" } },
    "production": { "distribution": "internal", "android": { "buildType": "apk" } }
  }
}
```

This is a profile example, not an approved runnable final config. EAS services/build storage require network connectivity **during build/distribution**, but the **installed application does not**. Confirm the cloud-build trust boundary for native source/signing. A local build option is appropriate if avoiding remote build services is required.

## 7. Containerization plan for optional FastAPI backend (D)

### 7.1 Policy and prerequisites

**Do not containerize the Android app runtime.** Android APKs execute on the device. Docker is for a separately approved future FastAPI server, CI integration dependencies, or isolated developer tools. Do not add a server merely to satisfy Twelve-Factor or Docker deployment checklists.

Before implementing `backend/`, approve an ADR describing: use case; user identity/authentication; device-to-server consent; encryption transport; offline write queue; sync conflict resolution; data retention/deletion; key ownership; backend database choice; threat model; hosting budget; and fallback behavior when internet is unavailable.

### 7.2 Multi-stage Dockerfile anatomy (illustrative)

```dockerfile
# backend/Dockerfile — D: template, not built or deployed
# Pin an approved Python minor version AND immutable image digest in implementation.
ARG PYTHON_VERSION=3.13
FROM python:${PYTHON_VERSION}-slim AS builder
ENV PYTHONDONTWRITEBYTECODE=1 PIP_DISABLE_PIP_VERSION_CHECK=1
WORKDIR /build
COPY requirements.lock ./
# Requires audited hashes in requirements.lock, generated by chosen resolver.
RUN python -m venv /opt/venv && \
    /opt/venv/bin/pip install --no-cache-dir --require-hashes -r requirements.lock

FROM python:${PYTHON_VERSION}-slim AS runtime
ENV PYTHONDONTWRITEBYTECODE=1 PYTHONUNBUFFERED=1 PATH=/opt/venv/bin:$PATH
WORKDIR /app
RUN groupadd --system app && useradd --system --gid app --home /nonexistent app
COPY --from=builder /opt/venv /opt/venv
COPY app/ /app/app/
USER app
EXPOSE 8000
# App must implement /health/live and /health/ready, without leaking secrets.
HEALTHCHECK --interval=30s --timeout=3s --start-period=20s --retries=3 \
  CMD python -c "import urllib.request; urllib.request.urlopen('http://127.0.0.1:8000/health/ready', timeout=2)" || exit 1
CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000"]
```

Controls: explicit build/runtime stages; dependency lock and hash verification; no `pip install` from floating unreviewed dependency ranges; non-root runtime; no `.env` or key material copied; small `.dockerignore` excluding VCS, backups, virtualenvs, keys and data; base image digest pinning after verification; read-only filesystem where compatible; `no-new-privileges`; CPU/RAM/PID limits and vulnerability/SBOM scanning. A production image should be built once in CI, signed or attested where available, and promoted by **digest**, not rebuilt on VPS. This template assumes a future `requirements.lock` and `app.main:app`, neither exists yet.

### 7.3 Docker Compose staging pattern (illustrative)

```yaml
# backend/compose.yaml — D: isolated development/staging reference, not production-ready
services:
  api:
    image: ${API_IMAGE_DIGEST:?set_approved_image_digest}
    restart: unless-stopped
    environment:
      APP_ENV: ${APP_ENV:?required}
      APP_PORT: "8000"
      DATABASE_URL_FILE: /run/secrets/database_url
    secrets: [database_url]
    expose: ["8000"]
    read_only: true
    tmpfs: ["/tmp:rw,noexec,nosuid,size=64m"]
    security_opt: ["no-new-privileges:true"]
    depends_on:
      postgres:
        condition: service_healthy
    healthcheck:
      test: ["CMD", "python", "-c", "import urllib.request; urllib.request.urlopen('http://127.0.0.1:8000/health/ready',timeout=2)"]
      interval: 15s
      timeout: 3s
      retries: 4
  postgres:
    image: postgres:<APPROVED_VERSION_AND_DIGEST>
    restart: unless-stopped
    environment:
      POSTGRES_DB: personal_os
      POSTGRES_USER: personal_os_app
      POSTGRES_PASSWORD_FILE: /run/secrets/db_password
    volumes: ["postgres_data:/var/lib/postgresql/data"]
    secrets: [db_password]
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U personal_os_app -d personal_os"]
      interval: 10s
      timeout: 3s
      retries: 5
    # Deliberately no public host port.
secrets:
  db_password:
    file: ./secrets/db_password
  database_url:
    file: ./secrets/database_url
volumes:
  postgres_data: {}
```

**Security caveats:** The file-based secrets above are **examples for a restricted local/staging host**, not an assertion that Compose creates an encrypted secret manager. Protect file ownership/modes and directory permissions. Application code must implement `DATABASE_URL_FILE` reading. Replace placeholder image strings, select supported Compose/runtime versions and validate config before use. Keep the database port private. Production blue/green uses **two API slots + a reverse proxy + one shared managed/persistent database**, not two separately writable databases with divergent states. Never run production migrations independently from both slots.

## 8. Future VPS topology and pull-over-SSH choreography (D)

### 8.1 Minimum infrastructure requirements

- VPS with supported patched Linux, dedicated unprivileged deployment user, narrowly scoped SSH key, disabled password authentication where feasible, SSH host-key verification, host firewall, HTTPS termination, and only required inbound ports (typically 80/443 and restricted SSH).
- Container registry with immutable image digest and read-only pull token. GitHub Actions deploy job uses a protected `production` environment; preferably short-lived deployment credentials and pinned actions.
- Reverse proxy (Caddy, Nginx or Traefik after selection) with health-aware blue/green routing, proper TLS and security headers; proxy configuration validated and reloaded atomically.
- PostgreSQL on a private network or managed service with a dedicated least-privilege application role; migration role separate from runtime role. Scheduled encrypted off-host backups with test-restores and documented retention.
- VPS-side deployment state: `/srv/personal-os/{releases,active,previous,config}` or an equivalent restricted directory, secret files outside Git, image digest manifest, migration log, audit log and health probe configuration.
- Separate staging and production resources, database credentials, domain names, secret stores and GitHub environment approvals.

### 8.2 First-time VPS setup sequence

1. Approve the future-backend ADR and domain/data-processing model. Create staging before production.
2. Provision host, system accounts, firewall, security updates, SSH restricted key and known-host fingerprint. Confirm server authentication before giving CI deploy access.
3. Provision TLS-enabled reverse proxy and private network; disable direct public API/DB ports.
4. Provision PostgreSQL, runtime and migration credentials, secret files and encrypted off-host backup schedule. Restore a backup in a drill environment.
5. Deploy a **test** digest, run health probes, rotate test secrets, verify logs contain no personal data, and validate a failed-release rollback.
6. Register staging/prod protected GitHub environments, branch/tag restrictions, access reviews and change approvals.

### 8.3 Standard deploy, with hard stop conditions

```text
A. CI builds and scans immutable image → records image digest + SBOM + tests
B. Staging pulls exact digest → checks config/secret references → runs DB migration rehearsal
C. Staging smoke / security / health / rollback tests pass
D. Production approval + SSH host verification + least-privilege deploy identity
E. Acquire deployment lock; record current/previous image digests and schema version
F. Check server disk, database health, backup recency; take/verify pre-deploy backup
G. Validate migration's compatibility with both old and new application versions
H. Apply one-time expand-only or backward-compatible database migration
I. Pull exact digest on VPS; start INACTIVE (green) slot against shared PostgreSQL
J. Verify startup readiness + real dependency check + synthetic authenticated smoke tests
K. Atomically shift proxy traffic from active blue to healthy green; no in-place restart
L. Monitor errors, latency, resource consumption and database metrics
M. On pass: record release and retain previous slot for approved rollback window
N. On failure: switch proxy back to old ready slot, preserve diagnostic record,
   and do NOT casually reverse database migrations
O. After compatibility window: retire old slot; later run separate contract migration
```

**Deployment mechanism (P):** From a protected GitHub Actions job, connect via SSH to the **approved** host with host-key pinning; invoke a restricted server-side deployment script with **only** the tested image digest and release ID. The VPS performs the registry pull, Compose or container launch, migration job, readiness checks and proxy switch. Avoid copying the entire working tree to the VPS or executing arbitrary unreviewed shell supplied by a CI job. Do not use `StrictHostKeyChecking=no`, deploy as root, or pass secret values in SSH command arguments. Disable parallel deployments through GitHub concurrency plus a VPS-side lock.

### 8.4 Zero-downtime is conditional, not guaranteed

Zero-downtime swaps require: two running API slots; spare host resources; readiness probes (not merely TCP-open checks); connection draining; reverse proxy that can switch atomically; old/new schema compatibility; and database migrations decoupled from traffic shifting. A single-container `docker compose up -d` typically causes a brief interruption and **must not be marketed as zero downtime**. Long-running requests, background jobs and file writes need separate handling. Database outages, destructive migrations and single-VPS hardware failure remain availability risks even with blue/green API slots.

**Expand–migrate–contract policy:** Release 1 adds nullable/new schema structures and dual-read/write logic where necessary; release 2 migrates data and verifies completeness; only a later release removes old columns/indexes/compatibility code. Do not run destructive DDL while a previous version might be serving traffic. Use dedicated migration job with a lock and migration version checks. A database rollback normally means *restoring a tested backup with a coordinated outage*, not blindly executing a reverse migration against live writes.

### 8.5 Operational runbooks and failure matrix

| Failure | Detection | Immediate action | Data rule |
|---|---|---|---|
| Image pull / signature fails | Registry/integrity gate | Abort before starting green | Old slot unchanged |
| Missing/invalid secret | Startup/config validation | Abort, alert operator; never print secret | No fallback hard-coded credentials |
| Migration fails | One-off job nonzero, schema check fails | Hold traffic on blue if compatible; diagnose | Do not auto-undo partial data operations |
| Green readiness fails | Probe / synthetic checks | Keep blue active; stop green after inspection | No user-facing cutover |
| Errors spike after switch | Health/error budget threshold | Route back to blue if schema-compatible | Preserve shared DB writes |
| Proxy reload fails | Config validation/reload status | Retain existing config/active route | No forceful restart |
| PostgreSQL unavailable | Dependency readiness and DB metrics | Fail readiness; do not send traffic to unhealthy slot | DB persistence and off-host backup |
| Host fails | External monitoring | Recover on replacement host from immutable image + tested backup | Single VPS cannot guarantee high availability |
| Mobile APK update fails | Device launch/integrity test | Block release; use approved recovery | Preserve local encrypted DB and signing identity |
| Backup passphrase missing/corrupt | Authenticated decryption failure | Refuse restore and explain recovery policy | Never bypass cryptography |

## 9. Mobile migration, backup and release safety

1. Keep numbered, checksummed SQLite migrations in version control alongside changed repositories and tests.
2. Migrate only after the database key is available and the unlock/bootstrap path is safe; never silently downgrade to plaintext SQLite.
3. Check available free space and preserve a consistent encrypted recovery path before high-risk schema changes. Use transactions wherever supported, and test journal/WAL checkpoint behavior before staging backup snapshots.
4. Enable foreign keys per connection; verify `PRAGMA foreign_key_check` and `PRAGMA integrity_check` after migration and restore.
5. If a migration cannot complete, deny unsafe writes and enter a deliberate recovery state. Do not erase local data to make the app boot.
6. Version the encrypted export format separately from app version and database schema version. Authenticate archive manifest and payload; preview in isolated staging before confirmation.
7. Test upgrades from each supported schema release, interruptions at migration stages, full disk, battery/OS kill, app lock, reinstall, corrupted archive, and lost signing-key scenarios.
8. Do not use remote OTA JavaScript updates by default; adding an update channel requires explicit privacy/offline threat review and native-schema compatibility checks.
9. Sign every production APK with the same securely controlled release signing identity for upgrade compatibility; store recovery instructions without leaking key material.

## 10. Security controls and ACID / PoLP mapping

| Concern | Required control | Verification |
|---|---|---|
| SQLite atomicity | Transaction per logically coupled mutation; finance double-entry and envelope changes commit together | Crash/interrupt/duplicate tests |
| Data consistency | Foreign keys, CHECKs, unique constraints, migration checksums and invariant assertions | FK/integrity checks in CI/device |
| Isolation | Serialize sensitive writes; idempotency keys for money/medicine/restore commands | Concurrent replay tests |
| Durability | WAL/checkpoint strategy, verified encrypted export/restore and safe migration startup | Process kill/restart/device tests |
| Authentication | Password, optional user-enabled biometric, 60s background lock, step-up for Vault/restore | Real Android device auth tests |
| Least privilege | App permissions only when required; no contacts/SMS/broad storage by default; scoped SAF file access | Merged manifest + denial paths |
| Secret storage | Android Keystore-backed key wrapping; no keys/passwords in source, env or logs | Code scan + runtime inspection |
| CI credentials | Read-only for PR, protected release environments, minimal `GITHUB_TOKEN` permissions | Repo environment review |
| VPS runtime (D) | Non-root, no public DB, separate migration/runtime roles, secrets mounted, restricted SSH | Container/host security tests |
| Provenance | Immutable artifact hash, tag, signing fingerprint, image digest (D) | Signed release record and audit |
| Sensitive data | No telemetry/analytics upload; redacted logs and synthetic fixtures only | Log inspection and privacy checklist |

Security is enforced in domain/use-case commands, not merely in UI route guards, GitHub environments, or reverse proxies.

## 11. Sequenced CI/CD implementation roadmap

| Phase | Delivery focus | Pipeline milestone | Exit criteria |
|---|---|---|---|
| **P0: Foundations** | Repo/branch policies, toolchain locks, SQLCipher + Keystore proof, SQLite migration/backup prototype | PR CI, static checks, synthetic DB tests, development APK | Physical device encrypted open/restore pass; no plaintext fallback |
| **P1: Productivity** | Dashboard, Tasks, Notes, Calendar, Folders, auth and settings | Preview APK, accessibility/upgrade/offline smoke tests | Core CRUD plus 60s background lock and backup recovery validated |
| **P2: Finance** | Accounts, envelope budgets, income/expenses, divider/calculator, recurring approvals | Ledger invariant, rounding, rollover, idempotency tests | Overspend warning + approval, rollover and pending recurring behavior validated |
| **P3: Medicine** | Schedules, Taken/Skipped/Snooze, inventory/refills | Android notification/restart/permission tests | Medication state and inventory remain consistent offline |
| **P4: Vault & utilities** | Vault, password generator, Favorites, backup UX hardening | Crypto/step-up/data-leak and restore regression | No plaintext leakage; recovery flows audited |
| **P5: Private release** | Packaging, manual QA, stable upgrade policy | Protected production APK pipeline | Signed private APK, checksums, physical phone upgrade/restore test |
| **P6: Optional future server** | Only if approved; separate FastAPI and sync ADR | Docker/Compose staging; gated VPS pipeline | Staging/prod parity, compatible migrations, rollback and availability drill |

No phase authorizes future P6 capabilities by default. Stop work on a feature if its phase gate cannot be met securely; document deviation and risk rather than silently relax encryption or data-integrity requirements.

## 12. Open decisions, assumptions and change controls

| Decision | Current proposed posture | Gate / owner |
|---|---|---|
| Exact Android package identifier | TBD; stable for production; optionally distinct preview ID | Before first private release |
| Release signing and keystore escrow | EAS-managed or securely backed-up local signing; select and document | P0 / P5 |
| GitHub repository visibility and release asset permissions | Private repo, restricted artifact retention (P) | Before CI setup |
| EAS hosted builds vs local-only builds | EAS acceptable for builds but runtime offline; privacy assessment required | P0 |
| Expo SDK / Node / Python / action versions | Lock exact compatible versions during bootstrap | P0 / P6 |
| Native SQLCipher integration details | Must pass real-device proof; do not assume Expo Go suffices | P0 blocker |
| Background reminder delivery/permissions | Android OS constraints; no promise of exact delivery | P0/P3 device tests |
| Database migration downgrade policy | Forward-only plus tested encrypted restore path | P0 |
| Backup lost-passphrase policy and retention | Explicit domain choice remains open; no bypass | Before backup production enablement |
| Exact release distribution location | Private manual transfer/restricted releases (P) | P5 |
| Backend use case, consent and sync contract | None approved, no VPS required | New ADR before P6 |
| VPS provider, host topology, availability SLO | Undecided | P6 |
| Reverse proxy and secret manager | Select/test after ADR | P6 |
| PostgreSQL version, schema and migration framework | Proposed PostgreSQL + Alembic | P6 |
| Blue/green validation window / error thresholds | Set measurable values from staging data | P6 |
| Off-host backup RPO/RTO, restore frequency | Define before production server data | P6 |

**Changes to this roadmap must update** linked ADR, `TECHNICAL_PLAN.md` delivery phases, `SYSTEM_DESIGN.md` data constraints, `API.md` environment/endpoint status, `SCREEN_FLOWS.md` user-facing update/recovery flows, and the relevant tests in the same review. Keep `(C)/(P)/(D)` labels current. Never imply that a proposed YAML, Dockerfile, command, or service is already implemented.

## 13. Implementation / release acceptance checklist

### Android (mandatory for v1)

- [ ] Review and approve package/signing policy, release flow and protected CI configuration.
- [ ] Build can run on a physical Android device with **SQLCipher verified** and no plaintext fallback.
- [ ] No production plaintext secrets or private records appear in repository, logs, CI, APK public config, or artifact metadata.
- [ ] PR gate covers lint, typecheck, unit, integration, dependency scan, migration checks and a11y rules.
- [ ] Signed release passes real-device upgrade from supported previous versions without loss of SQLite data.
- [ ] Password, optional biometrics, 60-second background lock, denied permissions and airplane mode validated.
- [ ] Encrypted export, history, authenticated preview and restore rehearsal pass integrity checks.
- [ ] Every phase-specific workflow passes its domain invariant and interruption tests.
- [ ] APK hash, tag/commit, version code, certificate fingerprint and release note recorded.
- [ ] Tested recovery instruction exists for bad release and migration failure.

### Optional VPS (must stay disabled until P6 approval)

- [ ] ADR covers purpose, consent, user identity, data contract and sync conflicts.
- [ ] Hardened VPS, private database, off-host tested backup and restricted SSH configured.
- [ ] Multi-stage non-root image built from locked dependencies and scanned; digest pinned.
- [ ] Staging independently passes migration, smoke, failure and rollback drills.
- [ ] Production job requires protected environment/manual approval and verified host key.
- [ ] Expand-only migrations allow both API versions during blue/green window.
- [ ] Inactive slot healthy before atomic traffic swap; old slot remains available for rollback.
- [ ] Observability, backup restoration, runbooks, error thresholds and incident response reviewed.

## 14. References

### Companion project specifications (source baseline)
- `TECHNICAL_PLAN.md`: architecture, offline-only scope, phased backlog, Android signing/package delivery.
- `SYSTEM_DESIGN.md`: SQLCipher integrity, migration, domain invariants, backup/restore consistency.
- `SCREEN_FLOWS.md`: onboarding, authentication, upgrade and error handling screen contracts.
- `design_guidelines.md`: mobile accessibility, sensitive UI and interaction requirements.
- `API.md`: internal service contracts, configuration handling, mutation and cache ownership; **no deployed HTTP API**.

### External standards and vendor documentation (informational, validate versions at implementation)
- Twelve-Factor App: https://12factor.net/
- Expo EAS Build: https://docs.expo.dev/build/
- Expo Android APK builds: https://docs.expo.dev/build-reference/apk/
- Expo CI builds: https://docs.expo.dev/build/building-on-ci/
- GitHub Actions deployment environments: https://docs.github.com/en/actions/concepts/workflows-and-actions/deployment-environments
- Docker multi-stage images: https://docs.docker.com/build/building/multi-stage/
- Docker Compose secrets: https://docs.docker.com/compose/how-tos/use-secrets/

---

**Document boundary:** This roadmap describes processes and examples. It does **not** authorize deployment of a VPS or server-side collection of private data. Current deliverable is a private, encrypted, offline-capable Android APK.
