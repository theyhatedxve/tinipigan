import { useState } from 'react';
import { router } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { DEFAULT_CURRENCY_CODE } from '../../logic/finance/moneyMath';
import { AppDialog } from '../AppDialog';
import { AppIcon, type AppIconName } from '../AppIcon';
import { FinanceQuickCashflowSheet } from '../FinanceQuickCashflowSheets';
import { ReceiptScanSheet } from '../ReceiptScanSheet';
import { TransferFundsSheet } from '../TransferFundsSheet';
import { type Finance, type Styles } from './FinanceControls';

export function BudgetQuickActions({
  styles, finance, isDark, onSaved,
}: {
  styles: Styles;
  finance: Finance;
  isDark: boolean;
  onSaved: () => void;
}) {
  const insets = useSafeAreaInsets();
  const [fabMenuOpen, setFabMenuOpen] = useState(false);
  const [quickCashflowKind, setQuickCashflowKind] = useState<'income' | 'expense' | null>(null);
  const [receiptOpen, setReceiptOpen] = useState(false);
  const [transferOpen, setTransferOpen] = useState(false);
  const primaryCurrency = finance.summary?.currencies[0]?.currencyCode ?? DEFAULT_CURRENCY_CODE;
  const activeWallets = finance.wallets.filter((w) => !w.isArchived);

  const actions: {
    key: string; title: string; sub: string; icon: AppIconName; bg: string; color: string; onPress: () => void;
  }[] = [
    {
      key: 'income', title: 'Add income', sub: 'Quick log earnings', icon: 'trending-up',
      bg: isDark ? '#122B1E' : '#ECFDF3', color: isDark ? '#4ADE80' : '#15803D',
      onPress: () => { setFabMenuOpen(false); setQuickCashflowKind('income'); },
    },
    {
      key: 'expense', title: 'Add expense', sub: 'Log to Extra Money', icon: 'trending-down',
      bg: isDark ? '#351420' : '#FFF1F2', color: isDark ? '#FB7185' : '#BE123C',
      onPress: () => { setFabMenuOpen(false); setQuickCashflowKind('expense'); },
    },
    {
      key: 'receipt', title: 'Scan receipt', sub: 'Capture & log expense', icon: 'notes',
      bg: isDark ? '#2B1B46' : '#F3E8FF', color: isDark ? '#C084FC' : '#7525D8',
      onPress: () => { setFabMenuOpen(false); setReceiptOpen(true); },
    },
    {
      key: 'transfer', title: 'Transfer funds', sub: 'Move between wallets', icon: 'refresh-cw',
      bg: isDark ? '#172554' : '#EFF6FF', color: isDark ? '#60A5FA' : '#2563EB',
      onPress: () => { setFabMenuOpen(false); setTransferOpen(true); },
    },
    {
      key: 'calculator', title: 'Calculator', sub: 'Affordability & budget split', icon: 'wand',
      bg: isDark ? '#2B1B46' : '#F3E8FF', color: isDark ? '#C084FC' : '#7525D8',
      onPress: () => { setFabMenuOpen(false); router.push('/finance/calculator'); },
    },
  ];

  return (
    <>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Quick budget actions"
        onPress={() => setFabMenuOpen((prev) => !prev)}
        style={({ pressed }) => [
          styles.fab,
          { bottom: Math.max(insets.bottom, 16) + 8 },
          pressed && styles.pressed,
        ]}
      >
        <AppIcon name={fabMenuOpen ? 'x' : 'plus'} size={24} color="#FFFFFF" />
      </Pressable>

      <AppDialog visible={fabMenuOpen} onClose={() => setFabMenuOpen(false)} variant="sheet" title="Quick actions">
        <View style={local.list}>
          {actions.map((item) => (
            <Pressable key={item.key} accessibilityRole="button" onPress={item.onPress}
              style={({ pressed }) => [styles.fabMenuItem, pressed && styles.pressed]}>
              <View style={[styles.fabMenuIcon, { backgroundColor: item.bg }]}>
                <AppIcon name={item.icon} size={18} color={item.color} />
              </View>
              <View style={local.copy}>
                <Text style={styles.fabMenuTitle}>{item.title}</Text>
                <Text style={styles.fabMenuSub}>{item.sub}</Text>
              </View>
            </Pressable>
          ))}
        </View>
      </AppDialog>

      <FinanceQuickCashflowSheet kind={quickCashflowKind} onClose={() => setQuickCashflowKind(null)} onSaved={onSaved} />
      <ReceiptScanSheet visible={receiptOpen} currencyCode={primaryCurrency} wallets={activeWallets}
        onClose={() => setReceiptOpen(false)} onSaved={onSaved} />
      <TransferFundsSheet visible={transferOpen} wallets={activeWallets} defaultCurrency={primaryCurrency}
        onClose={() => setTransferOpen(false)} onSaved={onSaved} />
    </>
  );
}

const local = StyleSheet.create({
  list: { paddingHorizontal: 14, paddingBottom: 12, gap: 4 },
  copy: { flex: 1 },
});
