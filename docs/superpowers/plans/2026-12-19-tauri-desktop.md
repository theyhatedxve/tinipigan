# Tinipigan Tauri Desktop Implementation Plan

> **For agentic workers:** Use native execution and verify each task before switching the Windows release.

**Goal** Build a fresh Windows workspace with the existing Tinipigan desktop features.

**Architecture** The React DOM renderer calls typed Tauri commands. Rust owns the unlocked SQLCipher connection, password verification, backups, clipboard, and task reminders.

**Tech stack** Tauri v2, Rust, React, TypeScript, Vite, SQLCipher, Argon2id, AES-256-GCM, and Lucide.

**Design** Dedicated Windows frontend approved on December 19, 2026. Windows starts with a fresh profile. Preserve the paired release and existing Expo mobile behavior.

## Tasks

- [x] Build the frontend in `desktop/tauri/src`. Retain Notes, Tasks, Folders, Vault, and backup flows. TypeScript, ESLint, and the Vite bundle passed.
- [x] Implement workspace setup, unlock, lock, record mutations, and encrypted backup and restore. Rust tests verified wrong passwords, locked access, backup round-trip, and no change after a failed restore.
- [x] Connect Windows reminders and expiring clipboard contents through Rust.
- [x] Wire the Windows installer into `.github/workflows/release.yml` and keep the shared version in sync. Verified release version checks, three production Rust tests, the x64 NSIS installer build, and the packaged setup screen.
- [ ] Observe a live reminder while minimized and check clipboard expiration and replacement in an interactive Windows session.

## File map

| Path | Responsibility |
| --- | --- |
| `.gitignore` | Excludes generated Tauri target artifacts and capability schemas. |
| `.github/workflows/release.yml` | Builds and checks the Tauri installer in the paired release. |
| `package.json` | Provides the root Windows build and development commands. |
| `desktop/package.json` | Redirects the existing desktop entry commands to Tauri. |
| `scripts/release-version.cjs` | Keeps Android, npm, Cargo, and Tauri app versions in sync. |
| `docs/paired-release.md` | Records Windows prerequisites and installer commands. |
| `desktop/tauri/package.json` | Declares the standalone desktop frontend toolchain. |
| `desktop/tauri/package-lock.json` | Pins resolved desktop npm dependencies. |
| `desktop/tauri/tsconfig.json` | Enables strict TypeScript checking for the React DOM frontend. |
| `desktop/tauri/index.html` | Supplies the bundled HTML entry point. |
| `desktop/tauri/src/main.tsx` | Owns workspace authentication, navigation, and global UI state. |
| `desktop/tauri/src/styles.css` | Applies the existing lavender theme to desktop controls and panels. |
| `desktop/tauri/src/vite-env.d.ts` | Loads Vite's asset type declarations. |
| `desktop/tauri/src/data/workspace.ts` | Defines the typed interface for Rust workspace commands. |
| `desktop/tauri/src/components/RecordList.tsx` | Renders accessible record lists and selection actions. |
| `desktop/tauri/src/components/useDraft.ts` | Tracks editor selection, unsaved changes, and discard. |
| `desktop/tauri/src/components/BackupDialog.tsx` | Handles encrypted backup export and restore forms. |
| `desktop/tauri/src/pages/Notes.tsx` | Edits notes. |
| `desktop/tauri/src/pages/Tasks.tsx` | Edits tasks, due dates, and reminders. |
| `desktop/tauri/src/pages/Folders.tsx` | Edits folders and moves notes and tasks. |
| `desktop/tauri/src/pages/Vault.tsx` | Edits Vault entries and requests password-confirmed secret access. |
| `desktop/tauri/src-tauri/Cargo.toml` | Declares the Rust app and native dependencies. |
| `desktop/tauri/src-tauri/Cargo.lock` | Pins the Rust dependency graph. |
| `desktop/tauri/src-tauri/build.rs` | Runs Tauri's build-time configuration generator. |
| `desktop/tauri/src-tauri/tauri.conf.json` | Sets the window, local renderer policy, and NSIS installer target. |
| `desktop/tauri/src-tauri/capabilities/main.json` | Grants the main window permission to subscribe to reminder events. |
| `desktop/tauri/src-tauri/icons/64x64.png` | Provides a small in-app Tinipigan logo. |
| `desktop/tauri/src-tauri/icons/icon.ico` | Provides the Windows application and installer icon. |
| `desktop/tauri/src-tauri/src/main.rs` | Starts the native app and registers plugins and commands. |
| `desktop/tauri/src-tauri/src/commands.rs` | Implements typed record, authentication, and backup commands. |
| `desktop/tauri/src-tauri/src/records.rs` | Owns the record model, validation, and renderer-safe workspace view. |
| `desktop/tauri/src-tauri/src/crypto.rs` | Uses Argon2id and AES-256-GCM for key wrapping and backup encryption. |
| `desktop/tauri/src-tauri/src/storage.rs` | Owns encrypted disk persistence, unlock sessions, and backup restore. |
| `desktop/tauri/src-tauri/src/runtime.rs` | Sends reminders and clears expiring clipboard secrets. |
| `desktop/tauri/src-tauri/src/storage_check.rs` | Checks encrypted storage through the packaged Windows executable. |
| `desktop/tauri/src-tauri/src/tests.rs` | Checks encrypted storage, backup restores, and record validation. |
