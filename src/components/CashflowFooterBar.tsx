import { Pressable, StyleSheet, Text, View } from 'react-native';

import { usePreferences } from '../context/PreferencesContext';
import { scaleFontSize } from '../styles/theme';
import { AppIcon } from './AppIcon';

export type WalletOption = {
  id: string;
  name: string;
};

export type CashflowFooterBarProps = {
  isIncome: boolean;
  isSaving: boolean;
  canSave: boolean;
  wallets: WalletOption[];
  selectedWalletId: string;
  onSelectWallet: (id: string) => void;
  onSave: () => void;
};

export function CashflowFooterBar({
  isIncome,
  isSaving,
  canSave,
  wallets,
  selectedWalletId,
  onSelectWallet,
  onSave,
}: CashflowFooterBarProps) {
  const { palette, isDark, preferences } = usePreferences();
  const activeWallet =
    wallets.find((w) => w.id === selectedWalletId) ?? wallets[0];
  const pillBg = isDark ? '#1A1328' : '#F4F0FA';
  const activeAccent = isIncome ? '#16A34A' : '#E11D48';
  const saveBg = canSave ? activeAccent : isDark ? '#241B35' : '#E5DEF2';
  const saveFg = canSave ? '#FFFFFF' : palette.muted;
  const size = (v: number) => scaleFontSize(v, preferences.largeText);

  function cycleWallet() {
    if (wallets.length <= 1) return;
    const idx = wallets.findIndex((w) => w.id === activeWallet?.id);
    const next = wallets[(idx + 1) % wallets.length];
    if (next) onSelectWallet(next.id);
  }

  return (
    <View
      style={[
        styles.bar,
        { borderTopColor: palette.border, backgroundColor: palette.surface },
      ]}
    >
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Switch account wallet"
        onPress={cycleWallet}
        style={({ pressed }) => [
          styles.accountPill,
          { backgroundColor: pillBg, borderColor: palette.border },
          pressed && styles.pressed,
        ]}
      >
        <View
          style={[
            styles.avatar,
            { backgroundColor: palette.primaryLight },
          ]}
        >
          <Text
            style={[
              styles.avatarText,
              { color: palette.primary, fontSize: size(13) },
            ]}
          >
            {(activeWallet?.name ?? 'W').charAt(0).toUpperCase()}
          </Text>
        </View>
        <View style={styles.accountMeta}>
          <Text
            style={[
              styles.accountEyebrow,
              { color: palette.muted, fontSize: size(10) },
            ]}
          >
            ACCOUNT
          </Text>
          <Text
            style={[
              styles.accountName,
              { color: palette.text, fontSize: size(13) },
            ]}
            numberOfLines={1}
          >
            {activeWallet?.name ?? 'No wallet'}
          </Text>
        </View>
        {wallets.length > 1 ? (
          <AppIcon name="chevron-down" size={14} color={palette.muted} />
        ) : null}
      </Pressable>

      <Pressable
        accessibilityRole="button"
        disabled={isSaving || !canSave}
        onPress={onSave}
        style={({ pressed }) => [
          styles.saveBtn,
          { backgroundColor: saveBg },
          pressed && canSave && styles.pressed,
        ]}
      >
        <Text
          style={[styles.saveText, { color: saveFg, fontSize: size(14) }]}
          numberOfLines={1}
        >
          {isSaving
            ? 'Saving…'
            : isIncome
              ? 'Save Income'
              : 'Save Expense'}
        </Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 16,
    paddingTop: 10,
    paddingBottom: 14,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  accountPill: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    minHeight: 50,
    paddingHorizontal: 10,
    borderRadius: 14,
    borderWidth: 1,
  },
  avatar: {
    width: 30,
    height: 30,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: { fontWeight: '800' },
  accountMeta: { flex: 1 },
  accountEyebrow: { fontWeight: '700', letterSpacing: 0.5 },
  accountName: { fontWeight: '700' },
  saveBtn: {
    flex: 1,
    minHeight: 50,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 14,
  },
  saveText: { fontWeight: '800' },
  pressed: { opacity: 0.78 },
});
