import { useState } from 'react';
import { Pressable, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { ChevronRight, TrendingDown, TrendingUp } from 'lucide-react-native';

import { usePreferences } from '../context/PreferencesContext';
import type { DashboardFinance } from '../logic/dashboard/dashboardOverview';
import { formatMinorToMoney } from '../logic/finance/moneyMath';
import { triggerHaptic } from '../logic/utils/haptics';
import { scaleFontSize } from '../styles/theme';

const periods = [
  { key: 'day', label: 'Day' },
  { key: 'week', label: 'Week' },
  { key: 'month', label: 'Month' },
] as const;

const weekdays = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
const plotHeight = 48;

type Props = { finance: DashboardFinance | null; onOpen: () => void };

export function DashboardFinanceCards({ finance, onOpen }: Props) {
  const { palette, isDark, preferences } = usePreferences();
  const { width, fontScale } = useWindowDimensions();
  const [period, setPeriod] = useState<(typeof periods)[number]['key']>('day');
  const size = (value: number) => scaleFontSize(value, preferences.largeText);
  const incomeColor = palette.success;
  const expenseColor = palette.danger;
  const periodTrackBg = isDark ? palette.background : palette.primaryLight;
  const cardColors = { backgroundColor: palette.surface, borderColor: palette.border };
  const incomeTotal = finance ? formatMinorToMoney(finance.income.week, finance.currency) : '—';
  const expenseTotal = finance ? formatMinorToMoney(finance.expense[period], finance.currency) : '—';
  const income = finance?.weeklyIncome ?? [];
  const high = Math.max(0, ...income);
  const low = Math.min(0, ...income);
  const range = high - low;
  const baseline = range ? high / range * plotHeight : plotHeight;
  const incomeByDay = finance
    ? weekdays.map((day, index) => `${day} ${formatMinorToMoney(income[index], finance.currency)}`).join(', ')
    : 'Income unavailable';
  const stackCards = width < 370 || fontScale > 1.25 || preferences.largeText;
  const cardLayout = [styles.card, !stackCards && styles.column, cardColors];

  return (
    <View style={[styles.row, stackCards && styles.stacked]}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`Income this week, ${incomeTotal}. ${incomeByDay}`}
        accessibilityHint="Opens Finance"
        onPress={onOpen}
        style={({ pressed }) => [cardLayout, pressed && styles.pressed]}
      >
        <View style={styles.labelRow}>
          <TrendingUp size={16} color={incomeColor} />
          <Text style={[styles.label, { color: incomeColor, fontSize: size(14) }]}>Income</Text>
          <ChevronRight size={15} color={palette.primary} />
        </View>
        <Text adjustsFontSizeToFit numberOfLines={1}
          style={[styles.amount, { color: palette.text, fontSize: size(22) }]}>
          {incomeTotal}
        </Text>
        <View style={styles.chart}>
          {weekdays.map((day, index) => {
            const amount = income[index];
            const height = amount && range ? Math.max(2, Math.abs(amount) / range * plotHeight) : 3;
            const top = amount < 0 ? Math.min(baseline, plotHeight - height) : Math.max(0, baseline - height);
            const barColor = amount ? (amount > 0 ? incomeColor : expenseColor) : palette.border;
            return (
              <View key={day} style={styles.day}>
                <View style={styles.plot}>
                  {finance && <View style={[styles.bar, { backgroundColor: barColor, height, top }]} />}
                </View>
                <Text style={{ color: palette.muted, fontSize: size(10) }}>{day[0]}</Text>
              </View>
            );
          })}
        </View>
      </Pressable>

      <View style={cardLayout}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Expenses, ${period}, ${expenseTotal}`}
          accessibilityHint="Opens Finance"
          onPress={onOpen}
          style={({ pressed }) => [styles.expenseSummary, pressed && styles.pressed]}
        >
          <View style={styles.labelRow}>
            <TrendingDown size={16} color={expenseColor} />
            <Text style={[styles.label, { color: expenseColor, fontSize: size(14) }]}>Expenses</Text>
            <ChevronRight size={15} color={palette.primary} />
          </View>
          <Text adjustsFontSizeToFit numberOfLines={1}
            style={[styles.amount, { color: palette.text, fontSize: size(22) }]}>
            {expenseTotal}
          </Text>
        </Pressable>
        <View style={[styles.periods, { backgroundColor: periodTrackBg, borderColor: palette.border }]}>
          {periods.map(item => {
            const selected = item.key === period;
            return (
              <Pressable
                key={item.key}
                accessibilityRole="tab"
                accessibilityState={{ selected }}
                onPress={() => { triggerHaptic('selection'); setPeriod(item.key); }}
                style={({ pressed }) => [
                  styles.option,
                  selected && { backgroundColor: palette.primary },
                  pressed && styles.pressed,
                ]}
              >
                <Text style={[styles.optionText, {
                  color: selected ? palette.primaryText : (isDark ? palette.muted : palette.text),
                  fontSize: size(11),
                }]}>
                  {item.label}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: 10 },
  stacked: { flexDirection: 'column' },
  card: { minWidth: 0, padding: 12, gap: 10, borderRadius: 20, borderWidth: StyleSheet.hairlineWidth },
  column: { flex: 1 },
  labelRow: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  label: { flex: 1, fontWeight: '700' },
  amount: { fontWeight: '800', fontVariant: ['tabular-nums'], letterSpacing: -0.5 },
  expenseSummary: { gap: 10 },
  pressed: { opacity: 0.7 },
  chart: { flexDirection: 'row', gap: 3, marginTop: 'auto' },
  day: { flex: 1, minWidth: 0, alignItems: 'center', gap: 4 },
  plot: { height: plotHeight, width: '100%', alignItems: 'center' },
  bar: { position: 'absolute', width: '74%', maxWidth: 18, borderRadius: 4 },
  periods: {
    flexDirection: 'row', marginTop: 'auto', padding: 2, borderRadius: 14,
    borderWidth: StyleSheet.hairlineWidth,
  },
  option: { flex: 1, minHeight: 44, justifyContent: 'center', alignItems: 'center', borderRadius: 12 },
  optionText: { fontWeight: '600' },
});
