import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { ChevronRight, TrendingDown, TrendingUp } from 'lucide-react-native';

import { usePreferences } from '../context/PreferencesContext';
import type { DashboardFinance } from '../logic/dashboard/dashboardOverview';
import { formatMinorToMoney } from '../logic/finance/moneyMath';
import { scaleFontSize } from '../styles/theme';

const periods = [
  { key: 'day', label: 'Day', title: 'Today' },
  { key: 'week', label: 'Week', title: 'This week' },
  { key: 'month', label: 'Month', title: 'This month' },
] as const;

const cards = [
  { key: 'income', label: 'Income', Icon: TrendingUp },
  { key: 'expense', label: 'Expenses', Icon: TrendingDown },
] as const;

type Props = { finance: DashboardFinance | null; onOpen: () => void };

export function DashboardFinanceCards({ finance, onOpen }: Props) {
  const { palette, isDark, preferences } = usePreferences();
  const [period, setPeriod] = useState<(typeof periods)[number]>(periods[2]);
  const size = (value: number) => scaleFontSize(value, preferences.largeText);
  const incomeColor = isDark ? '#74E6B0' : '#146B49';
  const expenseColor = isDark ? '#FF98AD' : '#AF2B4D';

  return (
    <View style={styles.section}>
      <View style={styles.header}>
        <Text style={[styles.heading, { color: palette.text, fontSize: size(16) }]}>
          {period.title}
        </Text>
        <View style={[styles.periods, { backgroundColor: palette.primaryLight }]}>
          {periods.map(item => {
            const selected = item.key === period.key;
            return (
              <Pressable
                key={item.key}
                accessibilityRole="tab"
                accessibilityState={{ selected }}
                onPress={() => setPeriod(item)}
                style={[styles.option, selected && styles.selected]}
              >
                <Text style={{ color: selected ? '#FFFFFF' : palette.text, fontWeight: '600', fontSize: size(12) }}>
                  {item.label}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      <View style={styles.row}>
        {cards.map(({ key, label, Icon }) => {
          const color = key === 'income' ? incomeColor : expenseColor;
          const amount = finance
            ? formatMinorToMoney(finance[key][period.key], finance.currency)
            : '--';
          return (
            <Pressable
              key={key}
              accessibilityRole="button"
              accessibilityLabel={`${label}, ${period.title}, ${amount}`}
              accessibilityHint="Open Finance"
              onPress={onOpen}
              style={({ pressed }) => [
                styles.card, { backgroundColor: palette.surface, borderColor: palette.border },
                pressed && { opacity: 0.7 },
              ]}
            >
              <View style={styles.labelRow}>
                <Icon size={18} color={color} />
                <Text style={[styles.label, { color, fontSize: size(13) }]}>{label}</Text>
                <ChevronRight size={15} color={palette.muted} />
              </View>
              <Text adjustsFontSizeToFit numberOfLines={1}
                style={[styles.amount, { color: palette.text, fontSize: size(22) }]}>
                {amount}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  section: { gap: 10 },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 6 },
  heading: { fontWeight: '700' },
  periods: { flexDirection: 'row', borderRadius: 22 },
  option: { minHeight: 44, minWidth: 48, paddingHorizontal: 10, justifyContent: 'center', alignItems: 'center' },
  selected: { backgroundColor: '#58318E', borderRadius: 22 },
  row: { flexDirection: 'row', gap: 10 },
  card: { flex: 1, padding: 13, gap: 12, borderRadius: 18, borderWidth: StyleSheet.hairlineWidth },
  labelRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  label: { flex: 1, fontWeight: '700' },
  amount: { fontWeight: '800', fontVariant: ['tabular-nums'], letterSpacing: -0.5 },
});
