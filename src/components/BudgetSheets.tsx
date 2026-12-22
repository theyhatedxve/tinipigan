import {
  Alert,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  Text,
  View,
} from 'react-native';

import { formatMinorToMoney } from '../logic/finance/moneyMath';
import type { useBudget } from '../logic/finance/useBudget';
import type { getBudgetStyles } from '../styles/budget.styles';
import { AppIcon } from './AppIcon';
import {
  BudgetAllocateForm,
  BudgetChoices,
  BudgetField,
} from './BudgetAllocateForm';

export type BudgetSheetMode = 'new' | 'allocate' | 'period' | null;

export type BudgetSheetsProps = {
  activeSheet: BudgetSheetMode;
  budget: ReturnType<typeof useBudget>;
  styles: ReturnType<typeof getBudgetStyles>;
  mutedColor: string;
  onClose: () => void;
};

export function BudgetSheets({
  activeSheet,
  budget,
  styles,
  mutedColor,
  onClose,
}: BudgetSheetsProps) {
  const snapshot = budget.snapshot;
  if (!snapshot) return null;

  const sheetTitle =
    activeSheet === 'new'
      ? 'New envelope'
      : activeSheet === 'allocate'
        ? 'Allocate & divide'
        : 'Month, currency & rollover';

  return (
    <Modal
      visible={activeSheet !== null}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.sheetOverlay}
      >
        <View style={styles.sheetCard}>
          <View style={styles.sheetHandle} />

          <View style={styles.sheetHeader}>
            <Text style={styles.sheetTitle}>{sheetTitle}</Text>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Close"
              hitSlop={6}
              onPress={onClose}
              style={styles.sheetCloseCircle}
            >
              <AppIcon name="x" color={mutedColor} size={17} />
            </Pressable>
          </View>

          <ScrollView keyboardShouldPersistTaps="handled">
            {activeSheet === 'new' ? (
              <View style={styles.accordionBody}>
                <BudgetField
                  styles={styles}
                  label="Envelope name"
                  value={budget.name}
                  onChangeText={budget.setName}
                  placeholder="e.g. Groceries, Transport"
                  placeholderTextColor={mutedColor}
                  maxLength={120}
                  editable={!budget.busy}
                />
                <BudgetChoices
                  styles={styles}
                  label="Expense category (optional)"
                  items={[{ id: '', name: 'None' }, ...budget.categories]}
                  value={budget.categoryId}
                  onChange={budget.setCategoryId}
                  disabled={budget.busy}
                />
                <Pressable
                  accessibilityRole="button"
                  disabled={budget.busy}
                  onPress={() => {
                    void budget.addEnvelope();
                    onClose();
                  }}
                  style={({ pressed }) => [
                    styles.primaryBtn,
                    pressed && styles.pressed,
                    budget.busy && styles.disabled,
                  ]}
                >
                  <Text style={styles.primaryBtnText}>Create envelope</Text>
                </Pressable>
              </View>
            ) : null}

            {activeSheet === 'allocate' ? (
              <BudgetAllocateForm budget={budget} styles={styles} />
            ) : null}

            {activeSheet === 'period' ? (
              <View style={styles.accordionBody}>
                <BudgetField
                  styles={styles}
                  label="Month (YYYY-MM)"
                  value={budget.filters.month}
                  onChangeText={(month) => budget.changeFilter({ month })}
                  maxLength={7}
                  autoCorrect={false}
                  editable={!budget.busy}
                />
                <BudgetField
                  styles={styles}
                  label="Currency code"
                  value={budget.filters.currencyCode}
                  onChangeText={(currencyCode) =>
                    budget.changeFilter({ currencyCode })
                  }
                  maxLength={3}
                  autoCapitalize="characters"
                  autoCorrect={false}
                  editable={!budget.busy}
                />
                <Pressable
                  accessibilityRole="button"
                  disabled={budget.busy}
                  onPress={() => {
                    void budget.reload();
                    onClose();
                  }}
                  style={({ pressed }) => [
                    styles.secondaryBtn,
                    pressed && styles.pressed,
                  ]}
                >
                  <Text style={styles.secondaryBtnText}>Load budget</Text>
                </Pressable>

                {!snapshot.period ? (
                  <Pressable
                    accessibilityRole="button"
                    disabled={budget.busy}
                    onPress={() => {
                      void budget.openPeriod();
                      onClose();
                    }}
                    style={styles.primaryBtn}
                  >
                    <Text style={styles.primaryBtnText}>
                      Create budget period
                    </Text>
                  </Pressable>
                ) : snapshot.period.status === 'closed' ? (
                  <Text style={styles.muted}>
                    This budget period is closed.
                  </Text>
                ) : (
                  <Pressable
                    accessibilityRole="button"
                    disabled={budget.busy || !budget.nextMonthLabel}
                    onPress={() => {
                      const nextMonth = budget.nextMonthLabel ?? 'next month';
                      const positive =
                        budget.rolloverPreview?.totalPositiveRolloverMinor ?? 0;
                      const deficit =
                        budget.rolloverPreview?.totalCarriedDeficitMinor ?? 0;
                      const currency = snapshot.selection.currencyCode;
                      Alert.alert(
                        `Close ${snapshot.selection.month}?`,
                        `Roll forward ${formatMinorToMoney(positive, currency)} and carry deficit ${formatMinorToMoney(deficit, currency)} into ${nextMonth}. Closed periods become read-only.`,
                        [
                          { text: 'Cancel', style: 'cancel' },
                          {
                            text: 'Close & roll over',
                            onPress: () => {
                              void budget.closeAndRollover();
                              onClose();
                            },
                          },
                        ]
                      );
                    }}
                    style={styles.secondaryBtn}
                  >
                    <Text style={styles.secondaryBtnText}>
                      Close month &amp; roll over
                    </Text>
                  </Pressable>
                )}
              </View>
            ) : null}
          </ScrollView>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}
