import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';

import { usePreferences } from '../context/PreferencesContext';
import type { AccountType } from '../logic/finance/financeTypes';
import { scaleFontSize } from '../styles/theme';
import { AppDialog } from './AppDialog';
import { AppIcon } from './AppIcon';
import { CURRENCY_OPTIONS, CashflowPickerMenu, currencySymbol } from './CashflowPickerMenu';
import { POPULAR_WALLETS, WalletBrandIcon } from './walletBrandIcons';

const TYPE_OPTIONS: { id: AccountType; label: string }[] = [
  { id: 'ewallet', label: 'E-Wallet' },
  { id: 'bank', label: 'Bank' },
  { id: 'cash', label: 'Cash' },
  { id: 'other', label: 'Other' },
];

export type NewWalletSheetProps = {
  visible: boolean;
  name: string;
  type: AccountType;
  currency: string;
  opening: string;
  error: string | null;
  saving: boolean;
  onChangeName: (v: string) => void;
  onChangeType: (v: AccountType) => void;
  onChangeCurrency: (v: string) => void;
  onChangeOpening: (v: string) => void;
  onClose: () => void;
  onSave: () => void;
};

export function NewWalletSheet({
  visible, name, type, currency, opening, error, saving,
  onChangeName, onChangeType, onChangeCurrency, onChangeOpening, onClose, onSave,
}: NewWalletSheetProps) {
  const { palette, isDark, preferences } = usePreferences();
  const [currencyMenuOpen, setCurrencyMenuOpen] = useState(false);

  const softBg = isDark ? '#1A1328' : '#F4F0FA';
  const size = (v: number) => scaleFontSize(v, preferences.largeText);
  const code = (currency || 'PHP').trim().toUpperCase();
  const canSave = !saving && name.trim().length > 0;

  return (
    <>
      <AppDialog
        visible={visible}
        onClose={onClose}
        variant="sheet"
        title="New wallet"
        subtitle={`Opening balance in ${code}`}
        maxHeightPct="92%"
        footer={
          <>
            <Pressable onPress={onClose} style={({ pressed }) => [styles.secondaryBtn, { backgroundColor: softBg }, pressed && styles.pressed]}>
              <Text style={[styles.secondaryText, { color: palette.text, fontSize: size(14) }]}>Cancel</Text>
            </Pressable>
            <Pressable disabled={!canSave} onPress={onSave}
              style={({ pressed }) => [styles.primaryBtn, { backgroundColor: canSave ? palette.primary : softBg }, pressed && styles.pressed]}>
              <Text style={[styles.primaryText, { color: canSave ? '#FFFFFF' : palette.muted, fontSize: size(14) }]}>
                {saving ? 'Saving…' : 'Save wallet'}
              </Text>
            </Pressable>
          </>
        }
      >
        <ScrollView contentContainerStyle={styles.body} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
          <View style={styles.amountHero}>
            <Pressable accessibilityRole="button" accessibilityLabel="Select currency" hitSlop={8}
              onPress={() => setCurrencyMenuOpen(true)} style={[styles.currencyBtn, { backgroundColor: softBg }]}>
              <Text style={[styles.currencyText, { color: palette.text, fontSize: size(15) }]}>{currencySymbol(code)}</Text>
              <AppIcon name="chevron-down" size={12} color={palette.muted} />
            </Pressable>
            <TextInput
              value={opening}
              onChangeText={onChangeOpening}
              placeholder="0.00"
              placeholderTextColor={isDark ? '#4B3E66' : '#C9BFE0'}
              keyboardType="decimal-pad"
              style={[styles.amountInput, { color: palette.text, fontSize: size(38) }]}
            />
            <View style={styles.amountSpacer} />
          </View>

          <View style={styles.section}>
            <Text style={[styles.label, { color: palette.muted, fontSize: size(12) }]}>Popular wallets</Text>
            <View style={styles.grid}>
              {POPULAR_WALLETS.map((preset) => {
                const selected = name.trim().toLowerCase() === preset.name.toLowerCase();
                return (
                  <Pressable key={preset.name} accessibilityRole="button" accessibilityState={{ selected }}
                    onPress={() => { onChangeName(preset.name); onChangeType(preset.type); }}
                    style={({ pressed }) => [
                      styles.presetTile,
                      { backgroundColor: selected ? palette.primaryLight : softBg, borderColor: selected ? palette.primary : 'transparent' },
                      pressed && styles.pressed,
                    ]}>
                    <WalletBrandIcon name={preset.name} type={preset.type} size={24} />
                    <Text style={[styles.presetLabel, { color: selected ? palette.primary : palette.text, fontSize: size(12) }, selected && styles.presetLabelActive]} numberOfLines={1}>
                      {preset.name}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </View>

          <View style={styles.section}>
            <Text style={[styles.label, { color: palette.muted, fontSize: size(12) }]}>Wallet name</Text>
            <View style={[styles.nameBar, { backgroundColor: softBg }]}>
              <WalletBrandIcon name={name || 'Wallet'} type={type} size={26} />
              <TextInput
                value={name}
                onChangeText={onChangeName}
                placeholder="e.g. GCash, Maya, BDO"
                placeholderTextColor={palette.muted}
                style={[styles.nameInput, { color: palette.text, fontSize: size(14) }]}
                maxLength={120}
              />
            </View>
          </View>

          <View style={styles.section}>
            <Text style={[styles.label, { color: palette.muted, fontSize: size(12) }]}>Type</Text>
            <View style={[styles.typeBar, { backgroundColor: softBg }]}>
              {TYPE_OPTIONS.map((opt) => {
                const active = type === opt.id;
                return (
                  <Pressable key={opt.id} accessibilityRole="button" disabled={saving}
                    onPress={() => onChangeType(opt.id)}
                    style={[styles.typePill, active && { backgroundColor: palette.primary }]}>
                    <Text style={[styles.typeText, { color: active ? palette.primaryText : palette.muted, fontSize: size(12) }]}>
                      {opt.label}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </View>

          {error ? (
            <View style={[styles.errorBox, { backgroundColor: isDark ? '#351420' : '#FEECEC' }]}>
              <Text style={{ color: isDark ? '#FB7185' : '#BE123C', fontWeight: '600', fontSize: size(12) }}>{error}</Text>
            </View>
          ) : null}
        </ScrollView>
      </AppDialog>

      <CashflowPickerMenu visible={currencyMenuOpen} title="Select Currency" options={CURRENCY_OPTIONS}
        selectedId={code} accentColor={palette.primary} onSelect={onChangeCurrency}
        onClose={() => setCurrencyMenuOpen(false)} />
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
  section: { gap: 8 },
  label: { fontWeight: '700' },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  presetTile: { flexDirection: 'row', alignItems: 'center', gap: 7, paddingHorizontal: 10, paddingVertical: 8, borderRadius: 12, borderWidth: 1.2 },
  presetLabel: { fontWeight: '600' },
  presetLabelActive: { fontWeight: '800' },
  nameBar: { flexDirection: 'row', alignItems: 'center', gap: 10, borderRadius: 14, paddingHorizontal: 12, minHeight: 50 },
  nameInput: { flex: 1, fontWeight: '600', paddingVertical: 10 },
  typeBar: { flexDirection: 'row', borderRadius: 12, padding: 4, gap: 4 },
  typePill: { flex: 1, minHeight: 36, borderRadius: 9, alignItems: 'center', justifyContent: 'center' },
  typeText: { fontWeight: '700' },
  errorBox: { borderRadius: 12, paddingHorizontal: 12, paddingVertical: 10 },
  secondaryBtn: { flex: 1, minHeight: 48, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  secondaryText: { fontWeight: '700' },
  primaryBtn: { flex: 1.4, minHeight: 48, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  primaryText: { fontWeight: '800' },
  pressed: { opacity: 0.75 },
});
