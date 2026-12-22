import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import { usePreferences } from '../context/PreferencesContext';
import type { SavingsGoalView } from '../logic/finance/goalsRepository';
import type { useGoals } from '../logic/finance/useGoalsAndReports';
import { scaleFontSize } from '../styles/theme';
import { AppIcon } from './AppIcon';

type GoalsVM = ReturnType<typeof useGoals>;

export type NewGoalSheetProps = {
  visible: boolean;
  vm: GoalsVM;
  onClose: () => void;
  onCreate: () => void;
};

export function NewGoalSheet({ visible, vm, onClose, onCreate }: NewGoalSheetProps) {
  const { palette, isDark, preferences } = usePreferences();
  const fieldBg = isDark ? '#1A1328' : '#F4F0FA';
  const normalizedCurrency = vm.currencyCode.trim().toUpperCase();
  const matchingEnvelopes = vm.envelopes.filter((item) => item.currencyCode === normalizedCurrency);
  const size = (v: number) => scaleFontSize(v, preferences.largeText);
  const canCreate = !vm.busy && vm.name.trim().length > 0;

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <KeyboardAvoidingView
        style={styles.backdrop}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <View style={[styles.sheet, { backgroundColor: palette.surface }]}>
          <View style={[styles.handle, { backgroundColor: palette.border }]} />
          <View style={styles.header}>
            <Text style={[styles.title, { color: palette.text, fontSize: size(18) }]}>
              New savings goal
            </Text>
            <Pressable
              accessibilityRole="button"
              onPress={onClose}
              style={[styles.closeBtn, { backgroundColor: fieldBg }]}
            >
              <AppIcon name="x" size={16} color={palette.muted} />
            </Pressable>
          </View>

          <ScrollView contentContainerStyle={styles.body} keyboardShouldPersistTaps="handled">
            <View style={styles.field}>
              <Text style={[styles.label, { color: palette.muted, fontSize: size(11) }]}>
                GOAL NAME
              </Text>
              <TextInput
                value={vm.name}
                onChangeText={vm.setName}
                placeholder="e.g. Emergency Fund, Laptop"
                placeholderTextColor={palette.muted}
                style={[styles.input, { backgroundColor: fieldBg, color: palette.text, fontSize: size(14) }]}
                maxLength={120}
              />
            </View>

            <View style={styles.row}>
              <View style={[styles.field, styles.currencyCol]}>
                <Text style={[styles.label, { color: palette.muted, fontSize: size(11) }]}>
                  CURRENCY
                </Text>
                <TextInput
                  value={vm.currencyCode}
                  onChangeText={vm.setCurrencyCode}
                  maxLength={3}
                  autoCapitalize="characters"
                  style={[styles.input, { backgroundColor: fieldBg, color: palette.text, fontSize: size(14) }]}
                />
              </View>
              <View style={[styles.field, styles.flex]}>
                <Text style={[styles.label, { color: palette.muted, fontSize: size(11) }]}>
                  TARGET ({normalizedCurrency || 'PHP'})
                </Text>
                <TextInput
                  value={vm.targetAmount}
                  onChangeText={vm.setTargetAmount}
                  placeholder="0.00"
                  placeholderTextColor={palette.muted}
                  keyboardType="decimal-pad"
                  style={[styles.input, styles.numInput, { backgroundColor: fieldBg, color: palette.text, fontSize: size(14) }]}
                />
              </View>
            </View>

            <View style={styles.field}>
              <Text style={[styles.label, { color: palette.muted, fontSize: size(11) }]}>
                TARGET DATE (OPTIONAL)
              </Text>
              <TextInput
                value={vm.targetDate}
                onChangeText={vm.setTargetDate}
                placeholder="YYYY-MM-DD"
                placeholderTextColor={palette.muted}
                maxLength={10}
                style={[styles.input, { backgroundColor: fieldBg, color: palette.text, fontSize: size(14) }]}
              />
            </View>

            {matchingEnvelopes.length > 0 ? (
              <View style={styles.field}>
                <Text style={[styles.label, { color: palette.muted, fontSize: size(11) }]}>
                  LINKED ENVELOPE (OPTIONAL)
                </Text>
                <View style={styles.chips}>
                  {[{ id: '', name: 'None' }, ...matchingEnvelopes].map((env) => {
                    const active = vm.linkedEnvelopeId === env.id;
                    return (
                      <Pressable
                        key={env.id || 'none'}
                        onPress={() => vm.setLinkedEnvelopeId(env.id)}
                        style={[
                          styles.chip,
                          { backgroundColor: active ? '#2B0D4F' : fieldBg },
                        ]}
                      >
                        <Text
                          style={[
                            styles.chipText,
                            { color: active ? '#FFFFFF' : palette.text, fontSize: size(12) },
                          ]}
                        >
                          {env.name}
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>
              </View>
            ) : null}
          </ScrollView>

          <View style={[styles.footer, { borderTopColor: palette.border }]}>
            <Pressable
              onPress={onClose}
              style={[styles.secondaryBtn, { backgroundColor: fieldBg }]}
            >
              <Text style={[styles.secondaryText, { color: palette.text, fontSize: size(14) }]}>
                Cancel
              </Text>
            </Pressable>
            <Pressable
              disabled={!canCreate}
              onPress={onCreate}
              style={[
                styles.primaryBtn,
                { backgroundColor: canCreate ? palette.primary : fieldBg },
              ]}
            >
              <Text
                style={[
                  styles.primaryText,
                  { color: canCreate ? '#FFFFFF' : palette.muted, fontSize: size(14) },
                ]}
              >
                Create goal
              </Text>
            </Pressable>
          </View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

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
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <KeyboardAvoidingView
        style={styles.backdrop}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <View style={[styles.sheet, { backgroundColor: palette.surface }]}>
          <View style={[styles.handle, { backgroundColor: palette.border }]} />
          <View style={styles.header}>
            <Text style={[styles.title, { color: palette.text, fontSize: size(18) }]} numberOfLines={1}>
              {goal?.name ?? 'Update goal'}
            </Text>
            <Pressable
              accessibilityRole="button"
              onPress={onClose}
              style={[styles.closeBtn, { backgroundColor: fieldBg }]}
            >
              <AppIcon name="x" size={16} color={palette.muted} />
            </Pressable>
          </View>

          <View style={styles.body}>
            <View style={styles.field}>
              <Text style={[styles.label, { color: palette.muted, fontSize: size(11) }]}>
                AMOUNT ({goal?.currencyCode ?? 'PHP'})
              </Text>
              <TextInput
                value={vm.moveAmount}
                onChangeText={vm.setMoveAmount}
                placeholder="0.00"
                placeholderTextColor={palette.muted}
                keyboardType="decimal-pad"
                style={[styles.input, styles.numInput, { backgroundColor: fieldBg, color: palette.text, fontSize: size(16) }]}
              />
            </View>
            <View style={styles.field}>
              <Text style={[styles.label, { color: palette.muted, fontSize: size(11) }]}>
                NOTE (OPTIONAL)
              </Text>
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

          <View style={[styles.footer, { borderTopColor: palette.border }]}>
            <Pressable
              disabled={vm.busy}
              onPress={() => onSubmit('withdraw')}
              style={[styles.secondaryBtn, { backgroundColor: fieldBg }]}
            >
              <Text style={[styles.secondaryText, { color: palette.text, fontSize: size(14) }]}>
                Withdraw
              </Text>
            </Pressable>
            <Pressable
              disabled={vm.busy}
              onPress={() => onSubmit('add')}
              style={[styles.primaryBtn, { backgroundColor: '#16A34A' }]}
            >
              <Text style={[styles.primaryText, { color: '#FFFFFF', fontSize: size(14) }]}>
                Add funds
              </Text>
            </Pressable>
          </View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: 'rgba(19, 10, 34, 0.5)', justifyContent: 'flex-end' },
  sheet: { borderTopLeftRadius: 24, borderTopRightRadius: 24, maxHeight: '88%' },
  handle: { alignSelf: 'center', width: 38, height: 4, borderRadius: 2, marginTop: 10, marginBottom: 6 },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 18, paddingVertical: 8 },
  title: { fontWeight: '800', flex: 1 },
  closeBtn: { width: 34, height: 34, borderRadius: 17, alignItems: 'center', justifyContent: 'center' },
  body: { paddingHorizontal: 18, paddingVertical: 10, gap: 14 },
  field: { gap: 6 },
  row: { flexDirection: 'row', gap: 10 },
  currencyCol: { width: 96 },
  flex: { flex: 1 },
  label: { fontWeight: '700', letterSpacing: 0.7 },
  input: { borderRadius: 12, paddingHorizontal: 12, minHeight: 46, fontWeight: '600' },
  numInput: { fontVariant: ['tabular-nums'], fontWeight: '700' },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: { paddingHorizontal: 12, paddingVertical: 8, borderRadius: 10 },
  chipText: { fontWeight: '700' },
  footer: { flexDirection: 'row', gap: 10, paddingHorizontal: 18, paddingVertical: 14, borderTopWidth: StyleSheet.hairlineWidth },
  secondaryBtn: { flex: 1, minHeight: 48, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  secondaryText: { fontWeight: '700' },
  primaryBtn: { flex: 1, minHeight: 48, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  primaryText: { fontWeight: '800' },
});
