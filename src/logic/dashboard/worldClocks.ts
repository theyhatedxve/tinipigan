import { getActiveDatabase } from '../database/connection';

const WORLD_CLOCKS_KEY = 'world_clocks_v1';

export type WorldClockCity = {
  id: string;
  city: string;
  country?: string;
  timeZone: string;
  isLocal?: boolean;
};

export const WORLD_CLOCK_CATALOG: WorldClockCity[] = [
  { id: 'manila', city: 'Manila', country: 'Philippines', timeZone: 'Asia/Manila' },
  { id: 'tokyo', city: 'Tokyo', country: 'Japan', timeZone: 'Asia/Tokyo' },
  { id: 'seoul', city: 'Seoul', country: 'South Korea', timeZone: 'Asia/Seoul' },
  { id: 'singapore', city: 'Singapore', country: 'Singapore', timeZone: 'Asia/Singapore' },
  { id: 'hong_kong', city: 'Hong Kong', country: 'China', timeZone: 'Asia/Hong_Kong' },
  { id: 'taipei', city: 'Taipei', country: 'Taiwan', timeZone: 'Asia/Taipei' },
  { id: 'bangkok', city: 'Bangkok', country: 'Thailand', timeZone: 'Asia/Bangkok' },
  { id: 'jakarta', city: 'Jakarta', country: 'Indonesia', timeZone: 'Asia/Jakarta' },
  { id: 'kuala_lumpur', city: 'Kuala Lumpur', country: 'Malaysia', timeZone: 'Asia/Kuala_Lumpur' },
  { id: 'ho_chi_minh', city: 'Ho Chi Minh', country: 'Vietnam', timeZone: 'Asia/Ho_Chi_Minh' },
  { id: 'shanghai', city: 'Shanghai', country: 'China', timeZone: 'Asia/Shanghai' },
  { id: 'mumbai', city: 'Mumbai', country: 'India', timeZone: 'Asia/Kolkata' },
  { id: 'dubai', city: 'Dubai', country: 'UAE', timeZone: 'Asia/Dubai' },
  { id: 'riyadh', city: 'Riyadh', country: 'Saudi Arabia', timeZone: 'Asia/Riyadh' },
  { id: 'doha', city: 'Doha', country: 'Qatar', timeZone: 'Asia/Qatar' },
  { id: 'sydney', city: 'Sydney', country: 'Australia', timeZone: 'Australia/Sydney' },
  { id: 'melbourne', city: 'Melbourne', country: 'Australia', timeZone: 'Australia/Melbourne' },
  { id: 'auckland', city: 'Auckland', country: 'New Zealand', timeZone: 'Pacific/Auckland' },
  { id: 'honolulu', city: 'Honolulu', country: 'USA', timeZone: 'Pacific/Honolulu' },
  { id: 'los_angeles', city: 'Los Angeles', country: 'USA', timeZone: 'America/Los_Angeles' },
  { id: 'san_francisco', city: 'San Francisco', country: 'USA', timeZone: 'America/Los_Angeles' },
  { id: 'vancouver', city: 'Vancouver', country: 'Canada', timeZone: 'America/Vancouver' },
  { id: 'denver', city: 'Denver', country: 'USA', timeZone: 'America/Denver' },
  { id: 'chicago', city: 'Chicago', country: 'USA', timeZone: 'America/Chicago' },
  { id: 'mexico_city', city: 'Mexico City', country: 'Mexico', timeZone: 'America/Mexico_City' },
  { id: 'new_york', city: 'New York', country: 'USA', timeZone: 'America/New_York' },
  { id: 'toronto', city: 'Toronto', country: 'Canada', timeZone: 'America/Toronto' },
  { id: 'sao_paulo', city: 'São Paulo', country: 'Brazil', timeZone: 'America/Sao_Paulo' },
  { id: 'buenos_aires', city: 'Buenos Aires', country: 'Argentina', timeZone: 'America/Argentina/Buenos_Aires' },
  { id: 'london', city: 'London', country: 'UK', timeZone: 'Europe/London' },
  { id: 'dublin', city: 'Dublin', country: 'Ireland', timeZone: 'Europe/Dublin' },
  { id: 'lisbon', city: 'Lisbon', country: 'Portugal', timeZone: 'Europe/Lisbon' },
  { id: 'paris', city: 'Paris', country: 'France', timeZone: 'Europe/Paris' },
  { id: 'madrid', city: 'Madrid', country: 'Spain', timeZone: 'Europe/Madrid' },
  { id: 'berlin', city: 'Berlin', country: 'Germany', timeZone: 'Europe/Berlin' },
  { id: 'amsterdam', city: 'Amsterdam', country: 'Netherlands', timeZone: 'Europe/Amsterdam' },
  { id: 'rome', city: 'Rome', country: 'Italy', timeZone: 'Europe/Rome' },
  { id: 'zurich', city: 'Zurich', country: 'Switzerland', timeZone: 'Europe/Zurich' },
  { id: 'stockholm', city: 'Stockholm', country: 'Sweden', timeZone: 'Europe/Stockholm' },
  { id: 'athens', city: 'Athens', country: 'Greece', timeZone: 'Europe/Athens' },
  { id: 'istanbul', city: 'Istanbul', country: 'Turkey', timeZone: 'Europe/Istanbul' },
  { id: 'cairo', city: 'Cairo', country: 'Egypt', timeZone: 'Africa/Cairo' },
  { id: 'johannesburg', city: 'Johannesburg', country: 'South Africa', timeZone: 'Africa/Johannesburg' },
  { id: 'nairobi', city: 'Nairobi', country: 'Kenya', timeZone: 'Africa/Nairobi' },
  { id: 'utc', city: 'UTC', country: 'Universal Time', timeZone: 'UTC' },
];

export function detectLocalClock(): WorldClockCity {
  try {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
    const match = WORLD_CLOCK_CATALOG.find((c) => c.timeZone === tz);
    if (match) return { ...match, isLocal: true };
    if (tz) {
      const label = tz.split('/').pop()?.replace(/_/g, ' ') || 'Local';
      return { id: `local_${tz.toLowerCase()}`, city: label, timeZone: tz, isLocal: true };
    }
  } catch {
    // Fallback below.
  }
  return { id: 'manila', city: 'Manila', country: 'Philippines', timeZone: 'Asia/Manila', isLocal: true };
}

export function getDefaultWorldClocks(): WorldClockCity[] {
  const local = detectLocalClock();
  const defaults = [local];
  for (const fallbackId of ['tokyo', 'new_york']) {
    const found = WORLD_CLOCK_CATALOG.find((c) => c.id === fallbackId);
    if (found && found.id !== local.id) defaults.push(found);
  }
  return defaults;
}

export const DEFAULT_WORLD_CLOCKS: WorldClockCity[] = getDefaultWorldClocks();
export const EXTRA_WORLD_CLOCKS: WorldClockCity[] = WORLD_CLOCK_CATALOG;

export function isValidTimeZone(tz: string): boolean {
  try {
    new Intl.DateTimeFormat('en-US', { timeZone: tz }).format(new Date());
    return true;
  } catch {
    return false;
  }
}

export async function loadWorldClocks(): Promise<WorldClockCity[]> {
  const db = getActiveDatabase();
  if (!db) return getDefaultWorldClocks();
  try {
    const row = await db.getFirstAsync<{ value_json: string }>(
      'SELECT value_json FROM app_settings WHERE key = ? LIMIT 1;',
      WORLD_CLOCKS_KEY
    );
    if (!row?.value_json) return getDefaultWorldClocks();
    const parsed = JSON.parse(row.value_json);
    if (!Array.isArray(parsed) || parsed.length === 0) return getDefaultWorldClocks();
    const valid = parsed.filter(
      (item): item is WorldClockCity =>
        Boolean(item && typeof item.id === 'string' && typeof item.city === 'string' && typeof item.timeZone === 'string')
    );
    return valid.length > 0 ? valid : getDefaultWorldClocks();
  } catch {
    return getDefaultWorldClocks();
  }
}

export async function saveWorldClocks(cities: WorldClockCity[]): Promise<void> {
  const db = getActiveDatabase();
  if (!db) return;
  try {
    const now = Date.now();
    await db.runAsync(
      `INSERT INTO app_settings (key, value_json, updated_at)
       VALUES (?, ?, ?)
       ON CONFLICT(key) DO UPDATE SET value_json = excluded.value_json, updated_at = excluded.updated_at;`,
      WORLD_CLOCKS_KEY,
      JSON.stringify(cities),
      now
    );
  } catch {
    // Non-fatal persistence failure.
  }
}

export type FormattedClockReading = {
  id: string;
  city: string;
  isLocal: boolean;
  timeText: string;
  dateText: string;
};

export function formatWorldClockReading(city: WorldClockCity, now: Date): FormattedClockReading {
  try {
    const timeText = now.toLocaleTimeString('en-US', {
      timeZone: city.timeZone,
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: true,
    });
    const dateText = now.toLocaleDateString('en-US', {
      timeZone: city.timeZone,
      weekday: 'short',
      month: 'short',
      day: 'numeric',
    });
    return { id: city.id, city: city.city, isLocal: Boolean(city.isLocal), timeText, dateText };
  } catch {
    return {
      id: city.id,
      city: city.city,
      isLocal: Boolean(city.isLocal),
      timeText: now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: true }),
      dateText: now.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' }),
    };
  }
}
