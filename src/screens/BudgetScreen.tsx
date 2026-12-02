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

import { useAuth } from '../context/AuthContext';
import { usePreferences } from '../context/PreferencesContext';
import { formatMinorToMoney } from '../logic/finance/moneyMath';
import { useBudget } from '../logic/finance/useBudget';
import { getFinanceStyles } from '../styles/finance.styles';

type Styles = ReturnType<typeof getFinanceStyles>;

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
        {items.map((item) => (
          <Pressable
            key={item.id}
            accessibilityRole="radio"
            accessibilityState={{
              checked: value === item.id,
              disabled,
            }}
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

export function BudgetScreen() {
  const { status } = useAuth();

  return status === 'unlocked'
    ? <UnlockedBudgetScreen />
    : null;
}

function UnlockedBudgetScreen() {
  const budget = useBudget();
  const { palette, preferences } = usePreferences();
  const styles = getFinanceStyles(
    palette,
    preferences.largeText
  );
  const snapshot = budget.snapshot;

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
          disabled={budget.busy}
        />
        <Text accessibilityRole="header" style={styles.title}>
          Envelope budget
        </Text>
      </View>

      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
      >
        <View style={styles.form}>
          <Field
            styles={styles}
            label="Month (YYYY-MM)"
            value={budget.filters.month}
            onChangeText={(month) =>
              budget.changeFilter({ month })
            }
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
            onPress={() => { void budget.reload(); }}
          />
        </View>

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

        {budget.message ? (
          <Text
            accessibilityLiveRegion="polite"
            style={styles.muted}
          >
            {budget.message}
          </Text>
        ) : null}

        {snapshot ? (
          <>
            <View style={styles.section}>
              <Text
                accessibilityRole="header"
                style={styles.sectionHeading}
              >
                {snapshot.selection.month} · {snapshot.selection.currencyCode}
              </Text>

              <Text style={styles.muted}>
                Eligible wallet funds
              </Text>
              <Text style={styles.amount}>
                {formatMinorToMoney(
                  snapshot.totalFundsMinor,
                  snapshot.selection.currencyCode
                )}
              </Text>

              <Text style={styles.muted}>Available to allocate</Text>
              <Text style={styles.amount}>
                {formatMinorToMoney(
                  snapshot.availableMinor,
                  snapshot.selection.currencyCode
                )}
              </Text>

              <Text style={styles.muted}>
                Available funds account for commitments in all open periods.
              </Text>

              {!snapshot.period ? (
                <Button
                  styles={styles}
                  title="Create budget period"
                  primary
                  disabled={budget.busy}
                  onPress={() => { void budget.openPeriod(); }}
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
                    const positive = budget.rolloverPreview?.totalPositiveRolloverMinor ?? 0;
                    const deficit = budget.rolloverPreview?.totalCarriedDeficitMinor ?? 0;
                    const currency = snapshot.selection.currencyCode;
                    Alert.alert(
                      `Close ${snapshot.selection.month}?`,
                      `Roll forward ${formatMinorToMoney(positive, currency)} and carry deficit ${formatMinorToMoney(deficit, currency)} into ${nextMonth}. Closed periods become read-only.`,
                      [
                        { text: 'Cancel', style: 'cancel' },
                        {
                          text: 'Close & roll over',
                          onPress: () => { void budget.closeAndRollover(); },
                        },
                      ]
                    );
                  }}
                />
              )}
            </View>

            <View style={styles.section}>
              <Text
                accessibilityRole="header"
                style={styles.sectionHeading}
              >
                Envelopes
              </Text>

              {snapshot.envelopes.length === 0 ? (
                <Text style={styles.muted}>
                  Create an envelope to start allocating funds.
                </Text>
              ) : (
                <View style={styles.group}>
                  {snapshot.envelopes.map((envelope, index) => (
                    <View
                      key={envelope.id}
                      style={[
                        styles.row,
                        index > 0 && styles.dividedRow,
                      ]}
                    >
                      <Text style={styles.rowTitle}>
                        {envelope.name}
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

                      <Text style={styles.muted}>
                        Allocated {formatMinorToMoney(
                          envelope.allocatedMinor,
                          envelope.currencyCode
                        )}
                      </Text>

                      <Text style={styles.muted}>
                        Spent {formatMinorToMoney(
                          envelope.spentMinor,
                          envelope.currencyCode
                        )}
                      </Text>

                      <Text
                        style={
                          envelope.remainingMinor < 0
                            ? styles.dangerAmount
                            : styles.amount
                        }
                      >
                        {envelope.remainingMinor < 0 ? 'Overspent · ' : ''}
                        Remaining {formatMinorToMoney(
                          envelope.remainingMinor,
                          envelope.currencyCode
                        )}
                      </Text>
                    </View>
                  ))}
                </View>
              )}
            </View>

            <View style={styles.form}>
              <Text
                accessibilityRole="header"
                style={styles.sectionHeading}
              >
                New envelope
              </Text>

              <Field
                styles={styles}
                label="Envelope name"
                value={budget.name}
                onChangeText={budget.setName}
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
                onPress={() => { void budget.addEnvelope(); }}
              />
            </View>

            {snapshot.period?.status === 'open' &&
            snapshot.envelopes.length > 0 ? (
              <View style={styles.form}>
                <Text
                  accessibilityRole="header"
                  style={styles.sectionHeading}
                >
                  Allocate funds
                </Text>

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
                        value={
                          budget.percentages[envelope.id] ?? ''
                        }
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
                        <Text style={styles.label}>
                          Allocation preview
                        </Text>

                        {budget.preview.data.map((line) => (
                          <Text
                            key={line.envelopeId}
                            style={styles.muted}
                          >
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
                    (
                      budget.mode === 'divide' &&
                      budget.preview?.ok !== true
                    )
                  }
                  onPress={() => {
                    void budget.saveAllocation();
                  }}
                />
              </View>
            ) : null}
          </>
        ) : null}
      </ScrollView>
    </SafeAreaView>
  );
}
