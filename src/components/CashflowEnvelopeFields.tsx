import { Pressable, Text, TextInput, View } from 'react-native';

import { EXTRA_MONEY_ENVELOPE_NAME } from '../logic/finance/cashflowRepository';
import { formatMinorToMoney } from '../logic/finance/moneyMath';
import type { useCashflow } from '../logic/finance/useCashflow';
import type { getCashflowStyles } from '../styles/cashflow.styles';

export type CashflowEnvelopeFieldsProps = {
  isIncome: boolean;
  vm: ReturnType<typeof useCashflow>;
  styles: ReturnType<typeof getCashflowStyles>;
  mutedColor: string;
};

export function CashflowEnvelopeFields({
  isIncome,
  vm,
  styles,
  mutedColor,
}: CashflowEnvelopeFieldsProps) {
  if (isIncome) {
    return (
      <View style={styles.fieldGroup}>
        <Text style={styles.fieldLabel}>Split into envelopes</Text>
        <View style={styles.envelopeSplitBox}>
          {vm.incomeEnvelopes.length === 0 ? (
            <Text style={styles.recordNotes}>
              Unallocated income goes to {EXTRA_MONEY_ENVELOPE_NAME}.
            </Text>
          ) : (
            vm.incomeEnvelopes.map((env) => (
              <View key={env.id} style={styles.envelopeSplitRow}>
                <View
                  style={[
                    styles.envelopeDot,
                    { backgroundColor: env.colorToken },
                  ]}
                />
                <Text style={styles.envelopeSplitName} numberOfLines={1}>
                  {env.name}
                </Text>
                <TextInput
                  editable={!env.readOnly}
                  value={vm.envelopeSplits[env.id] ?? ''}
                  onChangeText={(val) => vm.setEnvelopeSplit(env.id, val)}
                  placeholder="0.00"
                  placeholderTextColor={mutedColor}
                  keyboardType="decimal-pad"
                  style={styles.envelopeSplitInput}
                />
              </View>
            ))
          )}
          <View style={styles.extraMoneyPill}>
            <Text style={styles.extraMoneyLabel}>
              Remaining → {EXTRA_MONEY_ENVELOPE_NAME}
            </Text>
            <Text style={styles.extraMoneyValue}>
              {formatMinorToMoney(vm.extraMoneyPreviewMinor, vm.formCurrency)}
            </Text>
          </View>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.fieldGroup}>
      <Text style={styles.fieldLabel}>Deduct from envelope</Text>
      <View style={styles.quickChipRow}>
        <Pressable
          onPress={() => vm.setSelectedExpenseEnvelopeId(null)}
          style={[
            styles.catChip,
            vm.selectedExpenseEnvelopeId === null && styles.catChipActive,
          ]}
        >
          <Text
            style={[
              styles.catChipText,
              vm.selectedExpenseEnvelopeId === null && styles.catChipTextActive,
            ]}
          >
            {EXTRA_MONEY_ENVELOPE_NAME} (Auto)
          </Text>
        </Pressable>
        {vm.nonExtraEnvelopes.map((env) => {
          const active = vm.selectedExpenseEnvelopeId === env.id;
          return (
            <Pressable
              key={env.id}
              onPress={() => vm.setSelectedExpenseEnvelopeId(env.id)}
              style={[styles.catChip, active && styles.catChipActive]}
            >
              <Text
                style={[
                  styles.catChipText,
                  active && styles.catChipTextActive,
                ]}
              >
                {env.name}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}
