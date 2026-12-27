import { useMemo, useState } from 'react';
import { router } from 'expo-router';
import {
  ChevronRight,
  Plus,
  Search,
  Tag,
  TrendingDown,
  TrendingUp,
  X,
} from 'lucide-react-native';
import { Pressable, Text, TextInput, View } from 'react-native';

import type { FinanceCategory } from '../../logic/finance/financeCatalog';
import type { CategoryKind } from '../../logic/finance/financeTypes';
import type { FinanceToolsHubStyles } from '../../styles/financeTools.styles';
import type { ThemeColors } from '../../styles/theme';

type CategoryFilter = 'all' | CategoryKind;

type Props = {
  styles: FinanceToolsHubStyles;
  palette: ThemeColors;
  isDark: boolean;
  categories: readonly FinanceCategory[];
  onAddCategory: () => void;
};

export function FinanceToolsCategoriesPanel({
  styles,
  palette,
  isDark,
  categories,
  onAddCategory,
}: Props) {
  const [filter, setFilter] = useState<CategoryFilter>('all');
  const [query, setQuery] = useState('');

  const parentNameById = useMemo(() => {
    const map = new Map<string, string>();
    for (const item of categories) map.set(item.id, item.name);
    return map;
  }, [categories]);

  const counts = useMemo(() => {
    let expense = 0;
    let income = 0;
    for (const item of categories) {
      if (item.kind === 'income') income += 1;
      else expense += 1;
    }
    return { all: categories.length, expense, income };
  }, [categories]);

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return categories.filter((category) => {
      if (filter !== 'all' && category.kind !== filter) return false;
      if (!needle) return true;
      const parentName = category.parentId
        ? parentNameById.get(category.parentId)?.toLowerCase() ?? ''
        : '';
      return (
        category.name.toLowerCase().includes(needle) ||
        parentName.includes(needle)
      );
    });
  }, [categories, filter, parentNameById, query]);

  const filterChips: { id: CategoryFilter; label: string; count: number }[] = [
    { id: 'all', label: 'All', count: counts.all },
    { id: 'expense', label: 'Expense', count: counts.expense },
    { id: 'income', label: 'Income', count: counts.income },
  ];

  const hasActiveFilter = filter !== 'all' || query.trim().length > 0;
  const incomeBg = isDark ? '#122B1E' : '#ECFDF3';
  const incomeFg = isDark ? '#4ADE80' : '#15803D';
  const expenseBg = isDark ? '#351420' : '#FFF1F2';
  const expenseFg = isDark ? '#FB7185' : '#BE123C';

  return (
    <View style={styles.panelCard}>
      <View style={styles.panelTop}>
        <View style={styles.panelHeaderRow}>
          <View>
            <Text style={styles.panelTitle}>Categories</Text>
            <Text style={styles.panelMeta}>
              {filtered.length} of {categories.length}
            </Text>
          </View>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Add category"
            onPress={onAddCategory}
            style={({ pressed }) => [styles.addPillBtn, pressed && styles.pressed]}
          >
            <Plus size={15} color="#FFFFFF" />
            <Text style={styles.addPillBtnText}>Add category</Text>
          </Pressable>
        </View>

        {categories.length > 0 ? (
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
                      {chip.label} ({chip.count})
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
                placeholder="Search categories..."
                placeholderTextColor={palette.muted}
                style={styles.searchInput}
                returnKeyType="search"
              />
              {query.length > 0 ? (
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Clear category search"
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

      {categories.length === 0 ? (
        <View style={styles.emptyState}>
          <View style={styles.emptyIconCircle}>
            <Tag size={22} color={palette.primary} />
          </View>
          <Text style={styles.emptyTitle}>No custom categories</Text>
          <Text style={styles.emptyBody}>
            Create custom income and expense categories to organize transactions
            and sharpen your reports.
          </Text>
          <Pressable
            accessibilityRole="button"
            onPress={onAddCategory}
            style={({ pressed }) => [styles.emptyCta, pressed && styles.pressed]}
          >
            <Plus size={16} color="#FFFFFF" />
            <Text style={styles.emptyCtaText}>Add category</Text>
          </Pressable>
        </View>
      ) : filtered.length === 0 ? (
        <View style={styles.emptyState}>
          <Text style={styles.emptyTitle}>No matching categories</Text>
          <Text style={styles.emptyBody}>
            Try another keyword or clear your active filter.
          </Text>
          {hasActiveFilter ? (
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
          ) : null}
        </View>
      ) : (
        filtered.map((category, index) => {
          const isIncome = category.kind === 'income';
          const parentName = category.parentId
            ? parentNameById.get(category.parentId) ?? 'Parent category'
            : null;
          return (
            <Pressable
              key={category.id}
              accessibilityRole="button"
              accessibilityLabel={`Edit ${category.name} ${category.kind} category`}
              onPress={() =>
                router.push({
                  pathname: '/finance/categories/[categoryId]',
                  params: { categoryId: category.id },
                })
              }
              style={({ pressed }) => [
                styles.listRow,
                index > 0 && styles.listDivider,
                pressed && styles.pressed,
              ]}
            >
              <View
                style={[
                  styles.rowIconBox,
                  { backgroundColor: isIncome ? incomeBg : expenseBg },
                ]}
              >
                {isIncome ? (
                  <TrendingUp size={17} color={incomeFg} />
                ) : (
                  <TrendingDown size={17} color={expenseFg} />
                )}
              </View>
              <View style={styles.rowBody}>
                <Text style={styles.rowTitle} numberOfLines={1}>
                  {category.name}
                </Text>
                {parentName ? (
                  <Text style={styles.rowMeta} numberOfLines={1}>
                    Under {parentName}
                  </Text>
                ) : null}
              </View>
              <View style={styles.rowRight}>
                <View
                  style={[
                    styles.kindPill,
                    isIncome ? styles.kindPillIncome : styles.kindPillExpense,
                  ]}
                >
                  <Text
                    style={
                      isIncome
                        ? styles.kindPillTextIncome
                        : styles.kindPillTextExpense
                    }
                  >
                    {isIncome ? 'Income' : 'Expense'}
                  </Text>
                </View>
                <ChevronRight size={16} color={palette.muted} />
              </View>
            </Pressable>
          );
        })
      )}
    </View>
  );
}
