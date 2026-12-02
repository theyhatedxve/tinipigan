import { StyleSheet } from 'react-native';
import { radius, scaleFontSize, spacing, typography, type ThemeColors } from './theme';

export function getFinanceStyles(palette: ThemeColors, largeText: boolean) {
  const size = (value: number) => scaleFontSize(value, largeText);
  return StyleSheet.create({
    safeArea: { flex: 1, backgroundColor: palette.background },
    header: { paddingHorizontal: spacing.xl, paddingTop: spacing.sm, paddingBottom: spacing.md },
    content: { paddingHorizontal: spacing.xl, paddingBottom: spacing.xxxl, gap: spacing.xl },
    title: { color: palette.text, fontSize: size(typography.title), fontWeight: '800' },
    section: { gap: spacing.sm },
    sectionHeading: { color: palette.text, fontSize: size(typography.section), fontWeight: '700' },
    sectionBar: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: spacing.sm },
    group: { backgroundColor: palette.surface, borderRadius: radius.lg, borderWidth: 1, borderColor: palette.border, paddingHorizontal: spacing.lg },
    row: { paddingVertical: spacing.md, gap: spacing.xs },
    dividedRow: { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: palette.border },
    rowTop: { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', flexWrap: 'wrap', gap: spacing.sm },
    rowTitle: { color: palette.text, fontSize: size(typography.cardTitle), fontWeight: '700', flexShrink: 1 },
    amount: { color: palette.text, fontSize: size(typography.cardTitle), fontWeight: '700', fontVariant: ['tabular-nums'] },
    muted: { color: palette.muted, fontSize: size(typography.body) },
    label: { color: palette.text, fontSize: size(typography.body), fontWeight: '700' },
    form: { gap: spacing.lg },
    field: { gap: spacing.sm },
    input: { minHeight: 48, color: palette.text, fontSize: size(typography.body), backgroundColor: palette.surface, borderWidth: 1, borderColor: palette.border, borderRadius: radius.md, paddingVertical: spacing.md, paddingHorizontal: spacing.lg },
    choices: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
    choice: { minHeight: 48, justifyContent: 'center', borderRadius: radius.md, borderWidth: 1, borderColor: palette.border, backgroundColor: palette.surface, paddingVertical: spacing.sm, paddingHorizontal: spacing.md },
    selected: { borderColor: palette.primary, backgroundColor: palette.primaryLight },
    action: { minHeight: 48, justifyContent: 'center', alignSelf: 'flex-start', borderRadius: radius.md, paddingHorizontal: spacing.md },
    actionLabel: { color: palette.text, fontSize: size(typography.body), fontWeight: '700' },
    primary: { minHeight: 48, justifyContent: 'center', alignItems: 'center', backgroundColor: palette.primaryLight, borderColor: palette.primary, borderWidth: 1, borderRadius: radius.md, paddingHorizontal: spacing.lg, paddingVertical: spacing.md },
    pressed: { opacity: 0.8 },
    disabled: { opacity: 0.55 },
    error: { color: palette.danger, fontSize: size(typography.body), fontWeight: '600' },
    warningBox: { backgroundColor: palette.surface, borderWidth: 1, borderColor: palette.warning, borderRadius: radius.md, padding: spacing.md, gap: spacing.sm },
    warningTitle: { color: palette.warning, fontSize: size(typography.cardTitle), fontWeight: '700' },
    dangerAmount: { color: palette.danger, fontSize: size(typography.cardTitle), fontWeight: '700', fontVariant: ['tabular-nums'] },
    dangerAction: { minHeight: 48, justifyContent: 'center', alignItems: 'center', backgroundColor: palette.surface, borderColor: palette.danger, borderWidth: 1, borderRadius: radius.md, paddingHorizontal: spacing.lg, paddingVertical: spacing.md },
  });
}
