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
import { useSpendingCalculator } from '../logic/finance/useSpendingCalculator';
import { getFinanceStyles } from '../styles/finance.styles';

type Styles = ReturnType<typeof getFinanceStyles>;

function Button({
  styles,
  title,
  onPress,
  primary = false,
}: {
  styles: Styles;
  title: string;
  onPress: () => void;
  primary?: boolean;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [
        primary ? styles.primary : styles.action,
        pressed && styles.pressed,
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
}: {
  styles: Styles;
  label: string;
  items: readonly { id: T; name: string }[];
  value: T | '';
  onChange: (id: T) => void;
}) {
  return (
    <View style={styles.field}>
      <Text style={styles.label}>{label}</Text>
      <View style={styles.choices}>
        {items.map((item) => (
          <Pressable
            key={item.id}
            accessibilityRole="radio"
            accessibilityState={{ checked: value === item.id }}
            onPress={() => onChange(item.id)}
            style={[styles.choice, value === item.id && styles.selected]}
          >
            <Text style={styles.actionLabel}>{item.name}</Text>
          </Pressable>
        ))}
      </View>
    </View>
  );
}

export function SpendingCalculatorScreen() {
  const { status } = useAuth();
  return status === 'unlocked' ? <UnlockedSpendingCalculatorScreen /> : null;
}

function UnlockedSpendingCalculatorScreen() {
  const calc = useSpendingCalculator();
  const { palette, preferences } = usePreferences();
  const styles = getFinanceStyles(palette, preferences.largeText);

  function goBack() {
    if (router.canGoBack()) router.back();
    else router.replace('/finance');
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.header}>
        <Button styles={styles} title="Back" onPress={goBack} />
        <Text accessibilityRole="header" style={styles.title}>
          Spending calculator
        </Text>
      </View>

      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
      >
        {calc.loading ? (
          <ActivityIndicator
            accessibilityLabel="Loading calculator"
            color={palette.primary}
          />
        ) : null}

        {calc.error ? (
          <Text accessibilityRole="alert" style={styles.error}>
            {calc.error}
          </Text>
        ) : null}

        {!calc.loading && calc.wallets.length === 0 ? (
          <Text style={styles.muted}>
            Add a wallet in Finance to simulate spending.
          </Text>
        ) : null}

        {calc.wallets.length > 0 ? (
          <View style={styles.form}>
            <Choices
              styles={styles}
              label="Wallet"
              items={calc.wallets}
              value={calc.walletId}
              onChange={calc.setWalletId}
            />

            {calc.envelopes.length > 0 ? (
              <Choices
                styles={styles}
                label="Envelope (optional)"
                items={[{ id: '', name: 'None' }, ...calc.envelopes]}
                value={calc.envelopeId}
                onChange={calc.setEnvelopeId}
              />
            ) : null}

            <Field
              styles={styles}
              label={
                calc.selectedWallet
                  ? `Planned purchase (${calc.selectedWallet.currencyCode})`
                  : 'Planned purchase'
              }
              value={calc.amount}
              onChangeText={calc.setAmount}
              keyboardType="decimal-pad"
              maxLength={22}
            />

            <Field
              styles={styles}
              label="Days remaining in month"
              value={calc.daysText}
              onChangeText={calc.setDaysText}
              keyboardType="number-pad"
              maxLength={3}
            />
          </View>
        ) : null}

        {calc.previewError ? (
          <Text accessibilityRole="alert" style={styles.error}>
            {calc.previewError}
          </Text>
        ) : null}

        {calc.preview ? (
          <View style={styles.group}>
            <View style={styles.row}>
              <Text accessibilityRole="header" style={styles.sectionHeading}>
                Projected impact
              </Text>
              <Text style={styles.muted}>
                Wallet now{' '}
                {formatMinorToMoney(
                  calc.preview.walletBeforeMinor,
                  calc.preview.currencyCode
                )}
              </Text>
              <Text
                style={
                  calc.preview.walletAfterMinor < 0
                    ? styles.dangerAmount
                    : styles.amount
                }
              >
                Wallet after{' '}
                {formatMinorToMoney(
                  calc.preview.walletAfterMinor,
                  calc.preview.currencyCode
                )}
              </Text>
            </View>

            {calc.preview.envelopeBeforeMinor !== null &&
            calc.preview.envelopeAfterMinor !== null ? (
              <View style={[styles.row, styles.dividedRow]}>
                <Text style={styles.muted}>
                  Envelope now{' '}
                  {formatMinorToMoney(
                    calc.preview.envelopeBeforeMinor,
                    calc.preview.currencyCode
                  )}
                </Text>
                <Text
                  style={
                    calc.preview.willOverspendEnvelope
                      ? styles.dangerAmount
                      : styles.amount
                  }
                >
                  {calc.preview.willOverspendEnvelope ? 'Overspent · ' : ''}
                  Envelope after{' '}
                  {formatMinorToMoney(
                    calc.preview.envelopeAfterMinor,
                    calc.preview.currencyCode
                  )}
                </Text>
                {calc.preview.willOverspendEnvelope ? (
                  <Text style={styles.muted}>
                    Shortfall of{' '}
                    {formatMinorToMoney(
                      calc.preview.envelopeShortfallMinor,
                      calc.preview.currencyCode
                    )}
                    . Recording this expense will require overspend confirmation.
                  </Text>
                ) : null}
              </View>
            ) : null}

            <View style={[styles.row, styles.dividedRow]}>
              <Text style={styles.muted}>
                Safe daily allowance ({calc.preview.remainingDays}{' '}
                {calc.preview.remainingDays === 1 ? 'day' : 'days'})
              </Text>
              <Text style={styles.amount}>
                {formatMinorToMoney(
                  calc.preview.dailyAllowanceMinor,
                  calc.preview.currencyCode
                )}
                /day
              </Text>
            </View>
          </View>
        ) : null}

        {calc.selectedWallet ? (
          <Button
            styles={styles}
            title="Record as transaction"
            primary
            onPress={() => router.push('/finance/transactions/new')}
          />
        ) : null}
      </ScrollView>
    </SafeAreaView>
  );
}
