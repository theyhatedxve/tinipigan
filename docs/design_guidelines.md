# design_guidelines.md

**Project:** Personal OS (working title)  
**Document:** Mobile Design System and Accessibility Guidelines  
**Version:** 1.1, purple-theme revision  
**Date:** 2026-11-21  
**Status:** Purple direction confirmed; exact token values proposed pending visual and accessibility review  
**Companions:** `TECHNICAL_PLAN.md`, `SYSTEM_DESIGN.md`, `SCREEN_FLOWS.md`

## 1. Design intent and decision status

Build an original, cohesive, Android-first interface for a single-user, offline-first Personal OS. Draw inspiration from the user's reference video and Tarsi, especially for Finance, without copying protected assets, brand marks, layouts, or proprietary visual elements. This document does **not** claim to reproduce the appearance of authenticated Tarsi pages or specific video frames.

**C = confirmed requirement. P = proposed style/implementation choice needing approval. D = deferred until its module phase.**

| Item | Status | Design contract |
|---|---|---|
| Android-first, responsive, accessible | C | Phone-sized layouts first; Android conventions; WCAG 2.2 AA target where applicable |
| Phase 1: Dashboard, Tasks, Notes, Calendar, Folders | C | Production navigation prioritizes these modules |
| Independent modules, optional record links, unified Dashboard | C | Linked shortcuts are opt-in; Dashboard is a read-only projection |
| Password + optional biometrics, 60-second background auto-lock | C | Protected content hidden immediately upon lock; unlock entry available |
| Finance: envelopes, warning-confirmed overspend, positive rollover, approval-first recurring posting | C | Finance UI expresses these rules explicitly |
| Medicine: scheduled reminders and Taken/Skipped/Snooze; inventory/refills | C | Unambiguous actions and histories |
| Manual encrypted backup, history, restore preview | C | Preview and explicit confirmation precede restore |
| Purple-based visual theme | C | Purple is the app-wide brand accent; both light and dark surfaces must follow the purple theme |
| Exact color hex values, fonts, token names, icon library, app-bar/tab arrangement, motion durations | P | Suggested defaults below; verify contrast and validate on physical Android phone |
| Finance, Medicine, Vault, Favorites, Password Generator screen designs | D | Define tokens now; ship only in approved delivery phases |

### 1.1 Guiding principles

1. **Clarity before decoration.** Prioritize current state, primary action, relevant detail, and next step.
2. **Offline is normal.** Never show a persistent “offline error” when local operations are available.
3. **Trust is visible.** Financial impact, medication recording, backup restore, and destructive actions have explicit outcomes and recovery paths.
4. **Design system is shared; domain logic is not.** Reuse primitives and behaviors without hiding domain rules in generic UI components.
5. **Accessibility is a release gate.** Test with TalkBack, increased font/display size, high contrast, and reduced motion.

## 2. Design tokens

**Implementation contract:** CSS custom properties below are a platform-neutral reference for possible web previews and documentation. The **Android app uses TypeScript token objects and React Native style values** (`dp` for layout, `sp`-like scaling for typography), not browser CSS. Avoid relying on CSS `rem`, `px`, media queries, `box-shadow`, or CSS variables at runtime in native screens. If NativeWind is adopted, it must resolve back to the same token source. One token catalog is authoritative; generated platform representations are derived outputs.

### 2.1 Colors, light purple theme (P: exact values)

These values are original proposed design defaults. Test real display contrast before approval.

```css
:root,
[data-theme="light"] {
  --color-bg: #F9F7FE;
  --color-surface: #FFFFFF;
  --color-surface-muted: #F1EBFC;
  --color-surface-raised: #FFFFFF;
  --color-text: #241A35;
  --color-text-muted: #554866;
  --color-text-subtle: #665874;
  --color-border: #D7CBE8;
  --color-border-strong: #88769F;
  --color-primary: #6D28D9;
  --color-on-primary: #FFFFFF;
  --color-primary-soft: #EDE3FF;
  --color-on-primary-soft: #4C1D95;
  --color-success: #166534;
  --color-success-soft: #DCFCE7;
  --color-warning: #92400E;
  --color-warning-soft: #FEF3C7;
  --color-danger: #B91C1C;
  --color-danger-soft: #FEE2E2;
  --color-info: #1D4ED8;
  --color-info-soft: #DBEAFE;
  --color-disabled-bg: #EAE4F2;
  --color-disabled-text: #5B5367;
  --color-focus: #5B21B6;
  --color-scrim: #20132D99;
  --color-chart-1: #6D28D9;
  --color-chart-2: #166534;
  --color-chart-3: #92400E;
  --color-chart-4: #1D4ED8;
}
```

### 2.2 Colors, dark purple theme (P: exact values)

```css
[data-theme="dark"] {
  --color-bg: #151020;
  --color-surface: #21182F;
  --color-surface-muted: #30243F;
  --color-surface-raised: #3B2B50;
  --color-text: #F7F2FF;
  --color-text-muted: #D7CBE8;
  --color-text-subtle: #C9BADB;
  --color-border: #6F5D85;
  --color-border-strong: #A996C2;
  --color-primary: #C4B5FD;
  --color-on-primary: #271047;
  --color-primary-soft: #49336B;
  --color-on-primary-soft: #F0E8FF;
  --color-success: #86EFAC;
  --color-success-soft: #1F4D34;
  --color-warning: #FCD34D;
  --color-warning-soft: #583D18;
  --color-danger: #FCA5A5;
  --color-danger-soft: #602A36;
  --color-info: #93C5FD;
  --color-info-soft: #203F69;
  --color-disabled-bg: #403650;
  --color-disabled-text: #D1C7DE;
  --color-focus: #DDD6FE;
  --color-scrim: #090511B3;
  --color-chart-1: #C4B5FD;
  --color-chart-2: #86EFAC;
  --color-chart-3: #FCD34D;
  --color-chart-4: #93C5FD;
}
```

**Semantic mapping rules:**

- `bg` = app canvas; `surface` = cards/fields; `surface-muted` = quiet sections; `surface-raised` = menus/modals.
- `text` = main content; `text-muted` = supporting information; `text-subtle` = tertiary text only after contrast verification.
- `primary` = purple brand accent for selected controls, navigation, and the main action. Do not use primary to imply financial profit or medication safety.
- `success`, `warning`, `danger`, `info` express state, always accompanied by text/icon. Negative amounts are not represented by red alone.
- Avoid placing semantic state text directly over pale semantic backgrounds unless contrast has been tested in **both** themes. Prefer the paired semantic foreground.
- Charts must include direct labels, numeric values or accessible summaries; use pattern/stroke variation where comparison requires it.
- Theme changes do not change domain meaning, transaction values, or status names.
- The app-wide visual identity is purple, with lavender-tinted neutral surfaces. Success remains green, warnings amber, danger red, and information blue for semantic clarity. No brand-specific Tarsi palette or components are claimed as reproduced here.
- Use semantic token names instead of embedding purple hex values in screens. Do not turn every tile, chart, or status purple. Theme switching preserves contrast and the meaning of financial and medication states.

### 2.3 Theme application rules (C: purple direction, P: implementation details)

- Default to the light purple scheme until theme preference behavior is approved; support a matching dark purple scheme and Android dark-mode accessibility tests.
- Navigation active state, primary buttons, focused inputs, progress selection, and active filters use semantic `primary` variants. The main background remains calm and readable.
- Avoid text-on-gradient for critical labels. A gradient, if adopted later, is decorative and cannot replace state labels or visible boundaries.
- Charts use a distinct shape, label, or pattern alongside color. Finance overspending uses `warning` or `danger`, never brand purple alone.
- Follow `TECHNICAL_PLAN.md` v1.1 for strict folder boundaries: `shared/design/` owns tokens and themes, feature `design/` owns styles, `presentation/` owns UI, and `domain/`/`application/` own logic.

### 2.4 Typography (P)

**Font family:** Android system sans (`Roboto`/system default) to respect accessibility and reduce bundled assets. Future custom font requires licensing, fallback, glyph coverage, and scaling tests.

| Token | Size (sp baseline) | Line height (sp) | Weight | Usage |
|---|---:|---:|---|---|
| `type.display` | 32 | 40 | 700 | Large top-level totals, rarely |
| `type.title-lg` | 26 | 34 | 700 | Screen title |
| `type.title` | 22 | 30 | 700 | Section header |
| `type.subtitle` | 18 | 26 | 600 | Card title, subsection |
| `type.body` | 16 | 24 | 400 | Default text, input values |
| `type.body-strong` | 16 | 24 | 600 | Action labels, emphasis |
| `type.support` | 14 | 21 | 400 | Secondary labels only |
| `type.caption` | 12 | 18 | 500 | Supplemental metadata, never essential instructions alone |
| `type.number` | 24 | 32 | 700 | Key currency/quantity readouts |

- Respect Android font scaling, use `allowFontScaling` by default, and do not clamp text sizes to preserve a fixed card height.
- Use `tabular-nums` where supported for aligned currency and counts; otherwise use appropriate font variant/fallback.
- Headings are semantic in accessibility metadata, not merely larger text.
- Currency always includes currency sign/code context, grouping separators, and unambiguous minus sign.
- Long labels wrap. Avoid all-caps labels for critical meaning.

### 2.5 Spacing, sizing, radii, elevation (P)

```css
:root {
  --space-0: 0px;
  --space-1: 4px;
  --space-2: 8px;
  --space-3: 12px;
  --space-4: 16px;
  --space-5: 20px;
  --space-6: 24px;
  --space-8: 32px;
  --space-10: 40px;
  --space-12: 48px;
  --space-16: 64px;
  --radius-xs: 4px;
  --radius-sm: 8px;
  --radius-md: 12px;
  --radius-lg: 16px;
  --radius-xl: 24px;
  --radius-pill: 999px;
  --border-width: 1px;
  --focus-width: 3px;
  --target-min: 48px;
  --control-height: 48px;
  --appbar-height: 56px;
  --bottom-nav-min-height: 64px;
  --content-max-width: 720px;
  --shadow-card: 0 2px 8px rgba(39, 16, 71, .10);
  --shadow-overlay: 0 12px 32px rgba(25, 10, 48, .28);
}
```

| Usage | Standard |
|---|---|
| Screen horizontal gutter | 16 dp on compact phones; 20–24 dp when wider |
| Content stack gap | 16 dp; major section gap 24–32 dp |
| Card padding | 16 dp, minimum; 20 dp for dense finance summaries when space allows |
| Inline control gap | 8–12 dp |
| Field, primary button | At least 48 dp touch height |
| Icon-only action | At least 48 × 48 dp hit region, regardless of icon size |
| Input border | 1 dp default, clear focus indication |
| Screen safe areas | Respect status bar, notch, gesture navigation and keyboard insets |
| Shadows | Low elevation for cards, stronger for overlays; do not rely on shadow alone to mark boundaries |

**Native note:** Use RN `elevation` on Android where appropriate and a style-token implementation for shadows. The CSS `--shadow-*` declarations describe visual intent, not directly portable React Native properties. Border and background distinctions must remain visible with shadows disabled.

### 2.6 Motion, iconography, feedback (P)

- Motion durations: `fast = 120 ms`, `standard = 200 ms`, `slow = 300 ms`; use spring physics only where it improves direct manipulation.
- Respect system reduced-motion preference. Provide a non-animated state change instead of essential animation.
- Use a single outlined icon family with consistent 20–24 dp optical size; icons supplement visible labels.
- Haptics are optional enhancements and must never be the only confirmation.
- Toast/snackbar messages describe completed, failed, or reversible operations; never report success before the SQLite transaction commits.
- Avoid decorative loading indicators for local writes that finish instantly. For longer operations, display progress or a clear waiting state without freezing navigation.

## 3. Layout architecture and responsiveness

### 3.1 Breakpoint model (P)

React Native uses window dimensions and orientation rather than CSS breakpoints. The values below are **logical dp**, evaluated using `useWindowDimensions()`, not physical screen pixels.

| Width | Layout | Navigation |
|---|---|---|
| `< 360 dp` | Narrow phone: single column; wrap summaries; allow full-width actions | Compact bottom destinations; avoid truncated labels |
| `360–599 dp` | Standard phone: single column, occasional 2-column stat tiles | Bottom navigation for 4–5 validated core destinations |
| `600–839 dp` | Large handset/tablet: adaptive one/two-pane content | Consider navigation rail; never force desktop sidebar |
| `>= 840 dp` | Expanded future design, not initial target | Optional collapsible sidebar/rail and master-detail |

This is an adaptive guideline, **not a Phase 1 requirement to ship tablet UI**. Narrow width and font scaling should be tested even in the phone-only release. Orientation support must be validated rather than assumed or globally locked to portrait without a documented reason.

### 3.2 App shell hierarchy

```text
Android system status bar / safe-area inset
└── Root navigation + authentication guard
    ├── Setup / Unlock / Re-auth (unprotected shell, sensitive content obscured)
    └── Protected app shell
        ├── Top app bar: screen title, Back (where relevant), contextual action(s)
        ├── Optional search/filter strip, never mandatory on every screen
        ├── Screen content: scrollable, focus-aware, keyboard-safe
        │   ├── Dashboard (read-only summaries)
        │   ├── Tasks / Notes / Calendar / Folders (Phase 1)
        │   └── Later modules: Finance / Medicine / Vault / Favorites / Generator
        ├── Contextual FAB or bottom action (where useful, not both by default)
        └── Bottom navigation / visible More destination

Overlay layer: accessible dialogs, sheets, confirmation, global lock/scrim
```

- **Navigation proposal (P):** Dashboard, Tasks, Notes, Calendar in bottom navigation; Folders under visible **More** (with a direct Dashboard shortcut if useful). An alternative five-item bar requires a11y testing. This preserves `SCREEN_FLOWS.md`'s unresolved navigation choice.
- **Sidebar (P):** No persistent sidebar on compact Android phones. If a wider-screen mode is added, use a left navigation rail at 600–839 dp and a collapsible sidebar at 840 dp or above. Match labels/routes to mobile; do not duplicate state or business logic.
- **Header:** 56 dp base bar, adapt height for large text; show one primary title and at most 1–2 exposed actions. Overflow menu contains low-frequency actions. Password/medicine content must not appear in app-bar previews on lock.
- **Content width:** Full phone width within gutters; center expansive content with a 720 dp maximum for long forms and reading surfaces on wider displays.
- **Bottom bar:** Include text labels, selected-state indication, TalkBack navigation roles and active destination announcement. Keep clear of Android gesture insets.
- **Screen hierarchy:** Overview → collection/list → detail → create/edit/action. Avoid deep nested navigation. Preserve filters/scroll when returning, where feasible.
- **Modal vs full screen:** Simple decisions use dialogs; multi-field forms use full screens; bottom sheets only if keyboard behavior, TalkBack focus, and small-screen fit are verified.
- **Locked state:** On background-to-foreground return after 60 seconds, show unlock UI before rendering protected content. Do not expose prior screenshots or sensitive overlays during transition; native recents privacy protection is a separate implementation gate.

### 3.3 Standard screen composition

1. App bar + optional contextual subtitle.
2. Important information/status at the top (not more than one dominant summary region).
3. Primary content in predictable groups, with search/filter near lists when useful.
4. Persistent or discoverable primary action without overlapping content.
5. Inline empty/error/loading states, and contextual help only where necessary.

#### Module-specific hierarchy

| Screen/module | Visual priority | Key interaction rule |
|---|---|---|
| Dashboard (Phase 1) | Today, actionable task/event summaries, recent notes | Read-only projection; tap summaries to source screens |
| Tasks | Status, due date, priority, clear completion affordance | Completion immediately reflects committed database state |
| Notes | Title, editable body, folder/link metadata | Clear save/draft behavior; no silent loss of input |
| Calendar | Selected date, event list, reminder indicators | Time zone and all-day labels explicit |
| Folders | Breadcrumb, name, contained records | Deletion does not delete unrelated child content silently |
| Finance (Phase 2) | Available money, envelopes, spent vs remaining, approval queue | Distinguish actual account balances from allocations; never add them together |
| Medicine (Phase 3) | Next dose, due status, Taken/Skipped/Snooze, stock | Marking Taken is different from acknowledging notification |
| Vault (Phase 4) | Masked list, re-auth, intentional reveal/copy | Never show plaintext before authorization; hide on lock |
| Backup/settings | Export history, restore preview, impact and confirmation | Destructive restore requires valid backup plus explicit approval |

### 3.4 Finance visual anatomy (P, Tarsi-inspired but original)

- Financial overview card: **total held in selected accounts** and **available to budget** as separately labeled concepts.
- Envelope rows/cards: name, allocation, amount spent, amount remaining, numerical progress plus a progress bar. If overspent, show a warning label and signed negative remainder.
- Budget Divider screen: total available input, envelope amounts/percentages, live validation, subtotal, unallocated difference, and explicit commit action.
- Expense editor: source account, category, envelope, amount, date, note; show shortfall warning with projected negative balance **before** confirming.
- Recurring review: pending instances visually separate from posted transactions; Approve and Skip are explicit; pending entries never look like deducted money.
- Calculator: outputs are previews. A preview does not mutate the ledger until the user submits and the transaction commits.
- Graphs: expose accessible textual summaries/tables, avoid reliance on color, include period and currency.

## 4. Reusable component specifications

All shared components are **presentational**: props and callbacks in, no direct SQL, no permission prompts or domain posting logic. Use domain-specific containers/hooks to call use cases. Composition is favored over screen inheritance.

### 4.1 Buttons

| Variant | Use | Visual behavior | Interaction |
|---|---|---|---|
| Primary | One main action per surface | Filled `primary`, `on-primary` label | Enabled only when valid; disabled reason available |
| Secondary | Alternative safe action | Surface/outline treatment | Equal touch minimum |
| Tertiary/Text | Low-prominence navigation or dismissal | Text/icon, visible focus | Never the only destructive warning |
| Destructive | Delete/revoke/restore replacement | Danger semantic color plus plain-language label | Separate confirmation for destructive operation |
| Icon | Overflow, back, search, reveal | 20–24 dp icon in 48 dp hit box | Required accessible name, optional tooltip/helper |

- Props (conceptual): `variant`, `size`, `disabled`, `loading`, `label`, `accessibilityHint`, `onPress`.
- Prevent double-submit while a mutation is pending; do not make business correctness depend solely on UI disabled state.
- A loading button retains stable width/label. Restore focus on failure.
- Do not encode enabled state solely through reduced opacity.

### 4.2 Cards and dashboard tiles

- `SurfaceCard`: background, border, radius, padding, optional heading and action slot.
- `SummaryCard`: label, primary value, period/context, optional trend. Never imply a local cache is authoritative.
- `RecordCard`: title, status, supporting metadata, accessible primary tap target.
- `EnvelopeCard`: `allocated`, `spent`, `remaining`, period, accessible status summary. Negative remaining uses icon/label as well as color.
- Cards that navigate expose one coherent accessibility element; nested buttons remain individually operable. Avoid clickable cards with many competing nested press actions.
- Dashboard cards are links to source modules, **not independent editable storage**.

### 4.3 Data tables and dense lists

- Prefer **accessible vertical lists** on phone rather than horizontal tables.
- A transaction row contains description/category, date, signed amount, account, and status; reveal details on tap.
- On expanded widths, tables may use labeled columns, sortable headers, fixed numerical alignment, and horizontal scrolling with clear affordance.
- Sort/filter state is distinct from persisted records. Filters apply to local repository queries.
- Paginate or virtualize large collections with stable IDs (`FlashList` or `FlatList` selected by performance testing); load more via visible controls or accessible list updates.
- Every status needs visible text, not just icon or color. Empty collections include contextual action and explanation.
- Screen readers receive full row summaries and accessible actions without requiring swipe-only gestures.

### 4.4 Badges, chips, progress

| Pattern | Example | Constraint |
|---|---|---|
| Status badge | `Pending`, `Completed`, `Skipped` | Text visible; semantic role inferred from context |
| Warning badge | `Over budget` | Include negative remaining amount; not color-only |
| Filter chip | `Due today`, `All accounts` | Selected state announced; removable/clearable |
| Progress bar | Envelope use, goal completion | Text summary (`₱X of ₱Y`) and accessible range where supported |

- Avoid decorative badge overload and misleading success colors for health states.
- Do not display status text in a 12 sp-only style when it contains crucial action guidance.

### 4.5 Forms, inputs and validation

- `TextField`, `SecureField`, `MoneyField`, `DateTimeField`, `PickerField`, `Checkbox/Toggle`, `RadioGroup`, `SearchField`, `FormSection`, `InlineError`, `ConfirmDialog`.
- Persisted form values flow through typed domain validation (Zod/UI adapter where applicable); SQLite remains final source of persisted truth.
- Labels always remain visible. Placeholder text is optional guidance and never the sole label.
- Support keyboard return order, appropriate IME modes, Android back handling, predictive back where available, scrolling to errors, and keyboard-safe layout.
- Errors appear close to the field, describe how to fix the issue, and are announced to TalkBack.
- Required fields are identified in text. Optional inputs are clearly marked.
- Password reveal is opt-in, time-limited for sensitive content, and announced without reading the password aloud.
- Money inputs accept locale-aware formatting but **parse into integer minor currency units**; avoid floating-point calculations. Preview allocation and transaction effects before submit.
- Calendar/time pickers must distinguish local date, time, time zone, and all-day events.
- Before discard/navigation from a dirty form, confirm or preserve a draft according to the approved policy in `SCREEN_FLOWS.md`.

### 4.6 Dialogs, bottom sheets, snackbars, and empty states

- Dialog title names the action, body states concrete consequence, buttons use verbs (`Cancel`, `Delete note`, `Approve expense`).
- Overspending confirmation includes envelope, attempted amount, shortfall, and resulting negative remainder. Do not default focus to confirmation.
- Recurring approval includes date, source account, target envelope, amount, and warning when needed.
- Restore confirmation includes backup date/version, categories to be replaced, validation status, and irreversible impact.
- Medication notification actions are unambiguous: `Taken`, `Skipped`, `Snooze`. If an action cannot be completed while app locked, defer securely to unlock then confirm.
- Snackbar is nonblocking, dismissible, and does not replace a persistent validation error. A rollback/undo appears only where a safe reverse operation exists.
- Empty state names the missing content, explains the next step, and includes one relevant action.

### 4.7 Component ownership and SOLID/DRY/KISS enforcement

| Layer | Owns | Must not own |
|---|---|---|
| Tokens/theme | Semantic color, type, space, radius, elevation | Finance or medication domain logic |
| Primitives | Typography, Button, Card, Field, Badge, Dialog | SQLite queries or key retrieval |
| Composite UI | TransactionRow, EnvelopeCard, DoseActionBar | Posting transactions or recording doses |
| Feature screen | Loading/error/empty states, navigation, action dispatch | Raw SQL or private cryptographic material |
| Use case + repository | Validation, transactions, persistence, projections | UI layout or animation |

One canonical component implementation per interaction pattern. Share primitives first; keep specialized domain components separate when they enforce different meaning. Prefer small, explicit props over inheritance trees and generic configuration engines.

## 5. Accessibility checklist (WCAG 2.2 AA target + Android)

### 5.1 Per-component acceptance

- [ ] Text-to-background contrast meets **at least 4.5:1** for normal text; **3:1** for large text (WCAG-defined large text thresholds).
- [ ] Essential non-text UI boundaries, icons, indicators, and focus visuals have **at least 3:1** contrast against adjacent colors where the criterion applies.
- [ ] State is conveyed through text/shape/icon as well as color; errors give corrective wording.
- [ ] Touch targets target **48 × 48 dp** for Android primary controls. Any smaller exception is documented and verified against WCAG 2.2 Target Size (Minimum) requirements.
- [ ] TalkBack label, role, value/state, hint (if necessary), and action names make sense without visual context.
- [ ] Focus order follows reading order; dialog focus is trapped/restored appropriately; screen transitions announce context.
- [ ] Text remains usable with Android font scaling and display scaling; no essential controls overlap or clip.
- [ ] Icons have accessible names when actionable; decorative icons are hidden from screen readers.
- [ ] Dynamic updates (completed task, new total, validation error) are communicated without unnecessary repeated announcements.
- [ ] Reduced motion is supported. Interactions do not depend on animation, haptics, drag-only gestures, or color recognition.
- [ ] Forms remain usable with hardware keyboard and screen reader actions where applicable.
- [ ] Status/error messages persist long enough to read and recover from.

### 5.2 Per-screen acceptance

- [ ] Screen has one clear title; heading structure matches content hierarchy.
- [ ] Top action is clear; no duplicated or competing primary actions.
- [ ] Navigation route is understandable and Back behavior preserves work or requests discard confirmation.
- [ ] Empty, loading, success, validation, and error states are defined and tested.
- [ ] Content works at compact widths (<360 dp) and elevated font scale.
- [ ] Safe areas, system bars, gesture area, keyboard, and orientation are handled.
- [ ] Each financial figure labels account/envelope, period, and currency where ambiguous.
- [ ] Private preview data is hidden while locked and in recent-app previews per native security design.
- [ ] Every irreversible action shows its scope; cancellation leaves database unchanged.
- [ ] Offline use never blocks core local operations because a network request failed.

### 5.3 Critical-flow test matrix

| Journey | Required accessibility and interaction checks |
|---|---|
| Setup/unlock | Password field labeling, biometric opt-in (no forced enrollment), errors without revealing secrets, 60-second background lock |
| Create Task/Note/Event | Focus after navigation, validation, keyboard safe areas, draft/discard, save confirmed only after commit |
| Folder edit/delete | Breadcrumb clarity, cycle/dependency errors, protected cancellation, optional-link behavior |
| Finance overspend | Screen-reader announced shortfall and negative remainder, explicit confirmation, atomic posted result |
| Finance rollover | Period and carried amount readable, negative deficit labeled, totals not conflated |
| Recurring approval | Pending vs posted text, approve/skip distinct, duplicate tap idempotence |
| Medicine actions | Spoken schedule/date, Taken/Skipped/Snooze semantics, no false success if storage fails |
| Vault reveal/copy | Re-auth, masked default, timeout/lock, accessible without leaking secret in announcements |
| Backup restore | Preview readable, validation failure distinct, confirmation and post-restore navigation |

## 6. Interaction and feedback checklist

**Navigation**
- [ ] All initial Phase 1 destinations are discoverable without deep menus.
- [ ] Later-phase routes stay gated until shipped; avoid dead-end placeholders.
- [ ] Back and deep-link transitions never bypass the authentication guard.
- [ ] Lists restore position/filters after detail editing when feasible.

**Data mutation**
- [ ] Form changes are local drafts until an explicit save or approved autosave policy.
- [ ] Submit invokes one use case, performs validation, writes transactionally, then refreshes subscribed database projections.
- [ ] No toast announces success before commit; errors preserve safe editable input.
- [ ] Duplicate submission, cancellation, interrupted app lifecycle and stale record changes have defined outcomes.
- [ ] Financial posting and medication logging are idempotent at service/database boundary, not only UI boundary.

**Privacy/security**
- [ ] The permission request occurs at point of use and only for required capabilities.
- [ ] Secrets, medication details and financial data are excluded from debug logs, crash payloads and unsecured previews.
- [ ] Secure screen lock and obscured previews apply when user leaves app; after 60 seconds, unlock is required.
- [ ] Error messages do not expose password verification details, key material, private fields, or raw SQLite dumps.

**Reliability**
- [ ] Local reads show last committed truth; stale computed values are labeled or refreshed.
- [ ] Empty/missing data is represented distinctly from query failure.
- [ ] A reminder UI never promises exact delivery regardless of Android OS power/background limits.
- [ ] An encrypted export or restore never claims completion before integrity verification.

## 7. Recommended native implementation mapping (P)

```text
mobile/src/ui/
  tokens/
    colors.ts                  # semantic palettes: light + dark
    typography.ts              # scalable text definitions
    spacing.ts                 # spacing/sizing/radii
    elevation.ts               # Android elevation + borders
    motion.ts                  # reduced-motion mapping
    index.ts                   # one public token API
  theme/
    ThemeProvider.tsx          # applies tokens, system theme preference
    useTheme.ts
  components/
    Button.tsx
    IconButton.tsx
    AppHeader.tsx
    Screen.tsx
    SurfaceCard.tsx
    SummaryCard.tsx
    StatusBadge.tsx
    ProgressIndicator.tsx
    TextField.tsx
    MoneyField.tsx
    FormError.tsx
    ConfirmDialog.tsx
    EmptyState.tsx
    LoadingState.tsx
    ResponsiveList.tsx
  accessibility/
    announcements.ts
    focus.ts
    hitSlop.ts
    screenReader.ts
  patterns/
    AuthGate.tsx
    SafeMutationFeedback.tsx
    AdaptiveNavigation.tsx

mobile/src/features/
  dashboard/presentation/
  tasks/presentation/
  notes/presentation/
  calendar/presentation/
  folders/presentation/
  finance/presentation/     # deferred to Phase 2
  medicine/presentation/    # deferred to Phase 3
  vault/presentation/       # deferred to Phase 4
```

- Use React Native `StyleSheet` + TypeScript tokens as the **baseline**. NativeWind is optional only after evaluation, and must not introduce a competing token catalog.
- Navigation maps to Expo Router in `SCREEN_FLOWS.md`. Route files assemble feature screens, not duplicate screen logic.
- Database-derived read models feed data props and hooks. Zustand stores only ephemeral UI/session state.
- Theme setting may live in `app_settings`; secure information never belongs in theme storage.
- Add component stories/previews and a11y tests to the repository when the toolchain is selected.

## 8. Verification and release gates

| Gate | Evidence | Blocking result |
|---|---|---|
| Visual consistency | Token snapshot review in light/dark; component catalog | Hard-coded conflicting colors, inconsistent spacing/typography |
| Android responsiveness | Physical device at narrow/normal widths, font/display scaling | Clipped content, inaccessible action, keyboard occlusion |
| Screen reader | TalkBack journeys for every Phase 1 create/edit/delete flow | Missing label, wrong focus, inaccessible confirmation |
| Contrast | Automated + manual pair checks; text/icon/focus | Inadequate contrast for essential elements |
| Motion/interaction | Reduced-motion, rotation where supported, slow taps, duplicate submit | Animation-only information or double mutation |
| Domain accuracy | Finance/medicine previews compared with committed database results | UI shows false balances, silently posts pending expense, falsely confirms dose |
| Privacy | Lock/background/recent-app/notifications tests | Protected content visible before authentication |
| Regression | Component tests + RN Testing Library + Maestro/Detox E2E | Critical user path fails |

**Component-level DoD:** tokenized, Android accessible, both themes reviewed, large-text tested, no direct SQL, documented error/empty states, stable loading/disabled behavior, and tests for key states.  
**Screen-level DoD:** matches approved `SCREEN_FLOWS.md`, correct phase gate, TalkBack pass, keyboard/safe-area pass, state reconciliation after persisted mutation, and verified offline operation.

## 9. Open design decisions requiring review

| ID | Question | Proposed default | Decision impact |
|---|---|---|---|
| DG-01 | Exact purple palette and initial theme mode? | Purple/lavender tokens above; light purple initial theme with selectable dark theme, pending visual approval | Theme tokens/screenshots |
| DG-02 | Bottom navigation: four + More or five destinations? | Four + visible More/Folders | Phase 1 navigation/accessibility |
| DG-03 | Sidebar/rail in future tablet layout? | Deferred until wider-screen requirement | Responsive shell |
| DG-04 | Specific reference-video/Tarsi visual traits to retain? | Adopt hierarchy and budgeting clarity only; no copied assets | Visual review |
| DG-05 | Preferred note save/draft behavior? | Explicit save with discard confirmation until policy approved | Form/navigation behavior |
| DG-06 | Data-dense lists versus card-first design? | Phone cards/rows, expanded-width tables later | Finance/list UI |
| DG-07 | Reduced motion and animations? | Respect Android system setting; subtle transitions only | Interaction polish |
| DG-08 | Privacy of notification text on lock screen? | Default to minimal/sanitized text until user opts in | Medicine/privacy UX |
| DG-09 | Currency and number locale settings? | User-selectable display; no implicit FX conversion | Finance formatting |
| DG-10 | Exact app name/logo? | Working title “Personal OS”; original icon later | Packaging/branding |

The purple theme direction is **C** (confirmed). Exact shades, initial light/dark behavior, and other items in this table remain **P** unless explicitly approved. Changes to financial or clinical business rules must be made in `SYSTEM_DESIGN.md` and traced to `SCREEN_FLOWS.md` before UI implementation.

## 10. Delivery sequence

- **Phase 0:** Validate design token rendering, accessibility foundation, safe-area handling, lock-screen privacy, and base navigation on the physical Android device.
- **Phase 1:** Ship accessible Dashboard/Tasks/Notes/Calendar/Folders, original app shell, form and list primitives, themes, and QA baseline.
- **Phase 2:** Add original Tarsi-inspired Finance UI; prove preview versus posted numbers, overspend and approval accessibility.
- **Phase 3:** Add medicine scheduling and inventory UI, with explicit dose states and OS-notification checks.
- **Phase 4:** Add Vault, Favorites, Password Generator, and sensitive-content UI safeguards.
- **Phases 5–6:** Performance, accessibility/security hardening, backup/restore QA, signed offline APK packaging and on-device release validation.

**Approval condition:** Purple is the confirmed theme direction. Approve or revise exact purple token values, navigation, and sensitive-screen privacy choices before turning them into implemented UI. Confirmed domain logic stays governed by the companion requirements and system design, not by visual preference.


## 11. Revision history

| Version | Date | Change |
|---|---|---|
| 1.0 | 2026-11-21 | Initial neutral/blue visual system proposal |
| 1.1 | 2026-11-21 | Confirmed purple theme direction; proposed light/dark lavender-violet tokens, semantic states, and alignment with strict logic/UI/design separation in `TECHNICAL_PLAN.md` v1.1 |
