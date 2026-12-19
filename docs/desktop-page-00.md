# Tinipigan desktop redesign

The Windows renderer follows the 12 frames on Figma Page 00. It uses real workspace records and empty states in place of Figma's sample content. The Settings screen switches between the Warm Atelier and Obsidian Dark themes. The Windows lock screen accepts the master password. Windows Hello and the recovery buttons are visible as unavailable.

[Page 00 · Impeccable Redesign (v2)](https://www.figma.com/design/39qqVjGpLDPz6pECH4qnGq/Tinipigan-Desktop-%E2%80%94-Life-OS-UI-UX?node-id=8-2)

Budget supports wallet balances, signed transactions and transfers, envelopes, savings goals, and bill due dates. Medicine records user-entered schedules, dose history, and manual stock changes. Calendar creates and edits events and shows dated tasks and ledger entries. These records live in the encrypted Windows workspace. New backups use a versioned archive. Version 1 Windows backups can still be previewed and restored.

## Verification

- Browser smoke checks rendered all 12 views with synthetic data and exercised transaction entry, restocking, calendar event creation, and sending a generated password to the Vault.
- Layout checks covered 1440, 1024, 768, and 390 pixels. The packaged app loaded its authentication screen and passed the SQLCipher storage smoke check on Windows.
- Six Rust tests passed, including encrypted round-trip coverage for all three new modules and restore coverage for the original Windows backup format. Expo lint and TypeScript passed, along with desktop ESLint and the production frontend build.
- The redesigned Windows x64 installer is built locally. Windows Hello and password recovery still require a separate authentication implementation.

## UI scorecard

| Dimension | Score | Basis |
| --- | --- | --- |
| Visual hierarchy and layout | 9/10 | The shared sidebar, split editors, and dashboard columns follow Page 00 and adapt to narrow windows. |
| Visual identity | 9/10 | The Figma color system, both themes, original artwork, and bundled fonts are in the application. |
| Cognitive load and usability | 8/10 | Native dialogs, labeled controls, feedback, and keyboard search are in place. Recovery alternatives are unavailable and a screen-reader audit remains open. |
| Web platform and performance | 9/10 | Native forms and dialogs, responsive CSS, and local SVG and font assets keep the UI offline. |
| Total | 35/40 | Verified against representative desktop renders and browser interaction checks. |

## Changed files

| Path | Change |
| --- | --- |
| `desktop/tauri/package.json` | Adds the offline Figma typefaces and Markdown renderer. |
| `desktop/tauri/package-lock.json` | Pins the desktop frontend dependencies. |
| `desktop/tauri/src/main.tsx` | Routes the desktop studios and coordinates unlock, lock, appearance, and quick capture. |
| `desktop/tauri/src/styles.css` | Defines the Warm Atelier and Obsidian Dark themes, sidebar, and unlock screen. |
| `desktop/tauri/src/studios.css` | Styles the working studio layouts, split editors, calendar, and responsive views. |
| `desktop/tauri/src/components/Navigation.tsx` | Renders the Page 00 sidebar and searchable workspace shortcuts. |
| `desktop/tauri/src/components/StudioUI.tsx` | Provides shared headers, native dialogs, icons, and progress controls. |
| `desktop/tauri/src/components/BackupDialog.tsx` | Previews and confirms encrypted archive restore and reports completed exports. |
| `desktop/tauri/src/components/useDraft.ts` | Shares workspace mutation and draft state across the rearranged editors. |
| `desktop/tauri/src/components/RecordList.tsx` | Removes the retired list after the split studios took ownership of record selection. |
| `desktop/tauri/src/data/workspace.ts` | Defines the typed workspace and Vault commands used by the redesigned renderer. |
| `desktop/tauri/src/data/studio.ts` | Defines the new desktop domain data, commands, and view calculations. |
| `desktop/tauri/src/data/password.ts` | Generates passwords locally with Web Crypto and enabled character groups. |
| `desktop/tauri/src/pages/BalanceChart.tsx` | Plots income and expenses from the local ledger. |
| `desktop/tauri/src/pages/Budget.tsx` | Shows live balances, ledger, envelopes, goals, and bills. |
| `desktop/tauri/src/pages/Calendar.tsx` | Shows week, month, and year views and creates or edits local events. |
| `desktop/tauri/src/pages/CommandCenter.tsx` | Combines the live chart, task and medicine queue, pinned logins, clocks, and protection status. |
| `desktop/tauri/src/pages/FinanceForm.tsx` | Handles finance record edits and the spending calculator. |
| `desktop/tauri/src/pages/Folders.tsx` | Edits colored folders, lists favorites, and moves workspace records. |
| `desktop/tauri/src/pages/Generator.tsx` | Displays password options and passes generated passwords to the Vault. |
| `desktop/tauri/src/pages/Medicine.tsx` | Tracks user-entered medication schedules, stock, doses, and restocks. |
| `desktop/tauri/src/pages/Notes.tsx` | Adds a split Markdown editor, preview, search, and favorites. |
| `desktop/tauri/src/pages/Settings.tsx` | Shows appearance, auto-lock, backup, activity, and workspace controls. |
| `desktop/tauri/src/pages/SettingsActions.tsx` | Confirms authenticated CSV export and workspace reset. |
| `desktop/tauri/src/pages/Tasks.tsx` | Groups and edits tasks by state, priority, due date, and reminder. |
| `desktop/tauri/src/pages/Unlock.tsx` | Uses the Obsidian master-password layout for setup and unlock. |
| `desktop/tauri/src/pages/Vault.tsx` | Adds the split login view, filters, metadata, favorites, and password generator. |
| `desktop/tauri/src-tauri/src/main.rs` | Registers the new renderer commands. |
| `desktop/tauri/src-tauri/src/commands.rs` | Connects studio updates, clipboard use, and encrypted archive preview to the existing session. |
| `desktop/tauri/src-tauri/src/finance.rs` | Validates integer-cent ledger records, wallets, and finance planning entries. |
| `desktop/tauri/src-tauri/src/records.rs` | Extends encrypted records and validates older and newer backups. |
| `desktop/tauri/src-tauri/src/runtime.rs` | Keeps the authenticated backup preview temporary. |
| `desktop/tauri/src-tauri/src/storage.rs` | Writes the expanded workspace and reads original and updated encrypted archives. |
| `desktop/tauri/src-tauri/src/studio.rs` | Validates and saves the desktop studios and local activity. |
| `desktop/tauri/src-tauri/src/vault_tools.rs` | Verifies the master password for CSV export and workspace reset. |
| `desktop/tauri/src-tauri/src/tests.rs` | Checks encrypted persistence, finance transfers, dose deduplication, and original archive compatibility. |
| `eslint.config.js` | Excludes generated Tauri build artifacts from lint. |
| `tsconfig.json` | Excludes embedded Tauri output from the root TypeScript check. |
| `docs/desktop-page-00.md` | Records the Page 00 implementation and verification scope. |
| `desktop/tauri/src/assets/figma/auth-0.svg` | Original Page 00 auth 0 artwork. |
| `desktop/tauri/src/assets/figma/auth-1.svg` | Original Page 00 auth 1 artwork. |
| `desktop/tauri/src/assets/figma/auth-2.svg` | Original Page 00 auth 2 artwork. |
| `desktop/tauri/src/assets/figma/cal-active.svg` | Original Page 00 cal active artwork. |
| `desktop/tauri/src/assets/figma/check-active.svg` | Original Page 00 check active artwork. |
| `desktop/tauri/src/assets/figma/dark-cal.svg` | Original Page 00 dark cal artwork. |
| `desktop/tauri/src/assets/figma/dark-check.svg` | Original Page 00 dark check artwork. |
| `desktop/tauri/src/assets/figma/dark-clock.svg` | Original Page 00 dark clock artwork. |
| `desktop/tauri/src/assets/figma/dark-copy.svg` | Original Page 00 dark copy artwork. |
| `desktop/tauri/src/assets/figma/dark-folder.svg` | Original Page 00 dark folder artwork. |
| `desktop/tauri/src/assets/figma/dark-home.svg` | Original Page 00 dark home artwork. |
| `desktop/tauri/src/assets/figma/dark-key.svg` | Original Page 00 dark key artwork. |
| `desktop/tauri/src/assets/figma/dark-lock.svg` | Original Page 00 dark lock artwork. |
| `desktop/tauri/src/assets/figma/dark-note.svg` | Original Page 00 dark note artwork. |
| `desktop/tauri/src/assets/figma/dark-pill.svg` | Original Page 00 dark pill artwork. |
| `desktop/tauri/src/assets/figma/dark-pill1.svg` | Original Page 00 dark pill1 artwork. |
| `desktop/tauri/src/assets/figma/dark-search.svg` | Original Page 00 dark search artwork. |
| `desktop/tauri/src/assets/figma/dark-settings.svg` | Original Page 00 dark settings artwork. |
| `desktop/tauri/src/assets/figma/dark-shield.svg` | Original Page 00 dark shield artwork. |
| `desktop/tauri/src/assets/figma/dark-wallet.svg` | Original Page 00 dark wallet artwork. |
| `desktop/tauri/src/assets/figma/folder-active.svg` | Original Page 00 folder active artwork. |
| `desktop/tauri/src/assets/figma/generator-active.svg` | Original Page 00 generator active artwork. |
| `desktop/tauri/src/assets/figma/generator-copy.svg` | Original Page 00 generator copy artwork. |
| `desktop/tauri/src/assets/figma/generator-reset.svg` | Original Page 00 generator reset artwork. |
| `desktop/tauri/src/assets/figma/home-idle.svg` | Original Page 00 home idle artwork. |
| `desktop/tauri/src/assets/figma/key-active.svg` | Original Page 00 key active artwork. |
| `desktop/tauri/src/assets/figma/light-cal.svg` | Original Page 00 light cal artwork. |
| `desktop/tauri/src/assets/figma/light-check.svg` | Original Page 00 light check artwork. |
| `desktop/tauri/src/assets/figma/light-clock.svg` | Original Page 00 light clock artwork. |
| `desktop/tauri/src/assets/figma/light-copy.svg` | Original Page 00 light copy artwork. |
| `desktop/tauri/src/assets/figma/light-folder.svg` | Original Page 00 light folder artwork. |
| `desktop/tauri/src/assets/figma/light-home.svg` | Original Page 00 light home artwork. |
| `desktop/tauri/src/assets/figma/light-key.svg` | Original Page 00 light key artwork. |
| `desktop/tauri/src/assets/figma/light-lock.svg` | Original Page 00 light lock artwork. |
| `desktop/tauri/src/assets/figma/light-logo.svg` | Original Page 00 light logo artwork. |
| `desktop/tauri/src/assets/figma/light-note.svg` | Original Page 00 light note artwork. |
| `desktop/tauri/src/assets/figma/light-pill.svg` | Original Page 00 light pill artwork. |
| `desktop/tauri/src/assets/figma/light-pill1.svg` | Original Page 00 light pill1 artwork. |
| `desktop/tauri/src/assets/figma/light-plus.svg` | Original Page 00 light plus artwork. |
| `desktop/tauri/src/assets/figma/light-search.svg` | Original Page 00 light search artwork. |
| `desktop/tauri/src/assets/figma/light-settings.svg` | Original Page 00 light settings artwork. |
| `desktop/tauri/src/assets/figma/light-shield.svg` | Original Page 00 light shield artwork. |
| `desktop/tauri/src/assets/figma/light-wallet.svg` | Original Page 00 light wallet artwork. |
| `desktop/tauri/src/assets/figma/note-active.svg` | Original Page 00 note active artwork. |
| `desktop/tauri/src/assets/figma/pill-active.svg` | Original Page 00 pill active artwork. |
| `desktop/tauri/src/assets/figma/task-done.svg` | Original Page 00 task done artwork. |
| `desktop/tauri/src/assets/figma/vault-copy.svg` | Original Page 00 vault copy artwork. |
| `desktop/tauri/src/assets/figma/wallet-active.svg` | Original Page 00 wallet active artwork. |
