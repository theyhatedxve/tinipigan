import { router } from 'expo-router';
import {
  BarChart3,
  Calculator,
  CalendarClock,
  ChevronRight,
  PiggyBank,
} from 'lucide-react-native';
import { Pressable, Text, View } from 'react-native';

import type { FinanceDashboardSummary } from '../../logic/finance/financeSummary';
import { formatMinorToMoney } from '../../logic/finance/moneyMath';
import type { FinanceToolsHubStyles } from '../../styles/financeTools.styles';
import type { ThemeColors } from '../../styles/theme';

type Props = {
  styles: FinanceToolsHubStyles;
  palette: ThemeColors;
  isDark: boolean;
  summary: FinanceDashboardSummary | null;
};

function formatMonthHeading(monthLabel?: string) {
  if (!monthLabel) return 'This month';
  const [yearStr, monthStr] = monthLabel.split('-');
  const year = Number(yearStr);
  const month = Number(monthStr);
  if (!year || !month) return monthLabel;
  const date = new Date(year, month - 1, 1);
  return date.toLocaleDateString(undefined, { month: 'short', year: 'numeric' });
}

export function FinanceToolsPlanningSection({
  styles,
  palette,
  isDark,
  summary,
}: Props) {
  const pendingBills = summary?.pendingBillsCount ?? 0;
  const primaryFlow = summary?.currencies[0];

  const amberBg = isDark ? '#3B2D12' : '#FEF3C7';
  const amberFg = isDark ? '#FBBF24' : '#B45309';
  const blueBg = isDark ? '#172554' : '#EFF6FF';
  const blueFg = isDark ? '#60A5FA' : '#2563EB';
  const greenBg = isDark ? '#122B1E' : '#ECFDF3';
  const greenFg = isDark ? '#4ADE80' : '#15803D';

  return (
    <View style={styles.section}>
      <View style={styles.sectionHeaderRow}>
        <Text style={styles.eyebrow}>Planning & insights</Text>
        <Text style={styles.eyebrowMeta}>
          {formatMonthHeading(summary?.monthLabel)}
        </Text>
      </View>

      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Open Financial Reports"
        onPress={() => router.push('/finance/reports')}
        style={({ pressed }) => [styles.heroCard, pressed && styles.pressed]}
      >
        <View style={styles.heroOrbTop} />
        <View style={styles.heroOrbBottom} />

        <View style={styles.heroTopRow}>
          <View style={styles.heroIconBadge}>
            <BarChart3 size={21} color="#FFFFFF" />
          </View>
          <View style={styles.heroActionPill}>
            <Text style={styles.heroActionText}>View reports</Text>
            <ChevronRight size={14} color="#FFFFFF" />
          </View>
        </View>

        <View style={styles.heroCopy}>
          <Text style={styles.heroTitle}>Financial Reports</Text>
          <Text style={styles.heroDesc}>
            Monthly cashflow summaries, category breakdowns, and spending trends.
          </Text>
        </View>

        {primaryFlow ? (
          <View style={styles.heroMetricsRow}>
            <View style={styles.heroMetricTile}>
              <Text style={styles.heroMetricLabel}>Inflow</Text>
              <Text style={styles.heroMetricValue} numberOfLines={1}>
                {formatMinorToMoney(
                  primaryFlow.monthIncomeMinor,
                  primaryFlow.currencyCode
                )}
              </Text>
            </View>
            <View style={styles.heroMetricTile}>
              <Text style={styles.heroMetricLabel}>Outflow</Text>
              <Text style={styles.heroMetricValue} numberOfLines={1}>
                {formatMinorToMoney(
                  primaryFlow.monthExpenseMinor,
                  primaryFlow.currencyCode
                )}
              </Text>
            </View>
          </View>
        ) : null}
      </Pressable>

      <Pressable
        accessibilityRole="button"
        accessibilityLabel={
          pendingBills > 0
            ? `Recurring Bills, ${pendingBills} due`
            : 'Recurring Bills'
        }
        onPress={() => router.push('/finance/recurring')}
        style={({ pressed }) => [styles.priorityCard, pressed && styles.pressed]}
      >
        <View style={[styles.toolIconBox, { backgroundColor: amberBg }]}>
          <CalendarClock size={20} color={amberFg} />
        </View>
        <View style={styles.toolCopy}>
          <Text style={styles.toolTitle} numberOfLines={1}>
            Recurring Bills
          </Text>
          <Text style={styles.toolDesc} numberOfLines={1}>
            Scheduled bills & due approvals
          </Text>
        </View>
        {pendingBills > 0 ? (
          <View style={styles.dueBadge}>
            <Text style={styles.dueBadgeText}>{pendingBills} due</Text>
          </View>
        ) : (
          <ChevronRight size={18} color={palette.muted} />
        )}
      </Pressable>

      <View style={styles.toolGrid}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Open Spending Calculator"
          onPress={() => router.push('/finance/calculator')}
          style={({ pressed }) => [styles.toolCard, pressed && styles.pressed]}
        >
          <View style={styles.toolCardTop}>
            <View style={[styles.toolIconBox, { backgroundColor: blueBg }]}>
              <Calculator size={20} color={blueFg} />
            </View>
            <ChevronRight size={16} color={palette.muted} />
          </View>
          <View style={styles.toolCopy}>
            <Text style={styles.toolTitle} numberOfLines={1}>
              Calculator
            </Text>
            <Text style={styles.toolDesc} numberOfLines={2}>
              Affordability & split
            </Text>
          </View>
        </Pressable>

        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Open Savings Goals"
          onPress={() => router.push('/finance/goals')}
          style={({ pressed }) => [styles.toolCard, pressed && styles.pressed]}
        >
          <View style={styles.toolCardTop}>
            <View style={[styles.toolIconBox, { backgroundColor: greenBg }]}>
              <PiggyBank size={20} color={greenFg} />
            </View>
            <ChevronRight size={16} color={palette.muted} />
          </View>
          <View style={styles.toolCopy}>
            <Text style={styles.toolTitle} numberOfLines={1}>
              Savings Goals
            </Text>
            <Text style={styles.toolDesc} numberOfLines={2}>
              Targets & milestones
            </Text>
          </View>
        </Pressable>
      </View>
    </View>
  );
}
