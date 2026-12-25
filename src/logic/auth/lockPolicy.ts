export const PIN_LENGTH = 6;
export const MIN_PASSWORD_LENGTH = 6;
export const BACKGROUND_LOCK_TIMEOUT_MS = 60_000;

export function isValidPin(value: string): boolean {
  return /^\d{6}$/.test(value);
}

export function shouldLockAfterBackground(
  backgroundedAtMs: number | null,
  resumedAtMs: number = Date.now(),
  timeoutMs: number = BACKGROUND_LOCK_TIMEOUT_MS
): boolean {
  if (backgroundedAtMs === null) return false;
  return resumedAtMs - backgroundedAtMs >= timeoutMs;
}
