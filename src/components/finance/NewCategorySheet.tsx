import { useState } from 'react';
import { TrendingDown, TrendingUp } from 'lucide-react-native';
import { Pressable, Text, TextInput, View } from 'react-native';

import { createCategory } from '../../logic/finance/financeCatalog';
import type { CategoryKind } from '../../logic/finance/financeTypes';
import type { FinanceToolsHubStyles } from '../../styles/financeTools.styles';
import type { ThemeColors } from '../../styles/theme';
import { AppDialog } from '../AppDialog';

const PRESETS: Record<CategoryKind, readonly string[]> = {
  expense: ['Dining', 'Groceries', 'Transport', 'Utilities'],
  income: ['Salary', 'Freelance', 'Bonus', 'Gift'],
};

type Props = {
  visible: boolean;
  styles: FinanceToolsHubStyles;
  palette: ThemeColors;
  isDark: boolean;
  onClose: () => void;
  onSaved: () => void;
};

export function NewCategorySheet({
  visible,
  styles,
  palette,
  isDark,
  onClose,
  onSaved,
}: Props) {
  const [name, setName] = useState('');
  const [kind, setKind] = useState<CategoryKind>('expense');
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  function handleClose() {
    if (saving) return;
    setError(null);
    onClose();
  }

  async function handleSave() {
    if (saving) return;
    setSaving(true);
    setError(null);
    const res = await createCategory({ name, kind });
    setSaving(false);

    if (!res.ok) {
      setError(res.error);
      return;
    }
    setName('');
    setKind('expense');
    setError(null);
    onClose();
    onSaved();
  }

  const expenseFg = isDark ? '#FB7185' : '#BE123C';
  const incomeFg = isDark ? '#4ADE80' : '#15803D';

  return (
    <AppDialog
      visible={visible}
      onClose={handleClose}
      variant="sheet"
      title="New category"
      footer={
        <>
          <Pressable
            accessibilityRole="button"
            disabled={saving}
            onPress={handleClose}
            style={({ pressed }) => [
              styles.btnSecondary,
              pressed && styles.pressed,
            ]}
          >
            <Text style={styles.btnSecondaryText}>Cancel</Text>
          </Pressable>
          <Pressable
            accessibilityRole="button"
            disabled={saving}
            onPress={() => void handleSave()}
            style={({ pressed }) => [
              styles.btnPrimary,
              saving && styles.disabled,
              pressed && styles.pressed,
            ]}
          >
            <Text style={styles.btnPrimaryText}>
              {saving ? 'Saving...' : 'Save category'}
            </Text>
          </Pressable>
        </>
      }
    >
      <View style={styles.sheetBody}>
        <View style={styles.fieldGroup}>
          <Text style={styles.fieldLabel}>Category type</Text>
          <View style={styles.typeToggleRow}>
            <Pressable
              accessibilityRole="button"
              accessibilityState={{ selected: kind === 'expense' }}
              onPress={() => setKind('expense')}
              style={[
                styles.typeCard,
                kind === 'expense' && styles.typeCardExpenseActive,
              ]}
            >
              <TrendingDown
                size={17}
                color={kind === 'expense' ? expenseFg : palette.muted}
              />
              <Text
                style={[
                  styles.typeCardText,
                  kind === 'expense' && { color: expenseFg },
                ]}
              >
                Expense
              </Text>
            </Pressable>
            <Pressable
              accessibilityRole="button"
              accessibilityState={{ selected: kind === 'income' }}
              onPress={() => setKind('income')}
              style={[
                styles.typeCard,
                kind === 'income' && styles.typeCardIncomeActive,
              ]}
            >
              <TrendingUp
                size={17}
                color={kind === 'income' ? incomeFg : palette.muted}
              />
              <Text
                style={[
                  styles.typeCardText,
                  kind === 'income' && { color: incomeFg },
                ]}
              >
                Income
              </Text>
            </Pressable>
          </View>
        </View>

        <View style={styles.fieldGroup}>
          <Text style={styles.fieldLabel}>Category name</Text>
          <TextInput
            value={name}
            onChangeText={(value) => {
              setName(value);
              if (error) setError(null);
            }}
            placeholder={
              kind === 'expense'
                ? 'e.g. Dining, Groceries, Utilities'
                : 'e.g. Salary, Freelance, Bonus'
            }
            placeholderTextColor={palette.muted}
            style={styles.input}
            maxLength={120}
            returnKeyType="done"
            onSubmitEditing={() => void handleSave()}
          />
        </View>

        <View style={styles.fieldGroup}>
          <Text style={styles.fieldLabel}>Quick suggestions</Text>
          <View style={styles.presetRow}>
            {PRESETS[kind].map((preset) => (
              <Pressable
                key={preset}
                accessibilityRole="button"
                onPress={() => {
                  setName(preset);
                  if (error) setError(null);
                }}
                style={({ pressed }) => [
                  styles.presetChip,
                  pressed && styles.pressed,
                ]}
              >
                <Text style={styles.presetChipText}>{preset}</Text>
              </Pressable>
            ))}
          </View>
        </View>

        {error ? (
          <View style={styles.errorBanner}>
            <Text style={styles.errorText}>{error}</Text>
          </View>
        ) : null}
      </View>
    </AppDialog>
  );
}
