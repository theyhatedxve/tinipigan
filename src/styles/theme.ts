// Shared color palettes, spacing, corner radius, and text sizes for Tinipigan.

export type ThemeMode = 'light' | 'dark';
export type AccentPreset = 'purple' | 'sage' | 'clay' | 'slate' | 'moss' | 'dusk';

export const ACCENT_PRESETS: {
  id: AccentPreset;
  label: string;
  lightPrimary: string;
  lightSoft: string;
  darkPrimary: string;
  darkSoft: string;
  heroBg: string;
  heroWave: string;
}[] = [
  {
    id: 'purple',
    label: 'Purple',
    lightPrimary: '#7525D8',
    lightSoft: '#EEE5FC',
    darkPrimary: '#A875F2',
    darkSoft: '#3B285E',
    heroBg: '#2B0D4F',
    heroWave: 'rgba(157, 78, 221, 0.24)',
  },
  {
    id: 'sage',
    label: 'Sage',
    lightPrimary: '#2E7D5B',
    lightSoft: '#E3F5EC',
    darkPrimary: '#5CD19B',
    darkSoft: '#193B2C',
    heroBg: '#123526',
    heroWave: 'rgba(92, 209, 155, 0.22)',
  },
  {
    id: 'clay',
    label: 'Clay',
    lightPrimary: '#B85D43',
    lightSoft: '#FBEAE4',
    darkPrimary: '#E88B6F',
    darkSoft: '#422219',
    heroBg: '#461E14',
    heroWave: 'rgba(232, 139, 111, 0.22)',
  },
  {
    id: 'slate',
    label: 'Slate',
    lightPrimary: '#2D6A9F',
    lightSoft: '#E4F0FA',
    darkPrimary: '#6CB4EE',
    darkSoft: '#1A344D',
    heroBg: '#112E48',
    heroWave: 'rgba(108, 180, 238, 0.22)',
  },
  {
    id: 'moss',
    label: 'Moss',
    lightPrimary: '#4D7C0F',
    lightSoft: '#ECF7DA',
    darkPrimary: '#A3E635',
    darkSoft: '#273812',
    heroBg: '#213608',
    heroWave: 'rgba(163, 230, 53, 0.2)',
  },
  {
    id: 'dusk',
    label: 'Dusk',
    lightPrimary: '#7E57C2',
    lightSoft: '#EFEAF9',
    darkPrimary: '#B39DDB',
    darkSoft: '#31254D',
    heroBg: '#2A1F47',
    heroWave: 'rgba(179, 157, 219, 0.22)',
  },
];

export type ThemeColors = {
  background: string;
  surface: string;
  surfaceElevated: string;
  insetBg: string;
  chipBg: string;
  chipActiveBg: string;
  pillBg: string;
  trackBg: string;
  heroBg: string;
  heroWave: string;
  heroWaveInner: string;
  heroMutedText: string;
  ctaPrimary: string;
  primary: string;
  primaryLight: string;
  primaryText: string;
  text: string;
  muted: string;
  border: string;
  softText: string;
  welcomeEyebrow: string;
  success: string;
  warning: string;
  danger: string;
  amberBg: string;
  amberBorder: string;
  amberText: string;
  mintBg: string;
  mintText: string;
  dangerBg: string;
  dangerText: string;
};

export const lightColors: ThemeColors = {
  background: '#F8F5FF',
  surface: '#FFFFFF',
  surfaceElevated: '#FFFFFF',
  insetBg: '#F6F2FC',
  chipBg: '#F3EEF9',
  chipActiveBg: '#EADCFB',
  pillBg: '#EFE7FC',
  trackBg: '#E8DFF7',
  heroBg: '#2B0D4F',
  heroWave: 'rgba(157, 78, 221, 0.24)',
  heroWaveInner: 'rgba(255, 255, 255, 0.14)',
  heroMutedText: '#D5C6F0',
  ctaPrimary: '#7525D8',
  primary: '#7525D8',
  primaryLight: '#EEE5FC',
  primaryText: '#FFFFFF',
  text: '#251A35',
  muted: '#6C6279',
  border: '#E8E0F0',
  softText: '#F0E5FF',
  welcomeEyebrow: '#E9D7FF',
  success: '#1E7E4E',
  warning: '#B25E09',
  danger: '#B42318',
  amberBg: '#FDF2DA',
  amberBorder: '#EAD196',
  amberText: '#7C4700',
  mintBg: '#E3F9EA',
  mintText: '#1B6E36',
  dangerBg: '#FEE2E2',
  dangerText: '#B91C1C',
};

export const darkColors: ThemeColors = {
  background: '#130E1D',
  surface: '#1D162B',
  surfaceElevated: '#241B35',
  insetBg: '#1A1328',
  chipBg: '#211932',
  chipActiveBg: '#332154',
  pillBg: '#251B3B',
  trackBg: '#2D2246',
  heroBg: '#2B0D4F',
  heroWave: 'rgba(157, 78, 221, 0.24)',
  heroWaveInner: 'rgba(255, 255, 255, 0.14)',
  heroMutedText: '#D5C6F0',
  ctaPrimary: '#7525D8',
  primary: '#A875F2',
  primaryLight: '#3B285E',
  primaryText: '#FFFFFF',
  text: '#F6F2FF',
  muted: '#B5A8C9',
  border: '#3A2E52',
  softText: '#E8DCFF',
  welcomeEyebrow: '#D8C7F0',
  success: '#3CCB7F',
  warning: '#F5A524',
  danger: '#F97066',
  amberBg: '#3B2D12',
  amberBorder: '#8C6718',
  amberText: '#F7D070',
  mintBg: '#143322',
  mintText: '#6EE7B7',
  dangerBg: '#3B1822',
  dangerText: '#FCA5A5',
};

export const colors = lightColors;

export function getThemeColors(
  mode: ThemeMode,
  accent: AccentPreset = 'purple'
): ThemeColors {
  const base = mode === 'dark' ? darkColors : lightColors;
  const preset =
    ACCENT_PRESETS.find((item) => item.id === accent) ?? ACCENT_PRESETS[0];
  return {
    ...base,
    primary: mode === 'dark' ? preset.darkPrimary : preset.lightPrimary,
    primaryLight: mode === 'dark' ? preset.darkSoft : preset.lightSoft,
    ctaPrimary: preset.lightPrimary,
    heroBg: preset.heroBg,
    heroWave: preset.heroWave,
    chipActiveBg: mode === 'dark' ? preset.darkSoft : preset.lightSoft,
  };
}

export function scaleFontSize(baseSize: number, largeText: boolean): number {
  return largeText ? Math.round(baseSize * 1.15) : baseSize;
}

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  xxxl: 32,
};

export const radius = {
  sm: 8,
  md: 12,
  lg: 18,
  xl: 22,
};

export const typography = {
  caption: 11,
  small: 12,
  body: 14,
  cardTitle: 16,
  section: 20,
  heading: 24,
  title: 32,
};

export const typeScale = {
  caption: { fontSize: 11, lineHeight: 14, letterSpacing: 0.2, fontWeight: '600' as const },
  small: { fontSize: 12, lineHeight: 16, letterSpacing: 0.1, fontWeight: '500' as const },
  body: { fontSize: 14, lineHeight: 20, letterSpacing: 0, fontWeight: '400' as const },
  cardTitle: { fontSize: 16, lineHeight: 22, letterSpacing: -0.2, fontWeight: '700' as const },
  section: { fontSize: 20, lineHeight: 26, letterSpacing: -0.35, fontWeight: '700' as const },
  heading: { fontSize: 24, lineHeight: 30, letterSpacing: -0.45, fontWeight: '800' as const },
  title: { fontSize: 32, lineHeight: 38, letterSpacing: -0.6, fontWeight: '800' as const },
};
