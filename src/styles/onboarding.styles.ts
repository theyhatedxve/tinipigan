import { StyleSheet } from 'react-native';
import { scaleFontSize, spacing, type ThemeColors } from './theme';
import { getOnboardingControlStyles } from './onboardingControls.styles';

const STAGE_BG_BY_ACCENT: Record<string, string> = {
  '#7525D8': '#240B42',
  '#A875F2': '#1F0C38',
  '#2E7D5B': '#103022',
  '#5CD19B': '#0E291D',
  '#B85D43': '#3E1A11',
  '#E88B6F': '#33150E',
  '#2D6A9F': '#0F2A42',
  '#6CB4EE': '#0C2236',
  '#4D7C0F': '#1D3007',
  '#A3E635': '#182806',
  '#7E57C2': '#24193E',
  '#B39DDB': '#1E1433',
};

export function getStageBg(palette: ThemeColors): string {
  return STAGE_BG_BY_ACCENT[palette.primary] ?? '#240B42';
}

export function getOnboardingStyles(
  palette: ThemeColors,
  isDark: boolean,
  largeText: boolean
) {
  const s = (n: number) => scaleFontSize(n, largeText);
  const stageBg = getStageBg(palette);
  const controls = getOnboardingControlStyles(palette, isDark, largeText);

  const layout = StyleSheet.create({
    safeArea: { flex: 1, backgroundColor: palette.background },
    flex: { flex: 1 },
    scrollContent: { flexGrow: 1, paddingBottom: spacing.xxl },
    stage: {
      backgroundColor: stageBg,
      borderBottomLeftRadius: 32,
      borderBottomRightRadius: 32,
      paddingHorizontal: spacing.xl,
      paddingTop: spacing.md,
      paddingBottom: 52,
      overflow: 'hidden',
    },
    stageInner: {
      width: '100%',
      maxWidth: 520,
      alignSelf: 'center',
      gap: spacing.lg,
    },
    stageGlow: {
      position: 'absolute',
      top: -90,
      right: -70,
      width: 240,
      height: 240,
      borderRadius: 120,
      backgroundColor: 'rgba(255, 255, 255, 0.06)',
    },
    topBar: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.md,
      minHeight: 40,
    },
    backBtn: {
      width: 40,
      height: 40,
      borderRadius: 20,
      backgroundColor: 'rgba(255, 255, 255, 0.14)',
      borderWidth: StyleSheet.hairlineWidth,
      borderColor: 'rgba(255, 255, 255, 0.24)',
      alignItems: 'center',
      justifyContent: 'center',
    },
    progressTrack: { flex: 1, flexDirection: 'row', gap: 6 },
    progressSeg: {
      flex: 1,
      height: 4,
      borderRadius: 2,
      backgroundColor: 'rgba(255, 255, 255, 0.2)',
    },
    progressSegDone: { backgroundColor: 'rgba(255, 255, 255, 0.6)' },
    progressSegActive: { flex: 1.5, backgroundColor: '#FFFFFF' },
    stepLabel: {
      color: 'rgba(255, 255, 255, 0.84)',
      fontSize: s(12),
      fontWeight: '700',
      fontVariant: ['tabular-nums'],
    },
    skipPill: {
      paddingHorizontal: 12,
      paddingVertical: 6,
      borderRadius: 999,
      backgroundColor: 'rgba(255, 255, 255, 0.16)',
    },
    skipPillText: { color: '#FFFFFF', fontSize: s(12), fontWeight: '700' },
    stageHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: spacing.lg,
    },
    stageTextCol: { flex: 1, gap: 6 },
    stageTitle: {
      color: '#FFFFFF',
      fontSize: s(28),
      fontWeight: '800',
      lineHeight: s(34),
      letterSpacing: -0.6,
    },
    stageSubtitle: {
      color: 'rgba(255, 255, 255, 0.78)',
      fontSize: s(14),
      lineHeight: s(20),
      fontWeight: '500',
    },
    avatarRing: {
      width: 72,
      height: 72,
      borderRadius: 36,
      alignItems: 'center',
      justifyContent: 'center',
      borderWidth: 2.5,
      borderColor: 'rgba(255, 255, 255, 0.5)',
      overflow: 'hidden',
    },
    avatarImage: { width: '100%', height: '100%' },
    avatarInitials: { color: '#FFFFFF', fontSize: s(24), fontWeight: '800' },
    stageIconBadge: {
      width: 58,
      height: 58,
      borderRadius: 18,
      backgroundColor: 'rgba(255, 255, 255, 0.14)',
      borderWidth: StyleSheet.hairlineWidth,
      borderColor: 'rgba(255, 255, 255, 0.28)',
      alignItems: 'center',
      justifyContent: 'center',
    },
    sheetWrap: {
      width: '100%',
      maxWidth: 520,
      alignSelf: 'center',
      paddingHorizontal: spacing.xl,
      marginTop: -28,
      gap: spacing.md,
    },
    card: {
      backgroundColor: palette.surface,
      borderRadius: 26,
      borderWidth: StyleSheet.hairlineWidth,
      borderColor: palette.border,
      padding: spacing.xl,
      gap: spacing.lg,
      shadowColor: '#120624',
      shadowOffset: { width: 0, height: 10 },
      shadowOpacity: isDark ? 0.34 : 0.08,
      shadowRadius: 20,
      elevation: 6,
    },
  });

  return { ...layout, ...controls };
}
