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
import type { ReportKindFilter } from '../logic/finance/financeReports';
import { formatMinorToMoney } from '../logic/finance/moneyMath';
import { localDateLabel } from '../logic/finance/useFinance';
import { useFinanceReports } from '../logic/finance/useGoalsAndReports';
import { getFinanceStyles } from '../styles/finance.styles';

type Styles = ReturnType<typeof getFinanceStyles>;

const KIND_OPTIONS: { id: ReportKindFilter; name: string }[] = [
  { id: 'all', name: 'All' },
  { id: 'expense', name: 'Expense' },
  { id: 'income', name: 'Income' },
  { id: 'transfer', name: 'Transfer' },
];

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

export function ReportsScreen() {
  const { status } = useAuth();
  return status === 'unlocked' ? <UnlockedReportsScreen /> : null;
}

function UnlockedReportsScreen() {
  const reports = useFinanceReports();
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
          Reports & search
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
            label="Month (YYYY-MM, blank for all)"
            value={reports.month}
            onChangeText={reports.setMonth}
            maxLength={7}
            autoCorrect={false}
          />
          <Field
            styles={styles}
            label="Search memo, wallet, category, or envelope"
            value={reports.search}
            onChangeText={reports.setSearch}
            maxLength={100}
          />
          <View style={styles.field}>
            <Text style={styles.label}>Type</Text>
            <View style={styles.choices}>
              {KIND_OPTIONS.map((item) => (
                <Pressable
                  key={item.id}
                  accessibilityRole="radio"
                  accessibilityState={{ checked: reports.kind === item.id }}
                  onPress={() => reports.setKind(item.id)}
                  style={[
                    styles.choice,
                    reports.kind === item.id && styles.selected,
                  ]}
                >
                  <Text style={styles.actionLabel}>{item.name}</Text>
                </Pressable>
              ))}
            </View>
          </View>
          <Button
            styles={styles}
            title="Apply filters"
            primary
            onPress={() => {
              void reports.runReport();
            }}
          />
        </View>

        {reports.loading ? (
          <ActivityIndicator
            accessibilityLabel="Loading finance report"
            color={palette.primary}
          />
        ) : null}

        {reports.error ? (
          <Text accessibilityRole="alert" style={styles.error}>
            {reports.error}
          </Text>
        ) : null}

        {reports.report ? (
          <>
            <View style={styles.section}>
              <Text accessibilityRole="header" style={styles.sectionHeading}>
                Category breakdown
              </Text>
              {reports.report.categories.length === 0 ? (
                <Text style={styles.muted}>No category totals match these filters.</Text>
              ) : (
                <View style={styles.group}>
                  {reports.report.categories.map((row, index) => (
                    <View
                      key={`${row.currencyCode}-${row.kind}-${row.categoryName}`}
                      style={[styles.row, index > 0 && styles.dividedRow]}
                    >
                      <View style={styles.rowTop}>
                        <Text style={styles.rowTitle}>{row.categoryName}</Text>
                        <Text style={styles.amount}>
                          {formatMinorToMoney(row.totalMinor, row.currencyCode)}
                        </Text>
                      </View>
                      <Text style={styles.muted}>
                        {row.kind === 'income' ? 'Income' : 'Expense'} · {row.currencyCode} ·{' '}
                        {row.count === 1 ? '1 entry' : `${row.count} entries`}
                      </Text>
                    </View>
                  ))}
                </View>
              )}
            </View>

            <View style={styles.section}>
              <Text accessibilityRole="header" style={styles.sectionHeading}>
                Matching transactions ({reports.report.transactions.length})
              </Text>
              {reports.report.transactions.length === 0 ? (
                <Text style={styles.muted}>No transactions match these filters.</Text>
              ) : (
                <View style={styles.group}>
                  {reports.report.transactions.map((entry, index) => (
                    <View
                      key={entry.id}
                      style={[styles.row, index > 0 && styles.dividedRow]}
                    >
                      <View style={styles.rowTop}>
                        <Text style={styles.rowTitle}>
                          {entry.sourceKind === 'reversal'
                            ? `${entry.kind} reversal`
                            : entry.kind}
                        </Text>
                        <Text style={styles.amount}>
                          {formatMinorToMoney(entry.amountMinor, entry.currencyCode)}
                        </Text>
                      </View>
                      <Text style={styles.muted}>
                        {entry.destinationWallet
                          ? `${entry.wallet} to ${entry.destinationWallet}`
                          : entry.wallet}
                        {entry.category ? ` · ${entry.category}` : ''}
                        {entry.envelope ? ` · ${entry.envelope}` : ''}
                        {' · '}
                        {localDateLabel(new Date(entry.occurredAt))}
                      </Text>
                      {entry.memo ? <Text style={styles.muted}>{entry.memo}</Text> : null}
                    </View>
                  ))}
                </View>
              )}
            </View>
          </>
        ) : null}
      </ScrollView>
    </SafeAreaView>
  );
}
