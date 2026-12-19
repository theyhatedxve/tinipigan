# Tinipigan Windows Implementation Plan

**Goal.** Ship an installable Windows app from the existing Tinipigan repository, starting with encrypted Notes.

**Architecture.** Expo Web renders shared screens in Electron. The Electron main process owns the Windows database and key storage. Electron Forge packages the app as `Setup.exe`.

**Reference.** [Tinipigan requirements](../../SRS.md) describe the mobile behavior. The Windows scope below uses its own data.

## Scope

- First launch creates a fresh local database and asks for a Windows Tinipigan master password. Phone data transfer and sync are out of scope.
- Build on Windows. The installed app must launch and save data offline.
- The first milestone covers setup, unlock, and Notes. Add the remaining features after that path passes.

## Implementation

- [x] **Prove encrypted storage in packaged Electron.** The Windows build uses `better-sqlite3-multiple-ciphers` with SQLCipher v4 compatibility. The packaged storage check confirms that encryption is active, a wrong password is rejected, and data can be reopened.
- [x] **Connect setup, unlock, and Notes.** Expo Router builds a desktop Notes screen in the existing project. Electron keeps the database in Windows app data and accepts only validated workspace and Notes commands. The Windows database uses SQLCipher's password handling directly. Setup, wrong-password rejection, saved Notes after restart, and locking passed in a temporary Windows profile.
- [ ] **Install on a clean Windows profile.** Forge generates `Tinipigan-0.1.0 Setup.exe` under `desktop/out/make/squirrel.windows/x64/`. Run the installer and repeat setup, wrong-password rejection, and Notes persistence while offline. Run an Android startup smoke check on a device. The Android bundle export has passed.
- [ ] **Add the remaining features.** Reuse existing screens and adapt native integrations as each feature needs them. Verify Windows file handling, reminders, Vault, and desktop backup and restore before calling the full desktop release ready.

To rebuild on Windows, run `npm.cmd ci`, `npm.cmd --prefix desktop ci`, then `npm.cmd --prefix desktop run make -- --arch x64` from the repository root.
