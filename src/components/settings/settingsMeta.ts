import type { AppIconName } from '../AppIcon';
import type { FontSizePreset } from '../../logic/settings/settingsRepository';

export type SettingsSection =
  | 'account'
  | 'appearance'
  | 'security'
  | 'data'
  | 'about';

export const SECTION_META: Record<
  SettingsSection,
  { title: string; subtitle: string; icon: AppIconName }
> = {
  account: {
    title: 'Account',
    subtitle: 'Profile picture and display name on this device.',
    icon: 'home',
  },
  appearance: {
    title: 'Appearance',
    subtitle: 'Theme, accent color, font size, and website icons.',
    icon: 'sun',
  },
  security: {
    title: 'Security',
    subtitle: 'Auto-lock, clipboard safety, recovery code, and master password.',
    icon: 'shield-check',
  },
  data: {
    title: 'Data',
    subtitle: 'Encrypted backup, CSV tools, updates, and vault reset.',
    icon: 'download',
  },
  about: {
    title: 'About',
    subtitle: 'Version, developer, and project information.',
    icon: 'notes',
  },
};

export const AVATAR_COLORS = [
  '#7525D8',
  '#2563EB',
  '#0891B2',
  '#16A34A',
  '#D97706',
  '#DB2777',
  '#3F3F46',
] as const;

export const FONT_SIZES: { id: FontSizePreset; label: string }[] = [
  { id: 'small', label: 'Small' },
  { id: 'medium', label: 'Medium' },
  { id: 'large', label: 'Large' },
];

export const AUTO_LOCK_PRESETS = [1, 5, 15, 30] as const;

export function computeInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'TU';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
}
