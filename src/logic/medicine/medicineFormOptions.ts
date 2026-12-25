import type { ScheduleFrequency } from './medicineRules';

export const MEDICINE_FORMS = ['Tablet', 'Capsule'] as const;
export type MedicineFormKind = (typeof MEDICINE_FORMS)[number];

export const MEDICINE_DOSE_OPTIONS: Record<MedicineFormKind, readonly string[]> = {
  Tablet: ['½ tablet', '1 tablet', '1½ tablets', '2 tablets', '3 tablets'],
  Capsule: ['1 capsule', '2 capsules', '3 capsules'],
};

export const MEDICINE_FREQUENCIES: { id: ScheduleFrequency; label: string }[] = [
  { id: 'daily', label: 'Once a Day' },
  { id: 'twice_daily', label: 'Twice a Day' },
  { id: 'thrice_daily', label: 'Thrice a Day' },
];

export const MEDICINE_INTERVAL_OPTIONS = [
  'After Breakfast', 'After Lunch', 'After Dinner', 'After Meals',
  'Before Meals', 'Every 6 hours', 'Every 8 hours', 'Every 12 hours', 'At Bedtime',
] as const;

export function parseMedicineClock(raw: string): { h: number; m: number } {
  const match = raw.trim().match(/^(\d{1,2}):(\d{2})$/);
  if (!match) return { h: 8, m: 0 };
  return {
    h: Math.min(23, Math.max(0, Number(match[1]))),
    m: Math.min(59, Math.max(0, Number(match[2]))),
  };
}

export function formatMedicineClock(h: number, m: number): string {
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}
