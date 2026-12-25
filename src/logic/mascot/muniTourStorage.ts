import { getActiveDatabase } from '../database/connection';

const MUNI_TOUR_KEY = 'muni_welcome_tour_v1';

export type MuniTourStep = {
  badge: string;
  title: string;
  body: string;
};

export function poseForSpeechChar(char: string, prevPose: number): number {
  const c = char.toLowerCase();
  if (!c || /[\s.,!?—:;]/.test(c) || c === 'm' || c === 'b' || c === 'p') return 0;
  if (c === 'a') return 1;
  if (c === 'e' || c === 'i' || c === 'y') return 2;
  if (c === 'o') return 3;
  if (c === 'u' || c === 'w') return 4;
  return prevPose === 0 ? 1 : prevPose;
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
