import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppIcon } from '../components/AppIcon';
import { IncomeAreaChart } from '../components/IncomeAreaChart';
import { usePreferences } from '../context/PreferencesContext';
import {
  EXPENSE_CATEGORIES,
  EXTRA_MONEY_ENVELOPE_NAME,
  INCOME_CATEGORIES,
  type CashflowKind,
} from '../logic/finance/cashflowRepository';
import { formatMinorToMoney } from '../logic/finance/moneyMath';
import { useCashflow } from '../logic/finance/useCashflow';
import { getCashflowStyles } from '../styles/cashflow.styles';

const CURRENCIES = ['PHP', 'USD', 'EUR'] as const;

function formatIsoDate(timestampMs: number): string {
  const d = new Date(timestampMs);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function currencySymbol(code: string): string {
  if (code === 'PHP') return '₱';
  if (code === 'USD') return '$';
  if (code === 'EUR') return '€';
  return code;
}

export function CashflowTrackerScreen({ kind }: { kind: CashflowKind }) {
  const insets = useSafeAreaInsets();
  const { palette, isDark, preferences } = usePreferences();
  const styles = getCashflowStyles(palette, isDark, preferences.largeText);
  const vm = useCashflow(kind);

  const isIncome = kind === 'income';
  const categories = isIncome ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;
  const chartColor = isIncome ? '#16A34A' : '#E11D48';
  const signPrefix = isIncome ? '+' : '-';

  function setQuickDate(offsetDays: number) {
    const d = new Date();
    d.setDate(d.getDate() + offsetDays);
    vm.setFormDate(
      `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
    );
  }

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'left', 'right']}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {/* Deep Purple Cashflow Hero */}
        <View style={styles.heroCard}>
          <View style={styles.heroWaveOuter} />
          <View style={styles.heroWaveInner} />

          <View style={styles.header}>
            <View style={styles.headerLeft}>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Back to Budget"
                onPress={vm.goBack}
                style={({ pressed }) => [
                  styles.iconBtn,
                  pressed && styles.pressed,
                ]}
              >
                <AppIcon name="arrow-left" size={19} color="#FFFFFF" />
              </Pressable>
              <View style={styles.titleWrap}>
                <View style={styles.titleRow}>
                  <Text style={styles.title}>
                    {isIncome ? 'Income' : 'Expenses'}
                  </Text>
                  <View style={styles.countPill}>
                    <Text style={styles.countPillText}>
                      {vm.stats.entriesCount}
                    </Text>
                  </View>
                </View>
                <Text style={styles.subtitle} numberOfLines={1}>
                  {isIncome
                    ? 'Earnings, dates & envelope splits'
                    : 'Spending & Extra Money deductions'}
                </Text>
              </View>
            </View>
          </View>

          <View style={styles.heroAmountBlock}>
            <View style={styles.heroEyebrowRow}>
              <AppIcon
                name={isIncome ? 'trending-up' : 'trending-down'}
                size={13}
                color={isIncome ? '#4ADE80' : '#FB7185'}
              />
              <Text style={styles.heroEyebrow}>THIS MONTH</Text>
            </View>
            <Text style={styles.heroAmount} numberOfLines={1}>
              {formatMinorToMoney(
                vm.stats.thisMonthMinor,
                vm.stats.currencyCode
              )}
            </Text>
          </View>

          <View style={styles.heroStatsRow}>
            <View style={styles.heroStatTile}>
              <Text style={styles.heroStatLabel}>All-time</Text>
              <Text style={styles.heroStatValue} numberOfLines={1}>
                {formatMinorToMoney(
                  vm.stats.allTimeMinor,
                  vm.stats.currencyCode
                )}
              </Text>
            </View>
            <View style={styles.heroStatTile}>
              <Text style={styles.heroStatLabel}>Top category</Text>
              <Text style={styles.heroStatValue} numberOfLines={1}>
                {vm.stats.topCategory}
              </Text>
            </View>
          </View>
        </View>

        <View style={styles.searchRow}>
          <AppIcon name="search" size={18} color={palette.muted} />
          <TextInput
            value={vm.searchQuery}
            onChangeText={vm.setSearchQuery}
            placeholder={isIncome ? 'Search income...' : 'Search expenses...'}
            placeholderTextColor={palette.muted}
            style={styles.searchInput}
          />
          {vm.searchQuery.length > 0 ? (
            <Pressable onPress={() => vm.setSearchQuery('')}>
              <AppIcon name="x" size={16} color={palette.muted} />
            </Pressable>
          ) : null}
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filterScroll}
        >
          <Pressable
            onPress={() => vm.setSelectedCategory(null)}
            style={[
              styles.filterChip,
              vm.selectedCategory === null && styles.filterChipActive,
            ]}
          >
            <Text
              style={[
                styles.filterChipText,
                vm.selectedCategory === null && styles.filterChipTextActive,
              ]}
            >
              All
            </Text>
          </Pressable>
          {categories.map((cat) => {
            const active = vm.selectedCategory === cat;
            return (
              <Pressable
                key={cat}
                onPress={() => vm.setSelectedCategory(active ? null : cat)}
                style={[styles.filterChip, active && styles.filterChipActive]}
              >
                <Text
                  style={[
                    styles.filterChipText,
                    active && styles.filterChipTextActive,
                  ]}
                >
                  {cat}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>

        {vm.errorMessage ? (
          <View style={styles.errorBanner}>
            <Text style={styles.errorText}>{vm.errorMessage}</Text>
          </View>
        ) : null}

        <View style={styles.chartCard}>
          <View style={styles.chartHeader}>
            <View style={styles.chartHeaderLeft}>
              <View
                style={[
                  styles.chartIconTile,
                  {
                    backgroundColor: isIncome
                      ? isDark
                        ? '#122B1E'
                        : '#ECFDF3'
                      : isDark
                        ? '#351420'
                        : '#FFF1F2',
                  },
                ]}
              >
                <AppIcon
                  name={isIncome ? 'trending-up' : 'trending-down'}
                  size={16}
                  color={chartColor}
                />
              </View>
              <Text style={styles.chartTitle}>
                {isIncome ? 'Income activity' : 'Expense activity'}
              </Text>
            </View>
            <Text style={styles.chartSub}>Last 6 months</Text>
          </View>
          <IncomeAreaChart
            data={vm.stats.series}
            currencyCode={vm.stats.currencyCode}
            strokeColor={chartColor}
            gridColor={palette.border}
            labelColor={palette.muted}
          />
        </View>

        <View style={styles.listCard}>
          <View style={styles.listHeader}>
            <Text style={styles.listHeaderText}>
              {isIncome ? 'Income records' : 'Expense records'}
            </Text>
            <Text style={styles.listHeaderText}>Amount</Text>
          </View>

          {vm.isLoading ? (
            <View style={styles.emptyBox}>
              <ActivityIndicator color={palette.primary} />
            </View>
          ) : vm.records.length === 0 ? (
            <View style={styles.emptyBox}>
              <AppIcon
                name={isIncome ? 'trending-up' : 'trending-down'}
                size={26}
                color={palette.muted}
              />
              <Text style={styles.emptyTitle}>
                {isIncome ? 'No income records yet' : 'No expense records yet'}
              </Text>
              <Text style={styles.emptyBody}>
                {isIncome
                  ? 'Tap + to log earnings and split them into your envelopes.'
                  : 'Tap + to log an expense — it automatically deducts from Extra Money.'}
              </Text>
            </View>
          ) : (
            vm.records.map((rec, idx) => (
              <Pressable
                key={rec.id}
                onPress={() => vm.setPreviewRecord(rec)}
                style={({ pressed }) => [
                  styles.recordRow,
                  idx > 0 && styles.recordDivider,
                  pressed && styles.pressed,
                ]}
              >
                <View style={styles.recordLeft}>
                  <Text style={styles.recordSource} numberOfLines={1}>
                    {rec.source}
                  </Text>
                  <View style={styles.recordMetaRow}>
                    <Text style={styles.recordDate}>
                      {formatIsoDate(rec.occurredAt)}
                    </Text>
                    <View style={styles.catBadge}>
                      <Text style={styles.catBadgeText}>{rec.categoryName}</Text>
                    </View>
                    {!isIncome && rec.envelopeName ? (
                      <View style={styles.catBadge}>
                        <Text style={styles.catBadgeText}>
                          {rec.envelopeName}
                        </Text>
                      </View>
                    ) : null}
                  </View>
                  {rec.notes ? (
                    <Text style={styles.recordNotes} numberOfLines={1}>
                      {rec.notes}
                    </Text>
                  ) : null}
                </View>

                <Text
                  style={isIncome ? styles.amountIncome : styles.amountExpense}
                >
                  {signPrefix}{' '}
                  {formatMinorToMoney(rec.amountMinor, rec.currencyCode)}
                </Text>
              </Pressable>
            ))
          )}
        </View>
      </ScrollView>

      {/* Detail Preview Modal */}
      <Modal
        visible={vm.previewRecord !== null}
        transparent
        animationType="fade"
        onRequestClose={() => vm.setPreviewRecord(null)}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle} numberOfLines={1}>
                {vm.previewRecord?.source}
              </Text>
              <Pressable
                onPress={() => vm.setPreviewRecord(null)}
                style={styles.modalCloseBtn}
              >
                <AppIcon name="x" size={18} color={palette.muted} />
              </Pressable>
            </View>

            {vm.previewRecord ? (
              <View style={styles.modalBody}>
                <View style={styles.previewHero}>
                  <View>
                    <Text style={styles.previewLabel}>Amount</Text>
                    <Text
                      style={
                        isIncome
                          ? styles.previewAmountIncome
                          : styles.previewAmountExpense
                      }
                    >
                      {signPrefix}{' '}
                      {formatMinorToMoney(
                        vm.previewRecord.amountMinor,
                        vm.previewRecord.currencyCode
                      )}
                    </Text>
                  </View>
                  <View style={{ alignItems: 'flex-end', gap: 4 }}>
                    <Text style={styles.previewLabel}>Category</Text>
                    <View style={styles.catBadge}>
                      <Text style={styles.catBadgeText}>
                        {vm.previewRecord.categoryName}
                      </Text>
                    </View>
                  </View>
                </View>

                <View style={styles.previewTwoCol}>
                  <View style={styles.previewBox}>
                    <Text style={styles.previewLabel}>Date</Text>
                    <Text style={styles.previewValue}>
                      {formatIsoDate(vm.previewRecord.occurredAt)}
                    </Text>
                  </View>
                  <View style={styles.previewBox}>
                    <Text style={styles.previewLabel}>
                      {isIncome ? 'Source' : 'Envelope'}
                    </Text>
                    <Text style={styles.previewValue} numberOfLines={2}>
                      {isIncome
                        ? vm.previewRecord.source
                        : vm.previewRecord.envelopeName ||
                          EXTRA_MONEY_ENVELOPE_NAME}
                    </Text>
                  </View>
                </View>

                <View style={styles.previewBox}>
                  <Text style={styles.previewLabel}>Remarks / Notes</Text>
                  <Text style={styles.previewValue}>
                    {vm.previewRecord.notes || 'No notes added.'}
                  </Text>
                </View>
              </View>
            ) : null}

            <View style={styles.modalFooter}>
              {vm.previewRecord ? (
                <Pressable
                  onPress={() => vm.confirmDelete(vm.previewRecord!)}
                  style={({ pressed }) => [
                    styles.footerBtnDanger,
                    pressed && styles.pressed,
                  ]}
                >
                  <Text style={styles.footerBtnDangerText}>Delete</Text>
                </Pressable>
              ) : null}
              <Pressable
                onPress={() => vm.setPreviewRecord(null)}
                style={({ pressed }) => [
                  styles.footerBtnSecondary,
                  pressed && styles.pressed,
                ]}
              >
                <Text style={styles.footerBtnSecondaryText}>Close</Text>
              </Pressable>
              {vm.previewRecord ? (
                <Pressable
                  onPress={() => vm.openEditModal(vm.previewRecord!)}
                  style={({ pressed }) => [
                    styles.footerBtnPrimary,
                    pressed && styles.pressed,
                  ]}
                >
                  <Text style={styles.footerBtnPrimaryText}>Edit</Text>
                </Pressable>
              ) : null}
            </View>
          </View>
        </View>
      </Modal>

      {/* Log / Edit Income or Expense Modal */}
      <Modal
        visible={vm.formOpen}
        transparent
        animationType="fade"
        onRequestClose={() => vm.setFormOpen(false)}
      >
        <KeyboardAvoidingView
          style={styles.modalBackdrop}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
          <View style={styles.modalCard}>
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
                onPress={() => vm.setFormOpen(false)}
                style={styles.modalCloseBtn}
              >
                <AppIcon name="x" size={18} color={palette.muted} />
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
                    placeholderTextColor={palette.muted}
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
                        accessibilityState={{
                          disabled: isIncome && vm.editingId !== null,
                        }}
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
                  {isIncome ? 'Source' : 'Merchant / Title'}
                </Text>
                <TextInput
                  value={vm.formSource}
                  onChangeText={vm.setFormSource}
                  placeholder={
                    isIncome
                      ? 'e.g. Salary, client project'
                      : 'e.g. Groceries, lunch, electric bill'
                  }
                  placeholderTextColor={palette.muted}
                  style={styles.input}
                />
              </View>

              <View style={styles.fieldGroup}>
                <Text style={styles.fieldLabel}>Date (YYYY-MM-DD)</Text>
                <TextInput
                  value={vm.formDate}
                  onChangeText={vm.setFormDate}
                  placeholder="2026-12-02"
                  placeholderTextColor={palette.muted}
                  style={styles.input}
                />
                <View style={styles.quickChipRow}>
                  <Pressable
                    onPress={() => setQuickDate(0)}
                    style={styles.catChip}
                  >
                    <Text style={styles.catChipText}>Today</Text>
                  </Pressable>
                  <Pressable
                    onPress={() => setQuickDate(-1)}
                    style={styles.catChip}
                  >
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
                          style={[
                            styles.catChip,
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
                        style={[
                          styles.catChip,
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
                </View>
              </View>

              {/* Envelope Allocation (Income) or Envelope Deduction (Expense) */}
              {isIncome ? (
                <View style={styles.fieldGroup}>
                  <Text style={styles.fieldLabel}>
                    Put into envelopes (optional)
                  </Text>
                  <View style={styles.envelopeSplitBox}>
                    {vm.incomeEnvelopes.length === 0 ? (
                      <Text style={styles.recordNotes}>
                        No custom envelopes yet. Any unallocated income is
                        automatically placed in Extra Money.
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
                          <Text
                            style={styles.envelopeSplitName}
                            numberOfLines={1}
                          >
                            {env.name}
                          </Text>
                          <TextInput
                            editable={!env.readOnly}
                            value={vm.envelopeSplits[env.id] ?? ''}
                            onChangeText={(val) =>
                              vm.setEnvelopeSplit(env.id, val)
                            }
                            placeholder="0.00"
                            placeholderTextColor={palette.muted}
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
                        {formatMinorToMoney(
                          vm.extraMoneyPreviewMinor,
                          vm.formCurrency
                        )}
                      </Text>
                    </View>
                  </View>
                </View>
              ) : null}

              {!isIncome ? (
                <View style={styles.fieldGroup}>
                  <Text style={styles.fieldLabel}>
                    Deduct from envelope (defaults to Extra Money)
                  </Text>
                  <View style={styles.quickChipRow}>
                    <Pressable
                      onPress={() => vm.setSelectedExpenseEnvelopeId(null)}
                      style={[
                        styles.catChip,
                        vm.selectedExpenseEnvelopeId === null &&
                          styles.catChipActive,
                      ]}
                    >
                      <Text
                        style={[
                          styles.catChipText,
                          vm.selectedExpenseEnvelopeId === null &&
                            styles.catChipTextActive,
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
                          style={[
                            styles.catChip,
                            active && styles.catChipActive,
                          ]}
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
              ) : null}

              <View style={styles.fieldGroup}>
                <Text style={styles.fieldLabel}>Remarks / Notes</Text>
                <TextInput
                  value={vm.formNotes}
                  onChangeText={vm.setFormNotes}
                  placeholder="Optional context, receipt note, or payout reference"
                  placeholderTextColor={palette.muted}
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
                style={({ pressed }) => [
                  styles.footerBtnSecondary,
                  pressed && styles.pressed,
                ]}
              >
                <Text style={styles.footerBtnSecondaryText}>Cancel</Text>
              </Pressable>
              <Pressable
                disabled={vm.isSaving}
                onPress={() => void vm.saveForm()}
                style={({ pressed }) => [
                  styles.footerBtnPrimary,
                  pressed && styles.pressed,
                ]}
              >
                <Text style={styles.footerBtnPrimaryText}>
                  {vm.isSaving ? 'Saving...' : 'Save'}
                </Text>
              </Pressable>
            </View>
          </View>
        </KeyboardAvoidingView>
      </Modal>
      {/* Floating Action Button */}
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={isIncome ? 'Log income' : 'Log expense'}
        onPress={vm.openNewModal}
        style={({ pressed }) => [
          styles.fab,
          { bottom: Math.max(20, insets.bottom + 16) },
          pressed && styles.pressed,
        ]}
      >
        <AppIcon name="plus" size={26} color="#FFFFFF" />
      </Pressable>
    </SafeAreaView>
  );
}
