import { getActiveDatabase } from '../database/connection';
import type { ThemeMode } from '../../styles/theme';
import { fail, ok, type ActionResult } from '../utils/result';

const PREFERENCES_SETTING_KEY = 'preferences_v1';

export type AppPreferences = {
  themeMode: ThemeMode;
  largeText: boolean;
  reduceMotion: boolean;
  maskNotifications: boolean;
};

export const DEFAULT_APP_PREFERENCES: AppPreferences = {
  themeMode: 'light',
  largeText: false,
  reduceMotion: false,
  maskNotifications: true,
};

export async function loadAppPreferences(): Promise<AppPreferences> {
  const db = getActiveDatabase();
  if (!db) return DEFAULT_APP_PREFERENCES;

  try {
    const row = await db.getFirstAsync<{ value_json: string }>(
      'SELECT value_json FROM app_settings WHERE key = ? LIMIT 1;',
      PREFERENCES_SETTING_KEY
    );
    if (!row) return DEFAULT_APP_PREFERENCES;

    const parsed = JSON.parse(row.value_json) as Partial<AppPreferences>;

    return {
      themeMode: parsed.themeMode === 'dark' ? 'dark' : 'light',
      largeText: Boolean(parsed.largeText),
      reduceMotion: Boolean(parsed.reduceMotion),
      maskNotifications:
        typeof parsed.maskNotifications === 'boolean'
          ? parsed.maskNotifications
          : true,
    };
  } catch {
    return DEFAULT_APP_PREFERENCES;
  }
}

export async function saveAppPreferences(
  preferences: AppPreferences
): Promise<ActionResult<void>> {
  const db = getActiveDatabase();
  if (!db) return fail('Database is locked.');

  try {
    await db.runAsync(
      `INSERT INTO app_settings (key, value_json, updated_at)
       VALUES (?, ?, ?)
       ON CONFLICT(key) DO UPDATE SET
         value_json = excluded.value_json,
         updated_at = excluded.updated_at;`,
      PREFERENCES_SETTING_KEY,
      JSON.stringify(preferences),
      Date.now()
    );
    return ok();
  } catch {
    return fail('Could not save preferences.');
  }
}
