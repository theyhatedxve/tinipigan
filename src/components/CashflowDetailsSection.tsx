import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import { usePreferences } from '../context/PreferencesContext';
import {
  EXPENSE_CATEGORIES,
  INCOME_CATEGORIES,
} from '../logic/finance/cashflowRepository';
import type { useCashflow } from '../logic/finance/useCashflow';
import type { getCashflowStyles } from '../styles/cashflow.styles';
import { scaleFontSize } from '../styles/theme';

export type CashflowDetailsSectionProps = {
  isIncome: boolean;
  vm: ReturnType<typeof useCashflow>;
  styles: ReturnType<typeof getCashflowStyles>;
  mutedColor: string;
};

export function CashflowDetailsSection({
  isIncome,
  vm,
  styles,
  mutedColor,
}: CashflowDetailsSectionProps) {
  const { palette, isDark, preferences } = usePreferences();
  const categories = isIncome ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;
  const groupBg = isDark ? '#1A1328' : '#F4F0FA';
  const size = (v: number) => scaleFontSize(v, preferences.largeText);

  function setQuickDate(offsetDays: number) {
    const d = new Date();
    d.setDate(d.getDate() + offsetDays);
    vm.setFormDate(
      `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
    );
  }

  return (
    <View style={[local.group, { backgroundColor: groupBg }]}>
      {/* Source / Merchant */}
      <View style={local.inlineRow}>
        <Text style={[local.rowLabel, { color: palette.muted, fontSize: size(13) }]}>
          {isIncome ? 'Source' : 'Merchant'}
        </Text>
        <TextInput
          value={vm.formSource}
          onChangeText={vm.setFormSource}
          placeholder={isIncome ? 'Salary, client project' : 'Groceries, bill'}
          placeholderTextColor={mutedColor}
          style={[local.rowInput, { color: palette.text, fontSize: size(14) }]}
        />
      </View>

      {/* Date */}
      <View style={[local.divider, { borderTopColor: palette.border }]} />
      <View style={local.inlineRow}>
        <Text style={[local.rowLabel, { color: palette.muted, fontSize: size(13) }]}>
          Date
        </Text>
        <TextInput
          value={vm.formDate}
          onChangeText={vm.setFormDate}
          placeholder="YYYY-MM-DD"
          placeholderTextColor={mutedColor}
          style={[
            local.rowInput,
            { color: palette.text, fontSize: size(14), fontVariant: ['tabular-nums'] },
          ]}
        />
        <View style={local.datePills}>
          <Pressable
            onPress={() => setQuickDate(0)}
            style={[local.miniPill, { backgroundColor: palette.surface }]}
          >
            <Text style={[local.miniPillText, { color: palette.primary, fontSize: size(11) }]}>
              Today
            </Text>
          </Pressable>
          <Pressable
            onPress={() => setQuickDate(-1)}
            style={[local.miniPill, { backgroundColor: palette.surface }]}
          >
            <Text style={[local.miniPillText, { color: palette.primary, fontSize: size(11) }]}>
              Yday
            </Text>
          </Pressable>
        </View>
      </View>

      {/* Wallet */}
      {vm.wallets.length > 0 ? (
        <>
          <View style={[local.divider, { borderTopColor: palette.border }]} />
          <View style={local.stackedRow}>
            <Text style={[local.stackLabel, { color: palette.muted, fontSize: size(12) }]}>
              {isIncome ? 'Receive in' : 'Pay from'}
            </Text>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={local.chipsScroll}
            >
              {vm.wallets.map((wallet) => {
                const active = vm.selectedWalletId === wallet.id;
                return (
                  <Pressable
                    key={wallet.id}
                    onPress={() => vm.setSelectedWalletId(wallet.id)}
                    style={[
                      styles.catChip,
                      !active && { backgroundColor: palette.surface },
                      active && styles.catChipActive,
                    ]}
                  >
                    <Text
                      style={[
                        styles.catChipText,
                        active && styles.catChipTextActive,
                      ]}
                    >
                      {wallet.name}
                    </Text>
                  </Pressable>
                );
              })}
            </ScrollView>
          </View>
        </>
      ) : null}

      {/* Category */}
      <View style={[local.divider, { borderTopColor: palette.border }]} />
      <View style={local.stackedRow}>
        <Text style={[local.stackLabel, { color: palette.muted, fontSize: size(12) }]}>
          Category
        </Text>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={local.chipsScroll}
        >
          {categories.map((cat) => {
            const active = vm.formCategory === cat;
            return (
              <Pressable
                key={cat}
                onPress={() => vm.setFormCategory(cat)}
                style={[
                  styles.catChip,
                  !active && { backgroundColor: palette.surface },
                  active && styles.catChipActive,
                ]}
              >
                <Text
                  style={[
                    styles.catChipText,
                    active && styles.catChipTextActive,
                  ]}
                >
                  {cat}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>
      </View>

      {/* Notes */}
      <View style={[local.divider, { borderTopColor: palette.border }]} />
      <View style={local.inlineRow}>
        <Text style={[local.rowLabel, { color: palette.muted, fontSize: size(13) }]}>
          Note
        </Text>
        <TextInput
          value={vm.formNotes}
          onChangeText={vm.setFormNotes}
          placeholder="Optional reference"
          placeholderTextColor={mutedColor}
          style={[local.rowInput, { color: palette.text, fontSize: size(14) }]}
        />
      </View>
    </View>
  );
}

const local = StyleSheet.create({
  group: {
    borderRadius: 18,
    overflow: 'hidden',
  },
  divider: {
    borderTopWidth: StyleSheet.hairlineWidth,
    marginLeft: 14,
  },
  inlineRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    minHeight: 50,
    gap: 10,
  },
  rowLabel: {
    width: 68,
    fontWeight: '600',
  },
  rowInput: {
    flex: 1,
    fontWeight: '500',
    paddingVertical: 10,
  },
  datePills: {
    flexDirection: 'row',
    gap: 5,
  },
  miniPill: {
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderRadius: 999,
  },
  miniPillText: {
    fontWeight: '700',
  },
  stackedRow: {
    paddingHorizontal: 14,
    paddingVertical: 11,
    gap: 8,
  },
  stackLabel: {
    fontWeight: '600',
  },
  chipsScroll: {
    gap: 6,
  },
});
