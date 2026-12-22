import { useState } from 'react';
import { router } from 'expo-router';
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AppIcon } from '../components/AppIcon';
import { useAuth } from '../context/AuthContext';
import { usePreferences } from '../context/PreferencesContext';
import {
  DEFAULT_CURRENCY_CODE,
  formatMinorToMoney,
} from '../logic/finance/moneyMath';
import { useGoals } from '../logic/finance/useGoalsAndReports';
import { getFinanceToolsStyles } from '../styles/financeTools.styles';

export function GoalsScreen() {
  const { status } = useAuth();
  return status === 'unlocked' ? <UnlockedGoalsScreen /> : null;
}

function UnlockedGoalsScreen() {
  const goalsState = useGoals();
  const { palette, isDark, preferences } = usePreferences();
  const styles = getFinanceToolsStyles(palette, isDark, preferences.largeText);
  const [newModalOpen, setNewModalOpen] = useState(false);
  const [moveModalOpen, setMoveModalOpen] = useState(false);

  const normalizedCurrency = goalsState.currencyCode.trim().toUpperCase();
  const matchingEnvelopes = goalsState.envelopes.filter(
    (item) => item.currencyCode === normalizedCurrency
  );
  const selectedMoveGoal = goalsState.goals.find(
    (item) => item.id === goalsState.moveGoalId
  );

  const primaryCurrency =
    goalsState.goals[0]?.currencyCode ?? DEFAULT_CURRENCY_CODE;
  const totalSavedMinor = goalsState.goals
    .filter((g) => g.currencyCode === primaryCurrency)
    .reduce((sum, g) => sum + g.savedMinor, 0);
  const totalTargetMinor = goalsState.goals
    .filter((g) => g.currencyCode === primaryCurrency)
    .reduce((sum, g) => sum + g.targetMinor, 0);
  const overallPct =
    totalTargetMinor > 0
      ? Math.min(100, Math.round((totalSavedMinor / totalTargetMinor) * 100))
      : 0;
  const completedCount = goalsState.goals.filter(
    (g) => g.status === 'completed' || g.percentComplete >= 100
  ).length;

  function goBack() {
    if (router.canGoBack()) router.back();
    else router.replace('/finance/tools');
  }

  async function handleCreateGoal() {
    await goalsState.addGoal();
    setNewModalOpen(false);
  }

  async function handleMovement(mode: 'add' | 'withdraw') {
    await goalsState.saveMovement(mode);
    setMoveModalOpen(false);
  }

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'left', 'right']}>
      <View style={styles.header}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Back"
          disabled={goalsState.busy}
          onPress={goBack}
          style={({ pressed }) => [styles.backBtn, pressed && styles.pressed]}
        >
          <AppIcon name="arrow-left" size={20} color={palette.text} />
        </Pressable>
        <View style={styles.headerTitleWrap}>
          <Text accessibilityRole="header" style={styles.title}>
            Savings Goals
          </Text>
          <Text style={styles.subtitle}>
            Track earmarked savings targets & milestones
          </Text>
        </View>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="New savings goal"
          onPress={() => setNewModalOpen(true)}
          style={({ pressed }) => [
            styles.headerPlusBtn,
            pressed && styles.pressed,
          ]}
        >
          <AppIcon name="plus" size={22} color="#FFFFFF" />
        </Pressable>
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Hero Summary */}
        <View style={styles.heroCard}>
          <View style={styles.heroWaveOuter} />
          <View style={styles.heroWaveInner} />

          <View
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 8,
            }}
          >
            <Text style={styles.heroEyebrow}>
              Total earmarked · {primaryCurrency}
            </Text>
            <View
              style={{
                backgroundColor: 'rgba(255, 255, 255, 0.16)',
                paddingHorizontal: 10,
                paddingVertical: 3,
                borderRadius: 999,
              }}
            >
              <Text
                style={{
                  color: '#FFFFFF',
                  fontSize: 11,
                  fontWeight: '800',
                  fontVariant: ['tabular-nums'],
                }}
              >
                {overallPct}% reached
              </Text>
            </View>
          </View>

          <Text style={styles.heroAmount}>
            {formatMinorToMoney(totalSavedMinor, primaryCurrency)}
          </Text>

          <View
            style={{
              height: 6,
              borderRadius: 3,
              backgroundColor: 'rgba(255, 255, 255, 0.16)',
              overflow: 'hidden',
            }}
          >
            <View
              style={{
                height: '100%',
                width: `${overallPct}%`,
                borderRadius: 3,
                backgroundColor: overallPct >= 100 ? '#4ADE80' : '#C084FC',
              }}
            />
          </View>

          <View style={styles.heroStatsRow}>
            <View style={styles.heroStatTile}>
              <Text style={styles.heroStatLabel}>Total target</Text>
              <Text style={styles.heroStatValue} numberOfLines={1}>
                {formatMinorToMoney(totalTargetMinor, primaryCurrency)}
              </Text>
            </View>
            <View style={styles.heroStatTile}>
              <Text style={styles.heroStatLabel}>Goals</Text>
              <Text style={styles.heroStatValue} numberOfLines={1}>
                {goalsState.goals.length} active
                {completedCount > 0 ? ` · ${completedCount} done` : ''}
              </Text>
            </View>
          </View>
        </View>

        {goalsState.busy ? (
          <ActivityIndicator
            accessibilityLabel="Updating savings goals"
            color={palette.primary}
          />
        ) : null}

        {goalsState.error ? (
          <View style={styles.errorBanner}>
            <Text style={styles.errorText}>{goalsState.error}</Text>
          </View>
        ) : null}

        {goalsState.message ? (
          <View style={styles.successBanner}>
            <Text style={styles.successText}>{goalsState.message}</Text>
          </View>
        ) : null}

        <Text style={styles.eyebrow}>Active goals</Text>

        {goalsState.goals.length === 0 ? (
          <View style={styles.panelCard}>
            <View style={styles.emptyState}>
              <View style={styles.emptyIconCircle}>
                <AppIcon name="trending-up" size={24} color={palette.primary} />
              </View>
              <Text style={styles.emptyTitle}>Start your first goal</Text>
              <Text style={styles.emptyBody}>
                Set a target for emergency funds, travel, or big purchases
                without duplicating wallet balances.
              </Text>
              <Pressable
                onPress={() => setNewModalOpen(true)}
                style={({ pressed }) => [
                  styles.emptyCta,
                  pressed && styles.pressed,
                ]}
              >
                <AppIcon name="plus" size={16} color="#FFFFFF" />
                <Text style={styles.emptyCtaText}>New savings goal</Text>
              </Pressable>
            </View>
          </View>
        ) : (
          goalsState.goals.map((goal) => {
            const pct = Math.min(100, Math.max(0, goal.percentComplete));
            const done = goal.status === 'completed' || pct >= 100;
            const remainingMinor = Math.max(0, goal.targetMinor - goal.savedMinor);
            const accentColor = done
              ? isDark
                ? '#4ADE80'
                : '#16A34A'
              : palette.ctaPrimary;
            return (
              <View
                key={goal.id}
                style={[
                  styles.card,
                  { borderLeftWidth: 4, borderLeftColor: accentColor },
                ]}
              >
                <View style={styles.activityTop}>
                  <View
                    style={[
                      styles.cardIconTile,
                      done && {
                        backgroundColor: isDark ? '#122B1E' : '#ECFDF3',
                      },
                    ]}
                  >
                    <AppIcon
                      name={done ? 'check-circle' : 'trending-up'}
                      size={17}
                      color={accentColor}
                    />
                  </View>
                  <View style={{ flex: 1, gap: 2 }}>
                    <Text style={styles.bentoTitle}>{goal.name}</Text>
                    <Text style={styles.rowMeta}>
                      {goal.targetDate
                        ? `Target ${goal.targetDate}`
                        : 'No deadline'}
                      {goal.linkedEnvelopeName
                        ? ` · ${goal.linkedEnvelopeName}`
                        : ''}
                    </Text>
                  </View>
                  <View
                    style={[
                      styles.kindPill,
                      done
                        ? styles.kindPillIncome
                        : { backgroundColor: isDark ? '#2B1B46' : '#F3E8FF' },
                    ]}
                  >
                    <Text
                      style={
                        done
                          ? styles.kindPillTextIncome
                          : {
                              color: palette.primary,
                              fontSize: 12,
                              fontWeight: '800',
                            }
                      }
                    >
                      {done ? 'Reached' : `${goal.percentComplete}%`}
                    </Text>
                  </View>
                </View>

                <View style={styles.progressTrack}>
                  <View
                    style={[
                      done ? styles.progressFillSuccess : styles.progressFill,
                      { width: `${pct}%` },
                    ]}
                  />
                </View>

                <View style={styles.activityTop}>
                  <Text style={styles.rowAmount}>
                    {formatMinorToMoney(goal.savedMinor, goal.currencyCode)}{' '}
                    <Text style={styles.rowMeta}>
                      / {formatMinorToMoney(goal.targetMinor, goal.currencyCode)}
                    </Text>
                  </Text>
                  <Text style={styles.rowMeta}>
                    {done
                      ? 'Goal complete'
                      : `${formatMinorToMoney(remainingMinor, goal.currencyCode)} left`}
                  </Text>
                </View>

                <View style={styles.chipRow}>
                  <Pressable
                    onPress={() => {
                      goalsState.setMoveGoalId(goal.id);
                      setMoveModalOpen(true);
                    }}
                    style={({ pressed }) => [
                      styles.btnPrimary,
                      { flex: 1, height: 40 },
                      pressed && styles.pressed,
                    ]}
                  >
                    <Text style={styles.btnPrimaryText}>Add / Withdraw</Text>
                  </Pressable>
                  <Pressable
                    disabled={goalsState.busy}
                    onPress={() =>
                      Alert.alert(
                        `Archive ${goal.name}?`,
                        'Archived goals keep their history and are hidden from active goals.',
                        [
                          { text: 'Cancel', style: 'cancel' },
                          {
                            text: 'Archive',
                            onPress: () => {
                              void goalsState.archiveGoal(goal.id);
                            },
                          },
                        ]
                      )
                    }
                    style={({ pressed }) => [
                      styles.btnSecondary,
                      { height: 40 },
                      pressed && styles.pressed,
                    ]}
                  >
                    <Text style={styles.btnSecondaryText}>Archive</Text>
                  </Pressable>
                </View>
              </View>
            );
          })
        )}
      </ScrollView>

      {/* New Savings Goal Pop-Up Modal */}
      <Modal
        visible={newModalOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setNewModalOpen(false)}
      >
        <KeyboardAvoidingView
          style={styles.modalBackdrop}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
          <View style={styles.modalCard}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>New savings goal</Text>
              <Pressable onPress={() => setNewModalOpen(false)}>
                <AppIcon name="x" size={18} color={palette.muted} />
              </Pressable>
            </View>

            <ScrollView
              contentContainerStyle={styles.modalBody}
              keyboardShouldPersistTaps="handled"
            >
              <View style={styles.fieldGroup}>
                <Text style={styles.fieldLabel}>Goal name</Text>
                <TextInput
                  value={goalsState.name}
                  onChangeText={goalsState.setName}
                  placeholder="e.g. Emergency Fund, Laptop"
                  placeholderTextColor={palette.muted}
                  style={styles.input}
                  maxLength={120}
                />
              </View>

              <View style={styles.kpiRow}>
                <View style={[styles.fieldGroup, { width: 96 }]}>
                  <Text style={styles.fieldLabel}>Currency</Text>
                  <TextInput
                    value={goalsState.currencyCode}
                    onChangeText={goalsState.setCurrencyCode}
                    maxLength={3}
                    autoCapitalize="characters"
                    style={styles.input}
                  />
                </View>
                <View style={[styles.fieldGroup, { flex: 1 }]}>
                  <Text style={styles.fieldLabel}>
                    Target ({normalizedCurrency || 'PHP'})
                  </Text>
                  <TextInput
                    value={goalsState.targetAmount}
                    onChangeText={goalsState.setTargetAmount}
                    placeholder="0.00"
                    placeholderTextColor={palette.muted}
                    keyboardType="decimal-pad"
                    style={styles.input}
                  />
                </View>
              </View>

              <View style={styles.fieldGroup}>
                <Text style={styles.fieldLabel}>
                  Target date (YYYY-MM-DD, optional)
                </Text>
                <TextInput
                  value={goalsState.targetDate}
                  onChangeText={goalsState.setTargetDate}
                  placeholder="2027-06-30"
                  placeholderTextColor={palette.muted}
                  maxLength={10}
                  style={styles.input}
                />
              </View>

              {matchingEnvelopes.length > 0 ? (
                <View style={styles.fieldGroup}>
                  <Text style={styles.fieldLabel}>
                    Linked envelope (optional)
                  </Text>
                  <View style={styles.chipRow}>
                    {[{ id: '', name: 'None' }, ...matchingEnvelopes].map(
                      (env) => {
                        const active = goalsState.linkedEnvelopeId === env.id;
                        return (
                          <Pressable
                            key={env.id || 'none'}
                            onPress={() =>
                              goalsState.setLinkedEnvelopeId(env.id)
                            }
                            style={[styles.chip, active && styles.chipActive]}
                          >
                            <Text
                              style={[
                                styles.chipText,
                                active && styles.chipTextActive,
                              ]}
                            >
                              {env.name}
                            </Text>
                          </Pressable>
                        );
                      }
                    )}
                  </View>
                </View>
              ) : null}
            </ScrollView>

            <View style={styles.modalFooter}>
              <Pressable
                onPress={() => setNewModalOpen(false)}
                style={({ pressed }) => [
                  styles.btnSecondary,
                  pressed && styles.pressed,
                ]}
              >
                <Text style={styles.btnSecondaryText}>Cancel</Text>
              </Pressable>
              <Pressable
                disabled={goalsState.busy || !goalsState.name.trim()}
                onPress={() => void handleCreateGoal()}
                style={({ pressed }) => [
                  styles.btnPrimary,
                  pressed && styles.pressed,
                  (goalsState.busy || !goalsState.name.trim()) &&
                    styles.disabled,
                ]}
              >
                <Text style={styles.btnPrimaryText}>Create goal</Text>
              </Pressable>
            </View>
          </View>
        </KeyboardAvoidingView>
      </Modal>

      {/* Update Goal Progress Pop-Up Modal */}
      <Modal
        visible={moveModalOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setMoveModalOpen(false)}
      >
        <KeyboardAvoidingView
          style={styles.modalBackdrop}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
          <View style={styles.modalCard}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>
                {selectedMoveGoal?.name ?? 'Update goal'}
              </Text>
              <Pressable onPress={() => setMoveModalOpen(false)}>
                <AppIcon name="x" size={18} color={palette.muted} />
              </Pressable>
            </View>

            <View style={styles.modalBody}>
              <View style={styles.fieldGroup}>
                <Text style={styles.fieldLabel}>
                  Amount ({selectedMoveGoal?.currencyCode ?? 'PHP'})
                </Text>
                <TextInput
                  value={goalsState.moveAmount}
                  onChangeText={goalsState.setMoveAmount}
                  placeholder="0.00"
                  placeholderTextColor={palette.muted}
                  keyboardType="decimal-pad"
                  style={styles.input}
                />
              </View>

              <View style={styles.fieldGroup}>
                <Text style={styles.fieldLabel}>Note (optional)</Text>
                <TextInput
                  value={goalsState.moveNote}
                  onChangeText={goalsState.setMoveNote}
                  placeholder="e.g. Monthly deposit"
                  placeholderTextColor={palette.muted}
                  style={styles.input}
                  maxLength={160}
                />
              </View>
            </View>

            <View style={styles.modalFooter}>
              <Pressable
                disabled={goalsState.busy}
                onPress={() => void handleMovement('withdraw')}
                style={({ pressed }) => [
                  styles.btnSecondary,
                  pressed && styles.pressed,
                ]}
              >
                <Text style={styles.btnSecondaryText}>Withdraw</Text>
              </Pressable>
              <Pressable
                disabled={goalsState.busy}
                onPress={() => void handleMovement('add')}
                style={({ pressed }) => [
                  styles.btnPrimary,
                  pressed && styles.pressed,
                ]}
              >
                <Text style={styles.btnPrimaryText}>Add funds</Text>
              </Pressable>
            </View>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </SafeAreaView>
  );
}
