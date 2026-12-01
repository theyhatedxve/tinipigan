# Phase 1 — Private Release APK & Device Regression Checklist (`P1-09`)

**App Version:** `1.0.0` (`versionCode: 1`)  
**Package:** `com.devdb01.tinipigan`

---

## 1. Build Options

### Option A — Local Standalone Release APK (USB Android Phone or Emulator, No Metro Required)
```powershell
npm run android:release
```

### Option B — Cloud-Signed Internal APK via EAS
```powershell
npx eas-cli@latest build --platform android --profile preview
```

---

## 2. Offline & Security Smoke Checks (Airplane Mode ON)

- [ ] **First-run setup (`P1-01`):** Fresh install opens **Setup Password**, rejects `< 8` characters or mismatched passwords, encrypts `tinipigan.db` with SQLCipher, and opens Home.
- [ ] **Background lock & recents mask (`P1-01`):** Opening Android Recents covers sensitive content with the purple `Tinipigan 💜` overlay; returning after `>= 60` seconds requires password (or biometric if enabled).
- [ ] **Process restart (`P1-01`):** Force-closing and reopening the app starts locked on `/unlock` and unlocks all saved data cleanly.
- [ ] **Dashboard & Navigation (`P1-02`):** Home displays live counts (`open tasks`, `upcoming events`, `notes`) and navigates to **Tasks**, **Notes**, **Calendar**, **Folders**, and **Settings** completely offline.
- [ ] **Notes & Autosave (`P1-03`):** Create, edit, pin/unpin, search, and soft-delete notes; force-closing right after typing preserves the draft.
- [ ] **Tasks & Checklists (`P1-04`):** Create task with checklist steps, due date, and status (`Open` / `In Progress` / `Done`); completing or deleting cancels its scheduled reminder.
- [ ] **Calendar & Reminders (`P1-05`):** Create timed and all-day events, verify `end >= start` validation, and test local masked notification delivery.
- [ ] **Folders & Links (`P1-06`):** Create nested folders (verify self/descendant cycle block), assign items, link Notes/Tasks/Events across modules, edit linked items (links remain), and delete a folder (member items stay intact).
- [ ] **Settings, Theme & Accessibility (`P1-07`):** Switch **Purple Light** / **Purple Dark**, toggle **Larger text** and **Reduce motion**, verify TalkBack labels and touch targets, and confirm settings survive restart.
- [ ] **Encrypted Backup & Restore (`P1-08`):** Export an encrypted backup, verify wrong passphrase and edited JSON fail safely, preview counts, confirm atomic restore, and check `Backup & Restore History`.
