import { router } from 'expo-router';
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
  type TextInputProps,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useAuth } from '../context/AuthContext';
import { usePreferences } from '../context/PreferencesContext';
import { formatMinorToMoney } from '../logic/finance/moneyMath';
import { formatDueDate, type RecurringCadence } from '../logic/finance/recurringRules';
import { useRecurring } from '../logic/finance/useRecurring';
import { getFinanceStyles } from '../styles/finance.styles';

type Styles = ReturnType<typeof getFinanceStyles>;

const CADENCES: { id: RecurringCadence; name: string }[] = [
  { id: 'monthly', name: 'Monthly' },
  { id: 'weekly', name: 'Weekly' },
];

function Button({
  styles,
  title,
  onPress,
  disabled = false,
  primary = false,
}: {
  styles: Styles;
  title: string;
  onPress: () => void;
  disabled?: boolean;
  primary?: boolean;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        primary ? styles.primary : styles.action,
        pressed && styles.pressed,
        disabled && styles.disabled,
      ]}
    >
      <Text style={styles.actionLabel}>{title}</Text>
    </Pressable>
  );
}

function Field({
  styles,
  label,
  ...props
}: TextInputProps & { styles: Styles; label: string }) {
  return (
    <View style={styles.field}>
      <Text style={styles.label}>{label}</Text>
      <TextInput accessibilityLabel={label} style={styles.input} {...props} />
    </View>
  );
}

function Choices<T extends string>({
  styles,
  label,
  items,
  value,
  onChange,
  disabled,
}: {
  styles: Styles;
  label: string;
  items: readonly { id: T; name: string }[];
  value: T | '';
  onChange: (id: T) => void;
  disabled: boolean;
}) {
  return (
    <View style={styles.field}>
      <Text style={styles.label}>{label}</Text>
      <View style={styles.choices}>
        {items.map((item) => (
          <Pressable
            key={item.id}
            accessibilityRole="radio"
            accessibilityState={{ checked: value === item.id, disabled }}
            disabled={disabled}
            onPress={() => onChange(item.id)}
            style={[
              styles.choice,
              value === item.id && styles.selected,
              disabled && styles.disabled,
            ]}
          >
            <Text style={styles.actionLabel}>{item.name}</Text>
          </Pressable>
        ))}
      </View>
    </View>
  );
}

export function RecurringScreen() {
  const { status } = useAuth();
  return status === 'unlocked' ? <UnlockedRecurringScreen /> : null;
}

function UnlockedRecurringScreen() {
  const recurring = useRecurring();
  const { palette, preferences } = usePreferences();
  const styles = getFinanceStyles(palette, preferences.largeText);
  const selectedWallet = recurring.wallets.find(
    (item) => item.id === recurring.walletId
  );
  const matchingEnvelopes = recurring.envelopes.filter(
    (item) => item.currencyCode === selectedWallet?.currencyCode
  );

  function goBack() {
    if (router.canGoBack()) router.back();
    else router.replace('/finance');
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.header}>
        <Button
          styles={styles}
          title="Back"
          onPress={goBack}
          disabled={recurring.busy}
        />
        <Text accessibilityRole="header" style={styles.title}>
          Recurring bills
        </Text>
      </View>

      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
      >
        {recurring.busy ? (
          <ActivityIndicator
            accessibilityLabel="Updating recurring bills"
            color={palette.primary}
          />
        ) : null}

        {recurring.error ? (
          <Text accessibilityRole="alert" style={styles.error}>
            {recurring.error}
          </Text>
        ) : null}

        {recurring.message ? (
          <Text accessibilityLiveRegion="polite" style={styles.muted}>
            {recurring.message}
          </Text>
        ) : null}

        <View style={styles.section}>
          <Text accessibilityRole="header" style={styles.sectionHeading}>
            Pending approvals ({recurring.pending.length})
          </Text>
          <Text style={styles.muted}>
            Due bills stay pending until you approve or skip them.
          </Text>

          {recurring.pendingOverspend ? (
            <View accessibilityRole="alert" style={styles.warningBox}>
              <Text style={styles.warningTitle}>Overspend warning</Text>
              <Text style={styles.muted}>
                {recurring.pendingOverspend.warning.envelopeName} has{' '}
                {formatMinorToMoney(
                  recurring.pendingOverspend.warning.currentAvailableMinor,
                  recurring.pendingOverspend.warning.currencyCode
                )}{' '}
                remaining. Approving this bill exceeds it by{' '}
                {formatMinorToMoney(
                  recurring.pendingOverspend.warning.shortfallMinor,
                  recurring.pendingOverspend.warning.currencyCode
                )}{' '}
                and leaves{' '}
                {formatMinorToMoney(
                  recurring.pendingOverspend.warning.projectedAvailableMinor,
                  recurring.pendingOverspend.warning.currencyCode
                )}.
              </Text>
              <View style={styles.choices}>
                <Button
                  styles={styles}
                  title="Cancel"
                  disabled={recurring.busy}
                  onPress={recurring.clearOverspend}
                />
                <Pressable
                  accessibilityRole="button"
                  accessibilityState={{ disabled: recurring.busy }}
                  disabled={recurring.busy}
                  onPress={() => {
                    const pendingId = recurring.pendingOverspend?.occurrenceId;
                    if (pendingId) void recurring.approve(pendingId, true);
                  }}
                  style={({ pressed }) => [
                    styles.dangerAction,
                    pressed && styles.pressed,
                    recurring.busy && styles.disabled,
                  ]}
                >
                  <Text style={styles.actionLabel}>Confirm overspend</Text>
                </Pressable>
              </View>
            </View>
          ) : null}

          {recurring.pending.length === 0 ? (
            <Text style={styles.muted}>No bills waiting for approval.</Text>
          ) : (
            <View style={styles.group}>
              {recurring.pending.map((item, index) => (
                <View
                  key={item.id}
                  style={[styles.row, index > 0 && styles.dividedRow]}
                >
                  <View style={styles.rowTop}>
                    <Text style={styles.rowTitle}>{item.ruleName}</Text>
                    <Text style={styles.amount}>
                      {formatMinorToMoney(item.amountMinor, item.currencyCode)}
                    </Text>
                  </View>
                  <Text style={styles.muted}>
                    Due {formatDueDate(item.dueAt)} · {item.walletName}
                    {item.categoryName ? ` · ${item.categoryName}` : ''}
                    {item.envelopeName ? ` · ${item.envelopeName}` : ''}
                  </Text>
                  <View style={styles.choices}>
                    <Button
                      styles={styles}
                      title="Approve"
                      primary
                      disabled={recurring.busy}
                      onPress={() => {
                        void recurring.approve(item.id, false);
                      }}
                    />
                    <Button
                      styles={styles}
                      title="Skip"
                      disabled={recurring.busy}
                      onPress={() => {
                        void recurring.skip(item.id);
                      }}
                    />
                  </View>
                </View>
              ))}
            </View>
          )}
        </View>

        <View style={styles.section}>
          <Text accessibilityRole="header" style={styles.sectionHeading}>
            Recurring rules
          </Text>
          {recurring.rules.length === 0 ? (
            <Text style={styles.muted}>No recurring expense rules yet.</Text>
          ) : (
            <View style={styles.group}>
              {recurring.rules.map((rule, index) => (
                <View
                  key={rule.id}
                  style={[styles.row, index > 0 && styles.dividedRow]}
                >
                  <View style={styles.rowTop}>
                    <Text style={styles.rowTitle}>{rule.name}</Text>
                    <Text style={styles.amount}>
                      {formatMinorToMoney(rule.amountMinor, rule.currencyCode)}
                    </Text>
                  </View>
                  <Text style={styles.muted}>
                    {rule.cadence === 'weekly' ? 'Weekly' : 'Monthly'} ·{' '}
                    {rule.walletName}
                    {rule.categoryName ? ` · ${rule.categoryName}` : ''}
                    {rule.envelopeName ? ` · ${rule.envelopeName}` : ''}
                  </Text>
                  <Text style={styles.muted}>
                    {rule.isActive ? 'Active' : 'Paused'}
                    {rule.nextDueAt
                      ? ` · Next due ${formatDueDate(rule.nextDueAt)}`
                      : ''}
                  </Text>
                  <Button
                    styles={styles}
                    title={rule.isActive ? 'Pause rule' : 'Resume rule'}
                    disabled={recurring.busy}
                    onPress={() => {
                      void recurring.toggleRule(rule.id, rule.isActive === 0);
                    }}
                  />
                </View>
              ))}
            </View>
          )}
        </View>

        <View style={styles.form}>
          <Text accessibilityRole="header" style={styles.sectionHeading}>
            New recurring expense
          </Text>

          <Field
            styles={styles}
            label="Bill name"
            value={recurring.name}
            onChangeText={recurring.setName}
            maxLength={120}
            editable={!recurring.busy}
          />

          <Choices
            styles={styles}
            label="Wallet"
            items={recurring.wallets}
            value={recurring.walletId}
            onChange={recurring.setWalletId}
            disabled={recurring.busy}
          />

          <Choices
            styles={styles}
            label="Expense category"
            items={recurring.categories}
            value={recurring.categoryId}
            onChange={recurring.setCategoryId}
            disabled={recurring.busy}
          />

          {selectedWallet && matchingEnvelopes.length > 0 ? (
            <Choices
              styles={styles}
              label="Budget envelope (optional)"
              items={[{ id: '', name: 'None' }, ...matchingEnvelopes]}
              value={recurring.envelopeId}
              onChange={recurring.setEnvelopeId}
              disabled={recurring.busy}
            />
          ) : null}

          <Field
            styles={styles}
            label={
              selectedWallet
                ? `Amount (${selectedWallet.currencyCode})`
                : 'Amount'
            }
            value={recurring.amount}
            onChangeText={recurring.setAmount}
            keyboardType="decimal-pad"
            maxLength={22}
            editable={!recurring.busy}
          />

          <Choices
            styles={styles}
            label="Schedule"
            items={CADENCES}
            value={recurring.cadence}
            onChange={recurring.setCadence}
            disabled={recurring.busy}
          />

          <Field
            styles={styles}
            label="First due date (YYYY-MM-DD)"
            value={recurring.firstDueDate}
            onChangeText={recurring.setFirstDueDate}
            keyboardType="numbers-and-punctuation"
            maxLength={10}
            editable={!recurring.busy}
          />

          <Button
            styles={styles}
            title="Save recurring rule"
            primary
            disabled={
              recurring.busy ||
              !recurring.walletId ||
              !recurring.categoryId ||
              !recurring.name.trim()
            }
            onPress={() => {
              void recurring.saveRule();
            }}
          />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
