# ADR-0001: Local-First Architecture with Expo Development Builds and SQLCipher

**Date:** 2026-11-30  
**Status:** Accepted  
**Related:** `TECHNICAL_PLAN.md` §0–§1, `SRS.md` (`BR-01`, `BR-02`, `BR-03`)

## Context

Tinipigan is a single-user, Android-first personal organizer handling private notes, finances, medications, and credentials. All daily workflows must operate completely offline with strong local encryption at rest. Expo Go does not support custom native SQLCipher builds.

## Decision

1. Build the mobile client with **React Native + Expo Development Builds + TypeScript (`strict`)** and **Expo Router**.
2. Use **SQLCipher-encrypted SQLite** (`expo-sqlite` with SQLCipher enabled in native builds) as the single authoritative local persistence layer.
3. Store the database unlock envelope outside the encrypted database using **Android Keystore**-backed protection, independently unlockable by the mandatory user password and optional opt-in biometrics.
4. Do **not** build or require a backend service in v1. Any future backend requires a separate ADR and must never break offline-first operation.
5. Support manual, versioned, authenticated encrypted backup exports with restore preview and atomic restore.

## Consequences

- **Positive:** Zero cloud dependency, full offline reliability, strong local encryption, transactional integrity (ACID).
- **Trade-offs:** Requires EAS or local Android Development Builds from `P0-02` onward (cannot rely on Expo Go once native crypto/SQLCipher is added).
- **Risk Mitigation:** `P0-03` must prove SQLCipher + Keystore + password/biometric unlock on a physical Android device before Phase 1 feature persistence begins.
