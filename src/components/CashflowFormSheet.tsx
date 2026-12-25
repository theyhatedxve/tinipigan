import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';

import { usePreferences } from '../context/PreferencesContext';
import { EXPENSE_CATEGORIES, INCOME_CATEGORIES } from '../logic/finance/cashflowRepository';
import type { useCashflow } from '../logic/finance/useCashflow';
import type { getCashflowStyles } from '../styles/cashflow.styles';
import { AmountNumpad } from './AmountNumpad';
import { AppDialog } from './AppDialog';
import { AppIcon } from './AppIcon';
import { CashflowCategoryGrid } from './CashflowCategoryGrid';
import { CashflowEnvelopeFields } from './CashflowEnvelopeFields';
import { CashflowFooterBar } from './CashflowFooterBar';
import { CURRENCY_OPTIONS, CashflowPickerMenu, currencySymbol } from './CashflowPickerMenu';
import {
  SimpleClockPickerModal,
  SimpleDatePickerModal,
  formatDisplayDate,
  formatDisplayTime,
} from './DateTimePickerModals';

export type CashflowFormSheetProps = {
  isIncome: boolean;
  vm: ReturnType<typeof useCashflow>;
  styles: ReturnType<typeof getCashflowStyles>;
  mutedColor: string;
};

export function CashflowFormSheet({ isIncome, vm, styles, mutedColor }: CashflowFormSheetProps) {
  const { palette, isDark } = usePreferences();
  const [showPad, setShowPad] = useState(true);
  const [currencyMenuOpen, setCurrencyMenuOpen] = useState(false);
  const [datePickerOpen, setDatePickerOpen] = useState(false);
  const [clockPickerOpen, setClockPickerOpen] = useState(false);
  const [logHour, setLogHour] = useState(() => new Date().getHours());
  const [logMinute, setLogMinute] = useState(() => new Date().getMinutes());
  const categories = isIncome ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;
  const accent = isIncome ? '#16A34A' : '#E11D48';
  const softBg = isDark ? '#1A1328' : '#F4F0FA';
  const hasAmount = vm.formAmount.trim().length > 0 && vm.formAmount !== '0';
  const currencyLocked = isIncome && vm.editingId !== null;

  return (
    <>
      <AppDialog
        visible={vm.formOpen}
        onClose={() => vm.setFormOpen(false)}
        variant="sheet"
        title={isIncome ? (vm.editingId ? 'Edit income' : 'New income') : (vm.editingId ? 'Edit expense' : 'New expense')}
        maxHeightPct="95%"
        headerRight={
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Toggle calculator keypad"
            hitSlop={8}
            onPress={() => setShowPad((prev) => !prev)}
            style={[local.circleBtn, { backgroundColor: showPad ? `${accent}20` : softBg }]}
          >
            <AppIcon name="layout-grid" size={17} color={showPad ? accent : palette.muted} />
          </Pressable>
        }
      >
        <ScrollView
          contentContainerStyle={local.body}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
          scrollEventThrottle={16}
          onScrollBeginDrag={() => { if (showPad) setShowPad(false); }}
        >
          <Pressable accessibilityRole="button" onPress={() => setShowPad(true)} style={local.amountRow}>
            <Pressable accessibilityRole="button" accessibilityLabel="Select currency" disabled={currencyLocked}
              hitSlop={8} onPress={() => setCurrencyMenuOpen(true)} style={[local.currencyBtn, { backgroundColor: softBg }]}>
              <Text style={[local.currencyText, { color: palette.text }]}>{currencySymbol(vm.formCurrency)}</Text>
              {!currencyLocked ? <AppIcon name="chevron-down" size={12} color={palette.muted} /> : null}
            </Pressable>
            <Text style={[local.amountValue, { color: hasAmount ? accent : palette.muted }, !hasAmount && { opacity: 0.45 }]} numberOfLines={1}>
              {vm.formAmount || '0'}
            </Text>
            <View style={local.currencySpacer} />
          </Pressable>

          <View style={[local.noteBar, { backgroundColor: softBg }]}>
            <AppIcon name="notes" size={17} color={palette.muted} />
            <TextInput
              value={vm.formSource}
              onChangeText={vm.setFormSource}
              placeholder={isIncome ? 'Add a source or note...' : 'Add a merchant or note...'}
              placeholderTextColor={mutedColor}
              style={[local.noteInput, { color: palette.text }]}
            />
          </View>

          <CashflowCategoryGrid categories={categories} selected={vm.formCategory} isIncome={isIncome} onSelect={vm.setFormCategory} />

          <View style={[local.metaCard, { backgroundColor: softBg }]}>
            <Text style={[local.metaLabel, { color: palette.muted }]}>Logged at</Text>
            <View style={local.twoColPickers}>
              <Pressable accessibilityRole="button" accessibilityLabel="Pick date" onPress={() => setDatePickerOpen(true)}
                style={[local.pickerBtn, { backgroundColor: palette.surface }]}>
                <AppIcon name="calendar" size={15} color={palette.primary} />
                <Text style={[local.pickerText, { color: palette.text }]} numberOfLines={1}>{formatDisplayDate(vm.formDate)}</Text>
              </Pressable>
              <Pressable accessibilityRole="button" accessibilityLabel="Pick time" onPress={() => setClockPickerOpen(true)}
                style={[local.pickerBtn, { backgroundColor: palette.surface }]}>
                <AppIcon name="clock" size={15} color={palette.primary} />
                <Text style={[local.pickerText, { color: palette.text }]} numberOfLines={1}>{formatDisplayTime(logHour, logMinute)}</Text>
              </Pressable>
            </View>
          </View>

          <CashflowEnvelopeFields isIncome={isIncome} vm={vm} styles={styles} mutedColor={mutedColor} />

          {vm.formError ? (
            <View style={styles.errorBanner}>
              <Text style={styles.errorText}>{vm.formError}</Text>
            </View>
          ) : null}
        </ScrollView>

        {showPad ? (
          <View style={local.padWrap}>
            <AmountNumpad value={vm.formAmount} accent={isIncome ? 'income' : 'expense'} onChange={vm.setFormAmount} />
          </View>
        ) : null}

        <CashflowFooterBar
          isIncome={isIncome}
          isSaving={vm.isSaving}
          canSave={hasAmount}
          wallets={vm.wallets}
          selectedWalletId={vm.selectedWalletId}
          onSelectWallet={vm.setSelectedWalletId}
          onSave={() => void vm.saveForm()}
        />
      </AppDialog>

      <CashflowPickerMenu visible={currencyMenuOpen} title="Select Currency" options={CURRENCY_OPTIONS}
        selectedId={vm.formCurrency} accentColor={accent} onSelect={vm.changeFormCurrency} onClose={() => setCurrencyMenuOpen(false)} />
      <SimpleDatePickerModal visible={datePickerOpen} value={vm.formDate} onSelect={vm.setFormDate} onClose={() => setDatePickerOpen(false)} />
      <SimpleClockPickerModal visible={clockPickerOpen} hour24={logHour} minute={logMinute}
        onSelect={(h, m) => { setLogHour(h); setLogMinute(m); }} onClose={() => setClockPickerOpen(false)} />
    </>
  );
}

const local = StyleSheet.create({
  circleBtn: { width: 34, height: 34, borderRadius: 17, alignItems: 'center', justifyContent: 'center' },
  body: { paddingHorizontal: 18, paddingTop: 2, paddingBottom: 14, gap: 14 },
  amountRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 6 },
  currencyBtn: { flexDirection: 'row', alignItems: 'center', gap: 3, paddingHorizontal: 10, paddingVertical: 6, borderRadius: 999 },
  currencyText: { fontSize: 15, fontWeight: '700' },
  amountValue: { flex: 1, textAlign: 'center', fontSize: 44, fontWeight: '800', letterSpacing: -1.4, fontVariant: ['tabular-nums'] },
  currencySpacer: { width: 46 },
  noteBar: { flexDirection: 'row', alignItems: 'center', gap: 10, borderRadius: 14, paddingHorizontal: 14, minHeight: 46 },
  noteInput: { flex: 1, fontSize: 14, paddingVertical: 10 },
  metaCard: { borderRadius: 16, paddingHorizontal: 14, paddingVertical: 12, gap: 8 },
  metaLabel: { fontSize: 12, fontWeight: '700' },
  twoColPickers: { flexDirection: 'row', gap: 8 },
  pickerBtn: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 7, paddingHorizontal: 12, minHeight: 42, borderRadius: 12 },
  pickerText: { fontSize: 13, fontWeight: '600', fontVariant: ['tabular-nums'], flexShrink: 1 },
  padWrap: { paddingHorizontal: 12, paddingTop: 6, paddingBottom: 4 },
});
