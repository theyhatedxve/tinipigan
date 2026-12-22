import { StyleSheet } from 'react-native';

import {
  radius,
  scaleFontSize,
  spacing,
  typography,
  type ThemeColors,
} from './theme';

export function getMascotStyles(
  palette: ThemeColors,
  largeText: boolean,
  bottomInset: number
) {
  return StyleSheet.create({
    peekButton: {
      position: 'absolute',
      right: -2,
      bottom: Math.max(bottomInset, spacing.sm) + 84,
      width: 78,
      height: 92,
      backgroundColor: 'transparent',
      alignItems: 'flex-end',
      justifyContent: 'center',
      zIndex: 50,
    },
    peekButtonPressed: {
      transform: [{ translateX: -6 }, { scale: 1.04 }],
    },
    peekImage: {
      width: 78,
      height: 92,
    },
    backdrop: {
      flex: 1,
      backgroundColor: 'rgba(19, 14, 29, 0.48)',
      justifyContent: 'flex-end',
    },
    sheet: {
      maxHeight: '82%',
      backgroundColor: palette.background,
      borderTopLeftRadius: radius.xl,
      borderTopRightRadius: radius.xl,
      borderTopWidth: 1,
      borderColor: palette.border,
      paddingBottom: Math.max(bottomInset, spacing.md),
      overflow: 'hidden',
    },
    header: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingHorizontal: spacing.lg,
      paddingVertical: spacing.md,
      backgroundColor: palette.surface,
      borderBottomWidth: 1,
      borderColor: palette.border,
    },
    headerLeft: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.sm,
    },
    avatarCircle: {
      width: 38,
      height: 38,
      borderRadius: 19,
      backgroundColor: palette.primaryLight,
      alignItems: 'center',
      justifyContent: 'center',
      overflow: 'hidden',
    },
    headerTitle: {
      fontSize: scaleFontSize(typography.cardTitle, largeText),
      fontWeight: '700',
      color: palette.text,
    },
    headerSubtitle: {
      fontSize: scaleFontSize(typography.caption, largeText),
      color: palette.muted,
    },
    headerActions: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.xs,
    },
    iconBtn: {
      width: 34,
      height: 34,
      borderRadius: 17,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: palette.background,
    },
    chipsRow: {
      paddingHorizontal: spacing.lg,
      paddingVertical: spacing.sm,
      gap: spacing.sm,
    },
    chip: {
      paddingHorizontal: spacing.md,
      paddingVertical: spacing.xs + 2,
      borderRadius: 999,
      backgroundColor: palette.surface,
      borderWidth: 1,
      borderColor: palette.border,
    },
    chipText: {
      fontSize: scaleFontSize(typography.small, largeText),
      color: palette.text,
    },
    messagesWrap: {
      paddingHorizontal: spacing.lg,
      paddingVertical: spacing.sm,
      gap: spacing.sm,
    },
    bubbleRow: {
      flexDirection: 'row',
      width: '100%',
    },
    bubbleRowUser: {
      justifyContent: 'flex-end',
    },
    bubbleRowAssistant: {
      justifyContent: 'flex-start',
    },
    bubble: {
      maxWidth: '86%',
      borderRadius: radius.md,
      paddingHorizontal: spacing.md,
      paddingVertical: spacing.sm + 2,
    },
    bubbleUser: {
      backgroundColor: palette.primary,
    },
    bubbleAssistant: {
      backgroundColor: palette.surface,
      borderWidth: 1,
      borderColor: palette.border,
    },
    bubbleTextUser: {
      fontSize: scaleFontSize(typography.body, largeText),
      color: palette.primaryText,
      lineHeight: 20,
    },
    bubbleTextAssistant: {
      fontSize: scaleFontSize(typography.body, largeText),
      color: palette.text,
      lineHeight: 20,
    },
    draftCard: {
      marginTop: spacing.xs,
      backgroundColor: palette.surface,
      borderWidth: 1,
      borderColor: palette.border,
      borderRadius: radius.md,
      padding: spacing.md,
      gap: spacing.xs + 2,
      maxWidth: '92%',
    },
    draftTitle: {
      fontSize: scaleFontSize(typography.body, largeText),
      fontWeight: '700',
      color: palette.text,
    },
    draftRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      gap: spacing.md,
    },
    draftLabel: {
      fontSize: scaleFontSize(typography.small, largeText),
      color: palette.muted,
    },
    draftValue: {
      fontSize: scaleFontSize(typography.small, largeText),
      color: palette.text,
      fontWeight: '600',
      flexShrink: 1,
      textAlign: 'right',
    },
    draftActions: {
      flexDirection: 'row',
      gap: spacing.sm,
      marginTop: spacing.xs,
    },
    draftBtn: {
      flex: 1,
      paddingVertical: spacing.sm,
      borderRadius: radius.sm,
      alignItems: 'center',
      justifyContent: 'center',
    },
    draftBtnPrimary: {
      backgroundColor: palette.primary,
    },
    draftBtnSecondary: {
      backgroundColor: palette.background,
      borderWidth: 1,
      borderColor: palette.border,
    },
    draftBtnPrimaryText: {
      color: palette.primaryText,
      fontWeight: '600',
      fontSize: scaleFontSize(typography.small, largeText),
    },
    draftBtnSecondaryText: {
      color: palette.text,
      fontWeight: '600',
      fontSize: scaleFontSize(typography.small, largeText),
    },
    draftStatus: {
      fontSize: scaleFontSize(typography.caption, largeText),
      fontWeight: '600',
      marginTop: spacing.xs,
    },
    composer: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.sm,
      paddingHorizontal: spacing.lg,
      paddingTop: spacing.sm,
      borderTopWidth: 1,
      borderColor: palette.border,
      backgroundColor: palette.surface,
    },
    input: {
      flex: 1,
      minHeight: 42,
      maxHeight: 96,
      borderRadius: radius.md,
      borderWidth: 1,
      borderColor: palette.border,
      backgroundColor: palette.background,
      paddingHorizontal: spacing.md,
      paddingVertical: spacing.sm,
      fontSize: scaleFontSize(typography.body, largeText),
      color: palette.text,
    },
    sendBtn: {
      height: 42,
      paddingHorizontal: spacing.md,
      borderRadius: radius.md,
      backgroundColor: palette.primary,
      alignItems: 'center',
      justifyContent: 'center',
    },
    sendBtnDisabled: {
      opacity: 0.45,
    },
    sendBtnText: {
      color: palette.primaryText,
      fontWeight: '600',
      fontSize: scaleFontSize(typography.small, largeText),
    },
  });
}
