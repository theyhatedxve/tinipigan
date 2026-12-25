import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { PiggyBank } from 'lucide-react-native';

import { usePreferences } from '../context/PreferencesContext';
import type { useGoals } from '../logic/finance/useGoalsAndReports';
import { scaleFontSize } from '../styles/theme';
import { AppDialog } from './AppDialog';
import { AppIcon } from './AppIcon';
import { CURRENCY_OPTIONS, CashflowPickerMenu, currencySymbol } from './CashflowPickerMenu';
import { SimpleDatePickerModal, formatDisplayDate } from './DateTimePickerModals';
import { EnvelopeIcon } from './financeIcons';

type GoalsVM = ReturnType<typeof useGoals>;

export type NewGoalSheetProps = {
  visible: boolean;
  vm: GoalsVM;
  onClose: () => void;
  onCreate: () => void;
};

export function NewGoalSheet({ visible, vm, onClose, onCreate }: NewGoalSheetProps) {
  const { palette, isDark, preferences } = usePreferences();
  const [currencyMenuOpen, setCurrencyMenuOpen] = useState(false);
  const [datePickerOpen, setDatePickerOpen] = useState(false);
  const fieldBg = isDark ? '#1A1328' : '#F4F0FA';
  const normalizedCurrency = (vm.currencyCode || 'PHP').trim().toUpperCase();
  const matchingEnvelopes = vm.envelopes.filter((item) => item.currencyCode === normalizedCurrency);
  const size = (v: number) => scaleFontSize(v, preferences.largeText);
  const hasTarget = vm.targetAmount.trim().length > 0 && vm.targetAmount !== '0';
  const canCreate = !vm.busy && vm.name.trim().length > 0;

  return (
    <>
      <AppDialog
        visible={visible}
        onClose={onClose}
        variant="sheet"
        title="New savings goal"
        subtitle={`Target in ${normalizedCurrency}`}
        maxHeightPct="90%"
        footer={
          <>
            <Pressable accessibilityRole="button" onPress={onClose}
              style={({ pressed }) => [styles.secondaryBtn, { backgroundColor: fieldBg }, pressed && styles.pressed]}>
              <Text style={[styles.secondaryText, { color: palette.text, fontSize: size(14) }]}>Cancel</Text>
            </Pressable>
            <Pressable accessibilityRole="button" disabled={!canCreate} onPress={onCreate}
              style={({ pressed }) => [styles.primaryBtn, { backgroundColor: canCreate ? palette.primary : fieldBg }, pressed && styles.pressed]}>
              <Text style={[styles.primaryText, { color: canCreate ? '#FFFFFF' : palette.muted, fontSize: size(14) }]}>
                Create goal
              </Text>
            </Pressable>
          </>
        }
      >
        <ScrollView contentContainerStyle={styles.body} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
          <View style={styles.amountHero}>
            <Pressable accessibilityRole="button" accessibilityLabel="Select currency" hitSlop={8}
              onPress={() => setCurrencyMenuOpen(true)} style={[styles.currencyBtn, { backgroundColor: fieldBg }]}>
              <Text style={[styles.currencyText, { color: palette.text, fontSize: size(15) }]}>
                {currencySymbol(normalizedCurrency)}
              </Text>
              <AppIcon name="chevron-down" size={12} color={palette.muted} />
            </Pressable>
            <TextInput
              value={vm.targetAmount}
              onChangeText={vm.setTargetAmount}
              placeholder="0.00"
              placeholderTextColor={isDark ? '#4B3E66' : '#C9BFE0'}
              keyboardType="decimal-pad"
              style={[styles.amountInput, { color: hasTarget ? palette.primary : palette.text, fontSize: size(38) }]}
            />
            <View style={styles.amountSpacer} />
          </View>

          <View style={[styles.nameBar, { backgroundColor: fieldBg }]}>
            <PiggyBank size={18} color={palette.primary} strokeWidth={2.1} />
            <TextInput
              value={vm.name}
              onChangeText={vm.setName}
              placeholder="Goal name (e.g. Emergency Fund)"
              placeholderTextColor={palette.muted}
              style={[styles.nameInput, { color: palette.text, fontSize: size(14) }]}
              maxLength={120}
            />
          </View>

          <View style={[styles.metaCard, { backgroundColor: fieldBg }]}>
            <View style={styles.metaHeader}>
              <Text style={[styles.label, { color: palette.muted, fontSize: size(12) }]}>Target date</Text>
              {vm.targetDate ? (
                <Pressable hitSlop={8} onPress={() => vm.setTargetDate('')}>
                  <Text style={[styles.clearText, { color: palette.primary, fontSize: size(12) }]}>Clear</Text>
                </Pressable>
              ) : (
                <Text style={[styles.optionalText, { color: palette.muted, fontSize: size(11) }]}>Optional</Text>
              )}
            </View>
            <Pressable accessibilityRole="button" accessibilityLabel="Pick target date"
              onPress={() => setDatePickerOpen(true)} style={[styles.pickerBtn, { backgroundColor: palette.surface }]}>
              <AppIcon name="calendar" size={16} color={palette.primary} />
              <Text style={[styles.pickerText, { color: vm.targetDate ? palette.text : palette.muted, fontSize: size(14) }]} numberOfLines={1}>
                {vm.targetDate ? formatDisplayDate(vm.targetDate) : 'Choose a deadline date'}
              </Text>
            </Pressable>
          </View>

          {matchingEnvelopes.length > 0 ? (
            <View style={styles.envSection}>
              <Text style={[styles.label, { color: palette.muted, fontSize: size(12) }]}>Linked envelope (optional)</Text>
              <View style={styles.chips}>
                {[{ id: '', name: 'None' }, ...matchingEnvelopes].map((env) => {
                  const active = vm.linkedEnvelopeId === env.id;
                  return (
                    <Pressable key={env.id || 'none'} accessibilityRole="button"
                      onPress={() => vm.setLinkedEnvelopeId(env.id)}
                      style={[
                        styles.envTile,
                        { backgroundColor: active ? palette.primaryLight : fieldBg, borderColor: active ? palette.primary : 'transparent' },
                      ]}>
                      {env.id ? <EnvelopeIcon name={env.name} size={13} color={active ? palette.primary : palette.muted} /> : null}
                      <Text style={[styles.envText, { color: active ? palette.primary : palette.text, fontSize: size(12) }, active && styles.envTextActive]}>
                        {env.name}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            </View>
          ) : null}
        </ScrollView>
      </AppDialog>

      <CashflowPickerMenu visible={currencyMenuOpen} title="Select Currency" options={CURRENCY_OPTIONS}
        selectedId={normalizedCurrency} accentColor={palette.primary} onSelect={vm.setCurrencyCode}
        onClose={() => setCurrencyMenuOpen(false)} />
      <SimpleDatePickerModal visible={datePickerOpen} value={vm.targetDate || new Date().toISOString().slice(0, 10)}
        onSelect={vm.setTargetDate} onClose={() => setDatePickerOpen(false)} />
    </>
  );
}

const styles = StyleSheet.create({
  body: { paddingHorizontal: 18, paddingBottom: 16, gap: 14 },
  amountHero: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 4 },
  currencyBtn: { flexDirection: 'row', alignItems: 'center', gap: 3, paddingHorizontal: 10, paddingVertical: 6, borderRadius: 999 },
  currencyText: { fontWeight: '700' },
  amountInput: { flex: 1, textAlign: 'center', fontWeight: '800', letterSpacing: -1.2, fontVariant: ['tabular-nums'], paddingVertical: 0 },
  amountSpacer: { width: 46 },
  nameBar: { flexDirection: 'row', alignItems: 'center', gap: 10, borderRadius: 14, paddingHorizontal: 14, minHeight: 48 },
  nameInput: { flex: 1, fontWeight: '600', paddingVertical: 10 },
  metaCard: { borderRadius: 16, paddingHorizontal: 14, paddingVertical: 12, gap: 8 },
  metaHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  label: { fontWeight: '700' },
  clearText: { fontWeight: '700' },
  optionalText: { fontWeight: '600' },
  pickerBtn: { flexDirection: 'row', alignItems: 'center', gap: 9, paddingHorizontal: 12, minHeight: 44, borderRadius: 12 },
  pickerText: { fontWeight: '600', fontVariant: ['tabular-nums'] },
  envSection: { gap: 8 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  envTile: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 12, paddingVertical: 9, borderRadius: 12, borderWidth: 1.2 },
  envText: { fontWeight: '500' },
  envTextActive: { fontWeight: '700' },
  secondaryBtn: { flex: 1, minHeight: 48, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  secondaryText: { fontWeight: '700' },
  primaryBtn: { flex: 1.4, minHeight: 48, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  primaryText: { fontWeight: '800' },
  pressed: { opacity: 0.74 },
});
