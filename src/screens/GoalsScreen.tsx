import { router } from 'expo-router';
import {
  ActivityIndicator,
  Alert,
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
import { formatMinorToMoney } from '../logic/finance/moneyMath';
import { useGoals } from '../logic/finance/useGoalsAndReports';
import { getFinanceStyles } from '../styles/finance.styles';

type Styles = ReturnType<typeof getFinanceStyles>;

function Button({
  styles,
  title,
  onPress,
  disabled = false,
  primary = false,
}: {
  styles: Styles;
  title: string;
  onPress: () => void;
  disabled?: boolean;
  primary?: boolean;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        primary ? styles.primary : styles.action,
        pressed && styles.pressed,
        disabled && styles.disabled,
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

function Choices<T extends string>({
  styles,
  label,
  items,
  value,
  onChange,
  disabled,
}: {
  styles: Styles;
  label: string;
  items: readonly { id: T; name: string }[];
  value: T | '';
  onChange: (id: T) => void;
  disabled: boolean;
}) {
  return (
    <View style={styles.field}>
      <Text style={styles.label}>{label}</Text>
      <View style={styles.choices}>
        {items.map((item) => (
          <Pressable
            key={item.id}
            accessibilityRole="radio"
            accessibilityState={{ checked: value === item.id, disabled }}
            disabled={disabled}
            onPress={() => onChange(item.id)}
            style={[
              styles.choice,
              value === item.id && styles.selected,
              disabled && styles.disabled,
            ]}
          >
            <Text style={styles.actionLabel}>{item.name}</Text>
          </Pressable>
        ))}
      </View>
    </View>
  );
}

export function GoalsScreen() {
  const { status } = useAuth();
  return status === 'unlocked' ? <UnlockedGoalsScreen /> : null;
}

function UnlockedGoalsScreen() {
  const goalsState = useGoals();
  const { palette, preferences } = usePreferences();
  const styles = getFinanceStyles(palette, preferences.largeText);
  const normalizedCurrency = goalsState.currencyCode.trim().toUpperCase();
  const matchingEnvelopes = goalsState.envelopes.filter(
    (item) => item.currencyCode === normalizedCurrency
  );
  const selectedMoveGoal = goalsState.goals.find(
    (item) => item.id === goalsState.moveGoalId
  );

  function goBack() {
    if (router.canGoBack()) router.back();
    else router.replace('/finance');
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.header}>
        <Button
          styles={styles}
          title="Back"
          onPress={goBack}
          disabled={goalsState.busy}
        />
        <Text accessibilityRole="header" style={styles.title}>
          Savings goals
        </Text>
      </View>

      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
      >
        <Text style={styles.muted}>
          Goals track earmarked progress without duplicating wallet balances.
        </Text>

        {goalsState.busy ? (
          <ActivityIndicator
            accessibilityLabel="Updating savings goals"
            color={palette.primary}
          />
        ) : null}

        {goalsState.error ? (
          <Text accessibilityRole="alert" style={styles.error}>
            {goalsState.error}
          </Text>
        ) : null}

        {goalsState.message ? (
          <Text accessibilityLiveRegion="polite" style={styles.muted}>
            {goalsState.message}
          </Text>
        ) : null}

        <View style={styles.section}>
          <Text accessibilityRole="header" style={styles.sectionHeading}>
            Active goals
          </Text>
          {goalsState.goals.length === 0 ? (
            <Text style={styles.muted}>Create a savings goal below.</Text>
          ) : (
            <View style={styles.group}>
              {goalsState.goals.map((goal, index) => (
                <View
                  key={goal.id}
                  style={[styles.row, index > 0 && styles.dividedRow]}
                >
                  <View style={styles.rowTop}>
                    <Text style={styles.rowTitle}>{goal.name}</Text>
                    <Text style={styles.amount}>{goal.percentComplete}%</Text>
                  </View>
                  <Text style={styles.muted}>
                    Saved {formatMinorToMoney(goal.savedMinor, goal.currencyCode)} of{' '}
                    {formatMinorToMoney(goal.targetMinor, goal.currencyCode)}
                  </Text>
                  <Text style={styles.muted}>
                    {goal.status === 'completed'
                      ? 'Goal reached'
                      : `Remaining ${formatMinorToMoney(goal.remainingMinor, goal.currencyCode)}`}
                    {goal.targetDate ? ` · Target ${goal.targetDate}` : ''}
                    {goal.linkedEnvelopeName ? ` · ${goal.linkedEnvelopeName}` : ''}
                  </Text>
                  <Button
                    styles={styles}
                    title="Archive goal"
                    disabled={goalsState.busy}
                    onPress={() => {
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
                      );
                    }}
                  />
                </View>
              ))}
            </View>
          )}
        </View>

        {goalsState.goals.length > 0 ? (
          <View style={styles.form}>
            <Text accessibilityRole="header" style={styles.sectionHeading}>
              Update goal progress
            </Text>
            <Choices
              styles={styles}
              label="Goal"
              items={goalsState.goals}
              value={goalsState.moveGoalId}
              onChange={goalsState.setMoveGoalId}
              disabled={goalsState.busy}
            />
            <Field
              styles={styles}
              label={
                selectedMoveGoal
                  ? `Amount (${selectedMoveGoal.currencyCode})`
                  : 'Amount'
              }
              value={goalsState.moveAmount}
              onChangeText={goalsState.setMoveAmount}
              keyboardType="decimal-pad"
              maxLength={22}
              editable={!goalsState.busy}
            />
            <Field
              styles={styles}
              label="Note (optional)"
              value={goalsState.moveNote}
              onChangeText={goalsState.setMoveNote}
              maxLength={160}
              editable={!goalsState.busy}
            />
            <View style={styles.choices}>
              <Button
                styles={styles}
                title="Add contribution"
                primary
                disabled={goalsState.busy || !goalsState.moveGoalId}
                onPress={() => {
                  void goalsState.saveMovement('add');
                }}
              />
              <Button
                styles={styles}
                title="Withdraw"
                disabled={goalsState.busy || !goalsState.moveGoalId}
                onPress={() => {
                  void goalsState.saveMovement('withdraw');
                }}
              />
            </View>
          </View>
        ) : null}

        <View style={styles.form}>
          <Text accessibilityRole="header" style={styles.sectionHeading}>
            New savings goal
          </Text>
          <Field
            styles={styles}
            label="Goal name"
            value={goalsState.name}
            onChangeText={goalsState.setName}
            maxLength={120}
            editable={!goalsState.busy}
          />
          <Field
            styles={styles}
            label="Currency code"
            value={goalsState.currencyCode}
            onChangeText={goalsState.setCurrencyCode}
            maxLength={3}
            autoCapitalize="characters"
            autoCorrect={false}
            editable={!goalsState.busy}
          />
          <Field
            styles={styles}
            label={`Target amount (${normalizedCurrency || 'PHP'})`}
            value={goalsState.targetAmount}
            onChangeText={goalsState.setTargetAmount}
            keyboardType="decimal-pad"
            maxLength={22}
            editable={!goalsState.busy}
          />
          <Field
            styles={styles}
            label="Target date (YYYY-MM-DD, optional)"
            value={goalsState.targetDate}
            onChangeText={goalsState.setTargetDate}
            keyboardType="numbers-and-punctuation"
            maxLength={10}
            editable={!goalsState.busy}
          />
          {matchingEnvelopes.length > 0 ? (
            <Choices
              styles={styles}
              label="Linked envelope (optional)"
              items={[{ id: '', name: 'None' }, ...matchingEnvelopes]}
              value={goalsState.linkedEnvelopeId}
              onChange={goalsState.setLinkedEnvelopeId}
              disabled={goalsState.busy}
            />
          ) : null}
          <Button
            styles={styles}
            title="Create savings goal"
            primary
            disabled={goalsState.busy || !goalsState.name.trim()}
            onPress={() => {
              void goalsState.addGoal();
            }}
          />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
