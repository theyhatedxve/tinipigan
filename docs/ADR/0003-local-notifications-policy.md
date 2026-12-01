# ADR-0003: Local Notifications and Android Delivery Limits

**Date:** 2026-11-30  
**Status:** Accepted  
**Related:** `TECHNICAL_PLAN.md` `P0-06`, `SRS.md` (`BR-02`, `BR-11`), `CODING_PRINCIPLES.md` §6

## Decision

1. Use `expo-notifications` with Android channels (`reminders`, `medication`, `bills`) and `AndroidNotificationVisibility.PRIVATE`.
2. Mask notification title and body by default (`"Tinipigan Reminder"` / `"Open Tinipigan to view your reminder."`). Pass only an opaque `jobId` in `data`.
3. Persist every intended reminder in SQLite (`notification_jobs`) before calling the OS scheduler. Reconcile pending jobs on app unlock.
4. Request notification permission only on first reminder action (never at first boot).

## Documented Android Delivery Limits

- **Supported:** Local scheduled notifications while the app is open, backgrounded, or swiped from recents on standard Android builds.
- **Best-Effort / Degraded:** Android Doze mode, OEM battery savers, or denied exact-alarm permission can delay delivery. Users must be warned clearly when exact alarms or notifications are unavailable (`BR-11`).
- **Unsupported Without Unlock/Reconciliation:** A user force-stop in Android Settings cancels pending OS alarms until the app is opened again; reboot reliability varies by OEM. Because `notification_jobs` is durable in SQLite, reopening and unlocking Tinipigan reconciles missed/pending reminders safely without duplicating actions.
