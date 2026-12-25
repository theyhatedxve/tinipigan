import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { usePreferences } from '../context/PreferencesContext';
import type { SavingsGoalView } from '../logic/finance/goalsRepository';
import type { useGoals } from '../logic/finance/useGoalsAndReports';
import { scaleFontSize } from '../styles/theme';
import { AppDialog } from './AppDialog';

type GoalsVM = ReturnType<typeof useGoals>;

export type MoveGoalSheetProps = {
  visible: boolean;
  goal?: SavingsGoalView;
  vm: GoalsVM;
  onClose: () => void;
  onSubmit: (mode: 'add' | 'withdraw') => void;
};

export function MoveGoalSheet({
  visible,
  goal,
  vm,
  onClose,
  onSubmit,
}: MoveGoalSheetProps) {
  const { palette, isDark, preferences } = usePreferences();
  const fieldBg = isDark ? '#1A1328' : '#F4F0FA';
  const size = (v: number) => scaleFontSize(v, preferences.largeText);

  return (
    <AppDialog
      visible={visible}
      onClose={onClose}
      variant="sheet"
      title={goal?.name ?? 'Update goal'}
      subtitle={goal ? `Target currency: ${goal.currencyCode}` : undefined}
      footer={
        <>
          <Pressable
            disabled={vm.busy}
            onPress={() => onSubmit('withdraw')}
            style={({ pressed }) => [styles.secondaryBtn, { backgroundColor: fieldBg }, pressed && styles.pressed]}
          >
            <Text style={[styles.secondaryText, { color: palette.text, fontSize: size(14) }]}>Withdraw</Text>
          </Pressable>
          <Pressable
            disabled={vm.busy}
            onPress={() => onSubmit('add')}
            style={({ pressed }) => [styles.primaryBtn, { backgroundColor: '#16A34A' }, pressed && styles.pressed]}
          >
            <Text style={[styles.primaryText, { color: '#FFFFFF', fontSize: size(14) }]}>Add funds</Text>
          </Pressable>
        </>
      }
    >
      <View style={styles.body}>
        <View style={styles.field}>
          <Text style={[styles.label, { color: palette.muted, fontSize: size(12) }]}>
            Amount ({goal?.currencyCode ?? 'PHP'})
          </Text>
          <TextInput
            value={vm.moveAmount}
            onChangeText={vm.setMoveAmount}
            placeholder="0.00"
            placeholderTextColor={palette.muted}
            keyboardType="decimal-pad"
            style={[styles.input, styles.numInput, { backgroundColor: fieldBg, color: palette.text, fontSize: size(18) }]}
          />
        </View>
        <View style={styles.field}>
          <Text style={[styles.label, { color: palette.muted, fontSize: size(12) }]}>Note (optional)</Text>
          <TextInput
            value={vm.moveNote}
            onChangeText={vm.setMoveNote}
            placeholder="e.g. Monthly deposit"
            placeholderTextColor={palette.muted}
            style={[styles.input, { backgroundColor: fieldBg, color: palette.text, fontSize: size(14) }]}
            maxLength={160}
          />
        </View>
      </View>
    </AppDialog>
  );
}

const styles = StyleSheet.create({
  body: { paddingHorizontal: 18, paddingBottom: 14, gap: 14 },
  field: { gap: 6 },
  label: { fontWeight: '700' },
  input: { borderRadius: 14, paddingHorizontal: 14, minHeight: 48, fontWeight: '600' },
  numInput: { fontVariant: ['tabular-nums'], fontWeight: '800' },
  secondaryBtn: { flex: 1, minHeight: 48, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  secondaryText: { fontWeight: '700' },
  primaryBtn: { flex: 1, minHeight: 48, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  primaryText: { fontWeight: '800' },
  pressed: { opacity: 0.74 },
});
