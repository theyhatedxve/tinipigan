import { useState } from 'react';
import { router } from 'expo-router';
import {
  ActivityIndicator,
  Alert,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
  type TextInputProps,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AppIcon } from '../components/AppIcon';
import { useAuth } from '../context/AuthContext';
import { usePreferences } from '../context/PreferencesContext';
import { formatMinorToMoney } from '../logic/finance/moneyMath';
import { useBudget } from '../logic/finance/useBudget';
import { getFinanceStyles } from '../styles/finance.styles';

type Styles = ReturnType<typeof getFinanceStyles>;

function formatMonthDisplay(monthKey: string): string {
  const parts = monthKey.split('-');
  if (parts.length !== 2) return monthKey;
  const year = Number(parts[0]);
  const month = Number(parts[1]);
  if (!Number.isFinite(year) || !Number.isFinite(month)) return monthKey;
  return new Date(year, month - 1, 1).toLocaleDateString('en-US', {
    month: 'long',
    year: 'numeric',
  });
}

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
      <Text style={primary ? styles.primaryLabel : styles.actionLabel}>
        {title}
      </Text>
    </Pressable>
  );
}

function Field({
  styles,
  label,
  ...props
}: TextInputProps & {
  styles: Styles;
  label: string;
}) {
  return (
    <View style={styles.field}>
      <Text style={styles.label}>{label}</Text>
      <TextInput
        accessibilityLabel={label}
        style={styles.input}
        {...props}
      />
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
        {items.map((item) => {
          const isSelected = value === item.id;
          return (
            <Pressable
              key={item.id}
              accessibilityRole="radio"
              accessibilityState={{
                checked: isSelected,
                disabled,
              }}
              disabled={disabled}
              onPress={() => onChange(item.id)}
              style={[
                styles.choice,
                isSelected && styles.selected,
                disabled && styles.disabled,
              ]}
            >
              <Text style={isSelected ? styles.selectedLabel : styles.actionLabel}>
                {item.name}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

export function BudgetScreen() {
  const { status } = useAuth();
  return status === 'unlocked' ? <UnlockedBudgetScreen /> : null;
}

function UnlockedBudgetScreen() {
  const budget = useBudget();
  const { palette, isDark, preferences } = usePreferences();
  const styles = getFinanceStyles(palette, preferences.largeText, isDark);
  const snapshot = budget.snapshot;

  const [showManagePeriod, setShowManagePeriod] = useState(false);
  const [showNewEnvelope, setShowNewEnvelope] = useState(false);
  const [showAllocate, setShowAllocate] = useState(false);

  function goBack() {
    if (router.canGoBack()) router.back();
    else router.replace('/finance');
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.header}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Back to Finance"
          disabled={budget.busy}
          onPress={goBack}
          style={styles.backIconButton}
        >
          <AppIcon name="arrow-left" color={palette.primary} size={20} />
        </Pressable>
        <Text accessibilityRole="header" style={styles.title}>
          Budget
        </Text>
      </View>

      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.subHeaderText}>
          {formatMonthDisplay(snapshot?.selection.month ?? budget.filters.month)}
        </Text>

        {budget.busy ? (
          <ActivityIndicator
            accessibilityLabel="Updating budget"
            color={palette.primary}
          />
        ) : null}

        {budget.error ? (
          <Text accessibilityRole="alert" style={styles.error}>
            {budget.error}
          </Text>
        ) : null}

        {snapshot ? (
          <>
            <View style={styles.heroCard}>
              <Text style={styles.heroEyebrow}>
                Account balance · {snapshot.selection.currencyCode}
              </Text>
              <Text style={styles.heroAmount}>
                {formatMinorToMoney(
                  snapshot.totalFundsMinor,
                  snapshot.selection.currencyCode
                )}
              </Text>
              <Text style={styles.heroSubtitle}>
                Available to allocate:{' '}
                {formatMinorToMoney(
                  snapshot.availableMinor,
                  snapshot.selection.currencyCode
                )}
              </Text>
            </View>

            {budget.message ? (
              <View style={styles.successCard} accessibilityLiveRegion="polite">
                <Text style={styles.successTitle}>Updated</Text>
                <Text style={styles.muted}>{budget.message}</Text>
              </View>
            ) : null}

            <View style={styles.section}>
              <Text
                accessibilityRole="header"
                style={styles.sectionHeading}
              >
                Budget envelopes
              </Text>

              {snapshot.envelopes.length === 0 ? (
                <View style={styles.envelopeCard}>
                  <Text style={styles.muted}>
                    Create an envelope below to start dividing your monthly
                    budget.
                  </Text>
                </View>
              ) : (
                snapshot.envelopes.map((envelope) => {
                  const totalBudget =
                    envelope.openingMinor + envelope.allocatedMinor;
                  const isOver = envelope.remainingMinor < 0;
                  const ratio =
                    totalBudget > 0
                      ? Math.min(1, Math.max(0, envelope.spentMinor / totalBudget))
                      : isOver
                        ? 1
                        : 0;

                  return (
                    <View key={envelope.id} style={styles.envelopeCard}>
                      <View style={styles.envelopeTopRow}>
                        <Text style={styles.envelopeName} numberOfLines={1}>
                          {envelope.name}
                        </Text>
                        <Text
                          style={
                            isOver
                              ? styles.envelopeOverText
                              : styles.envelopeLeftText
                          }
                        >
                          {isOver
                            ? `${formatMinorToMoney(
                                Math.abs(envelope.remainingMinor),
                                envelope.currencyCode
                              )} over budget`
                            : `${formatMinorToMoney(
                                envelope.remainingMinor,
                                envelope.currencyCode
                              )} left`}
                        </Text>
                      </View>

                      <View style={styles.progressTrack}>
                        <View
                          style={[
                            isOver
                              ? styles.progressFillOver
                              : styles.progressFill,
                            { width: `${Math.round(ratio * 100)}%` },
                          ]}
                        />
                      </View>

                      <Text style={styles.envelopeSpentText}>
                        {formatMinorToMoney(
                          envelope.spentMinor,
                          envelope.currencyCode
                        )}{' '}
                        spent of{' '}
                        {formatMinorToMoney(
                          totalBudget,
                          envelope.currencyCode
                        )}
                      </Text>

                      {envelope.openingMinor !== 0 ? (
                        <Text style={styles.muted}>
                          {envelope.openingMinor > 0
                            ? `Opening rollover ${formatMinorToMoney(
                                envelope.openingMinor,
                                envelope.currencyCode
                              )}`
                            : `Carried deficit ${formatMinorToMoney(
                                envelope.openingMinor,
                                envelope.currencyCode
                              )}`}
                        </Text>
                      ) : null}
                    </View>
                  );
                })
              )}
            </View>

            <View style={styles.collapsibleCard}>
              <Pressable
                accessibilityRole="button"
                onPress={() => setShowNewEnvelope((open) => !open)}
                style={styles.collapsibleHeader}
              >
                <Text style={styles.rowTitle}>New envelope</Text>
                <AppIcon
                  name={showNewEnvelope ? 'chevron-down' : 'chevron-right'}
                  color={palette.muted}
                  size={18}
                />
              </Pressable>

              {showNewEnvelope ? (
                <View style={styles.collapsibleBody}>
                  <Field
                    styles={styles}
                    label="Envelope name"
                    value={budget.name}
                    onChangeText={budget.setName}
                    placeholder="e.g., Groceries, Transport"
                    placeholderTextColor={palette.muted}
                    maxLength={120}
                    editable={!budget.busy}
                  />

                  <Choices
                    styles={styles}
                    label="Expense category (optional)"
                    items={[
                      { id: '', name: 'None' },
                      ...budget.categories,
                    ]}
                    value={budget.categoryId}
                    onChange={budget.setCategoryId}
                    disabled={budget.busy}
                  />

                  <Button
                    styles={styles}
                    title="Create envelope"
                    primary
                    disabled={budget.busy}
                    onPress={() => {
                      void budget.addEnvelope();
                    }}
                  />
                </View>
              ) : null}
            </View>

            {snapshot.period?.status === 'open' &&
            snapshot.envelopes.length > 0 ? (
              <View style={styles.collapsibleCard}>
                <Pressable
                  accessibilityRole="button"
                  onPress={() => setShowAllocate((open) => !open)}
                  style={styles.collapsibleHeader}
                >
                  <Text style={styles.rowTitle}>
                    Allocate funds & Budget Divider
                  </Text>
                  <AppIcon
                    name={showAllocate ? 'chevron-down' : 'chevron-right'}
                    color={palette.muted}
                    size={18}
                  />
                </Pressable>

                {showAllocate ? (
                  <View style={styles.collapsibleBody}>
                    <Choices
                      styles={styles}
                      label="Action"
                      items={[
                        { id: 'allocate', name: 'Allocate' },
                        { id: 'transfer', name: 'Move allocation' },
                        { id: 'divide', name: 'Budget Divider' },
                      ]}
                      value={budget.mode}
                      onChange={budget.setMode}
                      disabled={budget.busy}
                    />

                    {budget.mode !== 'divide' ? (
                      <Choices
                        styles={styles}
                        label={
                          budget.mode === 'transfer'
                            ? 'From envelope'
                            : 'Envelope'
                        }
                        items={snapshot.envelopes}
                        value={budget.sourceId}
                        onChange={budget.setSourceId}
                        disabled={budget.busy}
                      />
                    ) : null}

                    {budget.mode === 'transfer' ? (
                      <Choices
                        styles={styles}
                        label="To envelope"
                        items={snapshot.envelopes.filter(
                          (item) => item.id !== budget.sourceId
                        )}
                        value={budget.destinationId}
                        onChange={budget.setDestinationId}
                        disabled={budget.busy}
                      />
                    ) : null}

                    <Field
                      styles={styles}
                      label={`Amount (${snapshot.selection.currencyCode})`}
                      value={budget.amount}
                      onChangeText={budget.setAmount}
                      keyboardType="decimal-pad"
                      maxLength={22}
                      editable={!budget.busy}
                    />

                    {budget.mode === 'divide' ? (
                      <>
                        <Text style={styles.muted}>
                          Enter percentages totaling 100%.
                        </Text>

                        {snapshot.envelopes.map((envelope) => (
                          <Field
                            key={envelope.id}
                            styles={styles}
                            label={`${envelope.name} (%)`}
                            value={budget.percentages[envelope.id] ?? ''}
                            onChangeText={(value) =>
                              budget.setPercentage(envelope.id, value)
                            }
                            keyboardType="decimal-pad"
                            maxLength={6}
                            editable={!budget.busy}
                          />
                        ))}

                        {budget.preview?.ok ? (
                          <View style={styles.section}>
                            <Text style={styles.label}>Allocation preview</Text>
                            {budget.preview.data.map((line) => (
                              <Text key={line.envelopeId} style={styles.muted}>
                                {snapshot.envelopes.find(
                                  (item) => item.id === line.envelopeId
                                )?.name}
                                {' · '}
                                {formatMinorToMoney(
                                  line.amountMinor,
                                  snapshot.selection.currencyCode
                                )}
                              </Text>
                            ))}
                          </View>
                        ) : budget.preview ? (
                          <Text style={styles.muted}>
                            {budget.preview.error}
                          </Text>
                        ) : null}
                      </>
                    ) : null}

                    <Button
                      styles={styles}
                      title={
                        budget.mode === 'transfer'
                          ? 'Move allocation'
                          : 'Save allocation'
                      }
                      primary
                      disabled={
                        budget.busy ||
                        (budget.mode === 'divide' &&
                          budget.preview?.ok !== true)
                      }
                      onPress={() => {
                        void budget.saveAllocation();
                      }}
                    />
                  </View>
                ) : null}
              </View>
            ) : null}

            <View style={styles.collapsibleCard}>
              <Pressable
                accessibilityRole="button"
                onPress={() => setShowManagePeriod((open) => !open)}
                style={styles.collapsibleHeader}
              >
                <Text style={styles.rowTitle}>Month, currency & rollover</Text>
                <AppIcon
                  name={showManagePeriod ? 'chevron-down' : 'chevron-right'}
                  color={palette.muted}
                  size={18}
                />
              </Pressable>

              {showManagePeriod ? (
                <View style={styles.collapsibleBody}>
                  <Field
                    styles={styles}
                    label="Month (YYYY-MM)"
                    value={budget.filters.month}
                    onChangeText={(month) => budget.changeFilter({ month })}
                    maxLength={7}
                    autoCorrect={false}
                    editable={!budget.busy}
                  />

                  <Field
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

                  <Button
                    styles={styles}
                    title="Load budget"
                    disabled={budget.busy}
                    onPress={() => {
                      void budget.reload();
                    }}
                  />

                  {!snapshot.period ? (
                    <Button
                      styles={styles}
                      title="Create budget period"
                      primary
                      disabled={budget.busy}
                      onPress={() => {
                        void budget.openPeriod();
                      }}
                    />
                  ) : snapshot.period.status === 'closed' ? (
                    <Text style={styles.muted}>
                      This budget period is closed.
                    </Text>
                  ) : (
                    <Button
                      styles={styles}
                      title="Close month & roll over"
                      disabled={budget.busy || !budget.nextMonthLabel}
                      onPress={() => {
                        const nextMonth = budget.nextMonthLabel ?? 'next month';
                        const positive =
                          budget.rolloverPreview?.totalPositiveRolloverMinor ??
                          0;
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
                              },
                            },
                          ]
                        );
                      }}
                    />
                  )}
                </View>
              ) : null}
            </View>
          </>
        ) : null}
      </ScrollView>

      <View style={styles.footerBar}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Add expense"
          disabled={budget.busy}
          onPress={() => router.push('/finance/transactions/new')}
          style={({ pressed }) => [
            styles.ctaButton,
            pressed && styles.pressed,
            budget.busy && styles.disabled,
          ]}
        >
          <Text style={styles.ctaButtonLabel}>Add expense</Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}
