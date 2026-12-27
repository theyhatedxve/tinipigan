import { useMemo, useState } from 'react';
import {
  ArrowDownLeft,
  ArrowLeftRight,
  ArrowUpRight,
  Clock,
  RotateCcw,
  Search,
  SlidersHorizontal,
  X,
} from 'lucide-react-native';
import { Alert, Pressable, Text, TextInput, View } from 'react-native';

import type { FinanceActivity } from '../../logic/finance/financeActivity';
import type { TransactionType } from '../../logic/finance/financeTypes';
import { formatMinorToMoney } from '../../logic/finance/moneyMath';
import { localDateLabel } from '../../logic/finance/useFinance';
import type { FinanceToolsHubStyles } from '../../styles/financeTools.styles';
import type { ThemeColors } from '../../styles/theme';

type ActivityFilter = 'all' | TransactionType;

const ACTIVITY_LABEL: Record<TransactionType, string> = {
  income: 'Income',
  expense: 'Expense',
  transfer: 'Transfer',
  adjustment: 'Adjustment',
};

type Props = {
  styles: FinanceToolsHubStyles;
  palette: ThemeColors;
  isDark: boolean;
  activity: readonly FinanceActivity[];
  busy: boolean;
  hasMore: boolean;
  onLoadMore: () => void;
  onReverse: (id: string) => void;
};

export function FinanceToolsActivityPanel({
  styles,
  palette,
  isDark,
  activity,
  busy,
  hasMore,
  onLoadMore,
  onReverse,
}: Props) {
  const [filter, setFilter] = useState<ActivityFilter>('all');
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return activity.filter((entry) => {
      if (filter !== 'all' && entry.kind !== filter) return false;
      if (!needle) return true;
      const hay = [
        ACTIVITY_LABEL[entry.kind],
        entry.wallet,
        entry.destinationWallet ?? '',
        entry.category ?? '',
        entry.envelope ?? '',
        entry.memo ?? '',
      ]
        .join(' ')
        .toLowerCase();
      return hay.includes(needle);
    });
  }, [activity, filter, query]);

  const hasAdjustments = useMemo(
    () => activity.some((entry) => entry.kind === 'adjustment'),
    [activity]
  );

  const filterChips: { id: ActivityFilter; label: string }[] = [
    { id: 'all', label: 'All' },
    { id: 'expense', label: 'Expense' },
    { id: 'income', label: 'Income' },
    { id: 'transfer', label: 'Transfer' },
    ...(hasAdjustments
      ? [{ id: 'adjustment' as const, label: 'Adjustment' }]
      : []),
  ];

  const hasActiveFilter = filter !== 'all' || query.trim().length > 0;

  function confirmReverse(entryId: string) {
    Alert.alert(
      'Reverse this transaction?',
      'This adds a reversal and keeps the original in your history.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Reverse',
          style: 'destructive',
          onPress: () => onReverse(entryId),
        },
      ]
    );
  }

  function visualFor(entry: FinanceActivity) {
    if (entry.kind === 'income') {
      return {
        bg: isDark ? '#122B1E' : '#ECFDF3',
        fg: isDark ? '#4ADE80' : '#15803D',
        prefix: '+',
        Icon: ArrowDownLeft,
      };
    }
    if (entry.kind === 'expense') {
      return {
        bg: isDark ? '#351420' : '#FFF1F2',
        fg: isDark ? '#FB7185' : '#BE123C',
        prefix: '-',
        Icon: ArrowUpRight,
      };
    }
    if (entry.kind === 'transfer') {
      return {
        bg: isDark ? '#172554' : '#EFF6FF',
        fg: isDark ? '#60A5FA' : '#2563EB',
        prefix: '',
        Icon: ArrowLeftRight,
      };
    }
    return {
      bg: isDark ? '#2B1B46' : '#F3E8FF',
      fg: palette.primary,
      prefix: '',
      Icon: SlidersHorizontal,
    };
  }

  return (
    <View style={styles.panelCard}>
      <View style={styles.panelTop}>
        <View style={styles.panelHeaderRow}>
          <Text style={styles.panelTitle}>Recent activity</Text>
          <Text style={styles.panelMeta}>
            {hasActiveFilter
              ? `${filtered.length} of ${activity.length}`
              : `${activity.length} shown`}
          </Text>
        </View>

        {activity.length > 0 ? (
          <>
            <View style={styles.filterRow}>
              {filterChips.map((chip) => {
                const active = filter === chip.id;
                return (
                  <Pressable
                    key={chip.id}
                    accessibilityRole="button"
                    accessibilityState={{ selected: active }}
                    onPress={() => setFilter(chip.id)}
                    style={[
                      styles.filterChip,
                      active && styles.filterChipActive,
                    ]}
                  >
                    <Text
                      style={[
                        styles.filterChipText,
                        active && styles.filterChipTextActive,
                      ]}
                    >
                      {chip.label}
                    </Text>
                  </Pressable>
                );
              })}
            </View>

            <View style={styles.searchWrap}>
              <Search size={15} color={palette.muted} />
              <TextInput
                value={query}
                onChangeText={setQuery}
                placeholder="Search wallet, category, or memo..."
                placeholderTextColor={palette.muted}
                style={styles.searchInput}
                returnKeyType="search"
              />
              {query.length > 0 ? (
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Clear activity search"
                  onPress={() => setQuery('')}
                  style={styles.clearSearchBtn}
                >
                  <X size={14} color={palette.muted} />
                </Pressable>
              ) : null}
            </View>
          </>
        ) : null}
      </View>

      {activity.length === 0 ? (
        <View style={styles.emptyState}>
          <View style={styles.emptyIconCircle}>
            <Clock size={22} color={palette.primary} />
          </View>
          <Text style={styles.emptyTitle}>No ledger activity yet</Text>
          <Text style={styles.emptyBody}>
            Income, expenses, and transfers will appear here once logged.
          </Text>
        </View>
      ) : filtered.length === 0 ? (
        <View style={styles.emptyState}>
          <Text style={styles.emptyTitle}>No matching transactions</Text>
          <Text style={styles.emptyBody}>
            Adjust your filter or search query to see other ledger entries.
          </Text>
          <Pressable
            accessibilityRole="button"
            onPress={() => {
              setFilter('all');
              setQuery('');
            }}
            style={({ pressed }) => [
              styles.btnSecondary,
              pressed && styles.pressed,
            ]}
          >
            <Text style={styles.btnSecondaryText}>Clear filters</Text>
          </Pressable>
        </View>
      ) : (
        <>
          {filtered.map((entry, index) => {
            const visual = visualFor(entry);
            const Icon = visual.Icon;
            const isReversal = entry.sourceKind === 'reversal';
            const headline = isReversal
              ? `${ACTIVITY_LABEL[entry.kind]} reversal`
              : entry.destinationWallet
                ? `${entry.wallet} to ${entry.destinationWallet}`
                : entry.category ?? ACTIVITY_LABEL[entry.kind];
            const metaParts = [
              entry.destinationWallet ? ACTIVITY_LABEL[entry.kind] : entry.wallet,
              entry.envelope,
              localDateLabel(new Date(entry.occurredAt)),
            ].filter(Boolean);
            const amountColor =
              entry.kind === 'income'
                ? visual.fg
                : entry.kind === 'expense'
                  ? palette.text
                  : visual.fg;

            return (
              <View
                key={entry.id}
                style={[styles.activityRow, index > 0 && styles.listDivider]}
              >
                <View style={styles.activityMain}>
                  <View
                    style={[styles.rowIconBox, { backgroundColor: visual.bg }]}
                  >
                    <Icon size={17} color={visual.fg} />
                  </View>
                  <View style={styles.rowBody}>
                    <View style={styles.activityHeaderRow}>
                      <Text style={styles.rowTitle} numberOfLines={1}>
                        {headline}
                      </Text>
                      <Text
                        style={[styles.activityAmount, { color: amountColor }]}
                      >
                        {isReversal ? '' : visual.prefix}
                        {formatMinorToMoney(
                          entry.amountMinor,
                          entry.currencyCode
                        )}
                      </Text>
                    </View>
                    <Text style={styles.rowMeta} numberOfLines={2}>
                      {metaParts.join(' · ')}
                    </Text>
                    {entry.memo ? (
                      <Text style={styles.activityMemo} numberOfLines={2}>
                        {entry.memo}
                      </Text>
                    ) : null}
                  </View>
                </View>

                {entry.reversed || !isReversal ? (
                  <View style={styles.activityFooterRow}>
                    {entry.reversed ? (
                      <View style={styles.statusBadge}>
                        <Text style={styles.statusBadgeText}>Reversed</Text>
                      </View>
                    ) : (
                      <Pressable
                        accessibilityRole="button"
                        accessibilityLabel={`Reverse ${headline} transaction`}
                        disabled={busy}
                        onPress={() => confirmReverse(entry.id)}
                        style={({ pressed }) => [
                          styles.reverseBtn,
                          busy && styles.disabled,
                          pressed && styles.pressed,
                        ]}
                      >
                        <RotateCcw size={12} color={palette.primary} />
                        <Text style={styles.reverseBtnText}>
                          Reverse transaction
                        </Text>
                      </Pressable>
                    )}
                  </View>
                ) : null}
              </View>
            );
          })}

          {hasMore ? (
            <Pressable
              accessibilityRole="button"
              onPress={onLoadMore}
              style={({ pressed }) => [
                styles.loadMoreBtn,
                pressed && styles.pressed,
              ]}
            >
              <Text style={styles.loadMoreText}>Load more activity</Text>
            </Pressable>
          ) : null}
        </>
      )}
    </View>
  );
}
