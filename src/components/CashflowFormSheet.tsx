import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from 'react-native';

import {
  EXPENSE_CATEGORIES,
  INCOME_CATEGORIES,
} from '../logic/finance/cashflowRepository';
import type { useCashflow } from '../logic/finance/useCashflow';
import type { getCashflowStyles } from '../styles/cashflow.styles';
import { AppIcon } from './AppIcon';
import { CashflowEnvelopeFields } from './CashflowEnvelopeFields';

const CURRENCIES = ['PHP', 'USD', 'EUR'] as const;

function currencySymbol(code: string): string {
  if (code === 'PHP') return '₱';
  if (code === 'USD') return '$';
  if (code === 'EUR') return '€';
  return code;
}

export type CashflowFormSheetProps = {
  isIncome: boolean;
  vm: ReturnType<typeof useCashflow>;
  styles: ReturnType<typeof getCashflowStyles>;
  mutedColor: string;
};

export function CashflowFormSheet({
  isIncome,
  vm,
  styles,
  mutedColor,
}: CashflowFormSheetProps) {
  const categories = isIncome ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;

  function setQuickDate(offsetDays: number) {
    const d = new Date();
    d.setDate(d.getDate() + offsetDays);
    vm.setFormDate(
      `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
    );
  }

  return (
    <Modal
      visible={vm.formOpen}
      transparent
      animationType="slide"
      onRequestClose={() => vm.setFormOpen(false)}
    >
      <KeyboardAvoidingView
        style={styles.modalBackdrop}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <View style={styles.modalCard}>
          <View style={styles.sheetHandle} />

          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>
              {vm.editingId
                ? isIncome
                  ? 'Edit income'
                  : 'Edit expense'
                : isIncome
                  ? 'Log income'
                  : 'Log expense'}
            </Text>
            <Pressable
              accessibilityRole="button"
              hitSlop={6}
              onPress={() => vm.setFormOpen(false)}
              style={styles.modalCloseBtn}
            >
              <AppIcon name="x" size={17} color={mutedColor} />
            </Pressable>
          </View>

          <ScrollView
            contentContainerStyle={styles.modalBody}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            <View style={styles.amountHeroBox}>
              <View style={styles.amountHeroRow}>
                <Text style={styles.amountHeroSymbol}>
                  {currencySymbol(vm.formCurrency)}
                </Text>
                <TextInput
                  value={vm.formAmount}
                  onChangeText={vm.setFormAmount}
                  placeholder="0.00"
                  placeholderTextColor={mutedColor}
                  keyboardType="decimal-pad"
                  style={styles.amountHeroInput}
                />
              </View>
              <View style={styles.currencyRow}>
                {CURRENCIES.map((cur) => {
                  const active = vm.formCurrency === cur;
                  return (
                    <Pressable
                      key={cur}
                      disabled={isIncome && vm.editingId !== null}
                      onPress={() => vm.changeFormCurrency(cur)}
                      style={[
                        styles.currencyPill,
                        active && styles.currencyPillActive,
                      ]}
                    >
                      <Text
                        style={[
                          styles.currencyPillText,
                          active && styles.currencyPillTextActive,
                        ]}
                      >
                        {cur}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            </View>

            <View style={styles.fieldGroup}>
              <Text style={styles.fieldLabel}>
                {isIncome ? 'Source' : 'Merchant / title'}
              </Text>
              <TextInput
                value={vm.formSource}
                onChangeText={vm.setFormSource}
                placeholder={
                  isIncome
                    ? 'e.g. Salary, client project'
                    : 'e.g. Groceries, lunch, bill'
                }
                placeholderTextColor={mutedColor}
                style={styles.input}
              />
            </View>

            <View style={styles.fieldGroup}>
              <Text style={styles.fieldLabel}>Date</Text>
              <TextInput
                value={vm.formDate}
                onChangeText={vm.setFormDate}
                placeholder="YYYY-MM-DD"
                placeholderTextColor={mutedColor}
                style={styles.input}
              />
              <View style={styles.quickChipRow}>
                <Pressable onPress={() => setQuickDate(0)} style={styles.catChip}>
                  <Text style={styles.catChipText}>Today</Text>
                </Pressable>
                <Pressable onPress={() => setQuickDate(-1)} style={styles.catChip}>
                  <Text style={styles.catChipText}>Yesterday</Text>
                </Pressable>
              </View>
            </View>

            {vm.wallets.length > 0 ? (
              <View style={styles.fieldGroup}>
                <Text style={styles.fieldLabel}>
                  {isIncome ? 'Receive in wallet' : 'Pay from wallet'}
                </Text>
                <View style={styles.quickChipRow}>
                  {vm.wallets.map((wallet) => {
                    const active = vm.selectedWalletId === wallet.id;
                    return (
                      <Pressable
                        key={wallet.id}
                        onPress={() => vm.setSelectedWalletId(wallet.id)}
                        style={[styles.catChip, active && styles.catChipActive]}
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
                </View>
              </View>
            ) : null}

            <View style={styles.fieldGroup}>
              <Text style={styles.fieldLabel}>Category</Text>
              <View style={styles.quickChipRow}>
                {categories.map((cat) => {
                  const active = vm.formCategory === cat;
                  return (
                    <Pressable
                      key={cat}
                      onPress={() => vm.setFormCategory(cat)}
                      style={[styles.catChip, active && styles.catChipActive]}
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
              </View>
            </View>

            <CashflowEnvelopeFields
              isIncome={isIncome}
              vm={vm}
              styles={styles}
              mutedColor={mutedColor}
            />

            <View style={styles.fieldGroup}>
              <Text style={styles.fieldLabel}>Notes (optional)</Text>
              <TextInput
                value={vm.formNotes}
                onChangeText={vm.setFormNotes}
                placeholder="Context or receipt reference"
                placeholderTextColor={mutedColor}
                multiline
                style={styles.multilineInput}
              />
            </View>

            {vm.formError ? (
              <View style={styles.errorBanner}>
                <Text style={styles.errorText}>{vm.formError}</Text>
              </View>
            ) : null}
          </ScrollView>

          <View style={styles.modalFooter}>
            <Pressable
              onPress={() => vm.setFormOpen(false)}
              style={styles.footerBtnSecondary}
            >
              <Text style={styles.footerBtnSecondaryText}>Cancel</Text>
            </Pressable>
            <Pressable
              disabled={vm.isSaving}
              onPress={() => void vm.saveForm()}
              style={styles.footerBtnPrimary}
            >
              <Text style={styles.footerBtnPrimaryText}>
                {vm.isSaving ? 'Saving…' : 'Save'}
              </Text>
            </Pressable>
          </View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}
