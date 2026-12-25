import { getActiveDatabase } from '../database/connection';

const MUNI_TOUR_KEY = 'muni_welcome_tour_v1';

export type MuniTourStep = {
  badge: string;
  title: string;
  body: string;
};

/**
 * Maps a character to one of the 12 talking-pose indices:
 * 0: 01-closed, 1: 02-soft-open, 2: 03-ah, 3: 04-eh, 4: 05-ee, 5: 06-oh, 6: 07-oo,
 * 7: closed-mouth, 8: ah, 9: ee, 10: oh, 11: oo.
 */
export function poseForSpeechChar(char: string, prevPose: number, charIndex = 0): number {
  const c = char.toLowerCase();
  const alt = Math.floor(charIndex / 14) % 2 === 1;
  if (!c || /[.!?]/.test(c)) return 7;
  if (/[\s,—:;]/.test(c) || c === 'm' || c === 'b' || c === 'p') return 0;
  if (c === 'a') return alt ? 8 : 2;
  if (c === 'e' || c === 'h') return 3;
  if (c === 'i' || c === 'y') return alt ? 9 : 4;
  if (c === 'o') return alt ? 10 : 5;
  if (c === 'u' || c === 'w') return alt ? 11 : 6;
  return prevPose === 0 || prevPose === 7 ? 1 : 1;
}

export function delayForSpeechChar(char: string): number {
  if (char === '.' || char === '!' || char === '?') return 320;
  if (char === ',' || char === '—') return 190;
  if (char === ' ') return 68;
  return 46;
}

export function getMuniTourSteps(displayName: string): MuniTourStep[] {
  const first = displayName.trim().split(/\s+/)[0];
  const greeting = first && displayName !== 'Tinipigan User' ? `Hi ${first}!` : 'Welcome!';

  return [
    {
      badge: 'MEET MUNI',
      title: `${greeting} I’m Muni, your offline guide`,
      body: 'I live at the top of your Dashboard with daily briefings and quick shortcuts. Tap the shirt badge next to me anytime to try new outfits and world landmarks.',
    },
    {
      badge: 'DASHBOARD',
      title: 'Your day & finances at a glance',
      body: 'Check weekly Income and Expenses, jump into upcoming tasks and recent credentials, and customize your own World Clocks right on the Home screen.',
    },
    {
      badge: 'NAVIGATION',
      title: 'Fast bottom bar & slide-out Sidebar',
      body: 'Switch between Tasks, Notes, Home, Calendar, and Folders from the animated bottom bar—or open the top-left menu for your Vault, Budget, and Medicine tracker.',
    },
    {
      badge: 'WHAT’S NEW',
      title: 'Private, themed & built for speed',
      body: 'Everything matches your chosen theme and accent, with rich reminder notifications, toggleable haptics, home-screen widgets, and 100% local encryption.',
    },
  ];
}

export async function hasSeenMuniTour(): Promise<boolean> {
  const db = getActiveDatabase();
  if (!db) return true;
  try {
    const row = await db.getFirstAsync<{ value_json: string }>(
      'SELECT value_json FROM app_settings WHERE key = ? LIMIT 1;',
      MUNI_TOUR_KEY
    );
    return Boolean(row?.value_json === '1');
  } catch {
    return true;
  }
}

export async function markMuniTourSeen(): Promise<void> {
  const db = getActiveDatabase();
  if (!db) return;
  try {
    await db.runAsync(
      `INSERT INTO app_settings (key, value_json, updated_at)
       VALUES (?, ?, ?)
       ON CONFLICT(key) DO UPDATE SET
         value_json = excluded.value_json,
         updated_at = excluded.updated_at;`,
      MUNI_TOUR_KEY,
      '1',
      Date.now()
    );
  } catch {
    // Ignore persistence errors during teardown.
  }
}
