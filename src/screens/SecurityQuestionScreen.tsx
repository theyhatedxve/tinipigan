import { useEffect, useRef, useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AppIcon } from '../components/AppIcon';
import { SecurityQuestionDropdown } from '../components/SecurityQuestionDropdown';
import { usePreferences } from '../context/PreferencesContext';
import { MIN_PASSWORD_LENGTH } from '../logic/auth/authService';
import {
  MIN_QUESTIONS,
  validateQuestions,
  readSecurityQuestions,
  updateRecovery,
  type SecurityQuestion,
} from '../logic/auth/passwordRecovery';
import { getSetupAuthStyles } from '../styles/auth.styles';

type Props = {
  setup?: (questions: SecurityQuestion[]) => Promise<void>;
  busy?: boolean;
  setupError?: string | null;
  onBack: (message?: string) => void;
};

export function SecurityQuestionScreen({ setup, busy, setupError, onBack }: Props) {
  const { palette, isDark, preferences } = usePreferences();
  const styles = getSetupAuthStyles(palette, isDark, preferences.largeText);
  const [saved, setSaved] = useState<string[] | undefined>(setup ? [] : undefined);
  const [upgrading, setUpgrading] = useState(false);
  const [selected, setSelected] = useState<string[]>([]);
  const [answers, setAnswers] = useState<string[]>([]);
  const [checks, setChecks] = useState<string[]>([]);
  const [confirm, setConfirm] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const submitting = useRef(false);
  const disabled = saving || busy;
  const resetting = Boolean(saved?.length) && !upgrading;
  const questions = resetting ? saved ?? [] : selected;

  function toggleQuestion(question: string) {
    const index = selected.indexOf(question);
    if (index < 0) {
      setSelected([...selected, question]);
      setAnswers([...answers, '']);
      setChecks([...checks, '']);
    } else {
      setSelected(selected.filter((_, i) => i !== index));
      setAnswers(answers.filter((_, i) => i !== index));
      setChecks(checks.filter((_, i) => i !== index));
    }
    setError('');
  }

  function toggleUpgrade() {
    setUpgrading(!upgrading);
    setSelected([]);
    setAnswers([]);
    setChecks([]);
    setConfirm('');
    setPassword('');
    setError('');
  }

  useEffect(() => {
    if (setup) return;
    let active = true;
    readSecurityQuestions()
      .then((value) => {
        if (active) setSaved(value);
      })
      .catch(() => {
        if (active) setError('Could not read recovery settings. Go back and try again.');
      });
    return () => { active = false; };
  }, [setup]);

  async function submit() {
    if (submitting.current || disabled || saved === undefined) return;
    setError('');
    const input = questions.map((question, i) => ({ question, answer: answers[i] ?? '' }));
    if (!setup && !password) return setError('Enter your master password.');
    if (resetting) {
      if (input.some(item => !item.answer.trim())) return setError('Answer every question.');
      if (password.length < MIN_PASSWORD_LENGTH) {
        return setError(`Use at least ${MIN_PASSWORD_LENGTH} characters for your password.`);
      }
      if (password !== confirm) return setError('Passwords do not match.');
    } else {
      const issue = validateQuestions(input);
      if (issue) return setError(issue);
      const mismatch = input.findIndex((item, i) => item.answer.trim() !== checks[i]?.trim());
      if (mismatch >= 0) return setError(`Check your confirmation for question ${mismatch + 1}.`);
    }

    submitting.current = true;
    setSaving(true);
    try {
      if (setup) {
        await setup(input);
        return;
      }
      const result = await updateRecovery(
        resetting
          ? { mode: 'reset', password, answers }
          : { mode: 'enroll', password, input }
      );
      if (!result.ok) {
        setError(result.error);
        return;
      }
      onBack(resetting
        ? 'Password reset. Unlock with your new master password.'
        : 'Security questions saved. Unlock with your master password.');
    } catch {
      setError('Could not save changes. Please try again.');
    } finally {
      submitting.current = false;
      setSaving(false);
    }
  }

  function field(label: string, value: string, change: (text: string) => void) {
    return (
      <View>
        <Text style={styles.label}>{label}</Text>
        <TextInput
          accessibilityLabel={label}
          style={styles.input}
          autoCapitalize="none"
          autoCorrect={false}
          autoComplete="off"
          secureTextEntry
          editable={!disabled}
          value={value}
          onChangeText={change}
        />
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView
        style={styles.keyboardWrap}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView contentContainerStyle={styles.scrollContent} keyboardShouldPersistTaps="handled">
          <View style={styles.stepHeader}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={setup ? 'Back to password setup' : 'Back to unlock'}
              disabled={disabled}
              onPress={() => onBack()}
              style={styles.stepBackBtn}
            >
              <AppIcon name="arrow-left" size={18} color={palette.text} />
            </Pressable>
            {setup ? (
              <View style={styles.stepTrackRow}>
                {[1, 2, 3].map(step => (
                  <View key={step} style={[styles.stepSegment, styles.stepSegmentActive]} />
                ))}
              </View>
            ) : null}
            <Text style={styles.stepBadge}>{setup ? 'Step 3 of 3' : 'Password recovery'}</Text>
          </View>

          <View style={styles.formCard}>
            <AppIcon name="shield-check" size={32} color={palette.primary} />
            <Text accessibilityRole="header" style={styles.sectionHeading}>
              {saved === undefined ? 'Password recovery' : resetting
                ? 'Reset master password' : 'Choose security questions'}
            </Text>
            {saved === undefined ? (
              <Text style={styles.sectionSubtitle}>{error || 'Loading recovery settings...'}</Text>
            ) : (
              <>
                {saved.length === 1 ? (
                  <Pressable
                    accessibilityRole="button"
                    disabled={disabled}
                    onPress={toggleUpgrade}
                    style={[styles.secondaryChipBtn, { minHeight: 48 }]}
                  >
                    <Text style={styles.secondaryChipText}>
                      {upgrading ? 'Back to password reset' : 'Upgrade with current password'}
                    </Text>
                  </Pressable>
                ) : null}
                {resetting ? (
                  <Text style={styles.sectionSubtitle}>
                    Answer every question to reset your password. Answers are case-sensitive.
                  </Text>
                ) : (
                  <>
                    {!setup ? (
                      <>
                        <Text style={styles.sectionSubtitle}>
                          {upgrading
                            ? 'Verify your password to replace your old question.'
                            : 'No questions were saved. You need your current password to add them.'}
                        </Text>
                        {field('Current master password', password, setPassword)}
                      </>
                    ) : null}
                    <Text style={styles.sectionSubtitle}>
                      Choose at least {MIN_QUESTIONS}. You will need every answer to reset your password.
                      Use private answers that others cannot guess from public information.
                    </Text>
                    <SecurityQuestionDropdown
                      selected={selected}
                      disabled={disabled}
                      onToggle={toggleQuestion}
                    />
                    <Text style={styles.helperText}>
                      Use different, case-sensitive answers totaling at least 12 characters.
                    </Text>
                  </>
                )}
                {questions.map((question, i) => (
                  <View key={question} style={{ gap: 10 }}>
                    {field(`${i + 1}. ${question}`, answers[i] ?? '', value => {
                      const next = [...answers];
                      next[i] = value;
                      setAnswers(next);
                    })}
                    {!resetting ? field(`Confirm answer ${i + 1}`, checks[i] ?? '', value => {
                      const next = [...checks];
                      next[i] = value;
                      setChecks(next);
                    }) : null}
                  </View>
                ))}
                {resetting ? field('New master password', password, setPassword) : null}
                {resetting ? field('Confirm new password', confirm, setConfirm) : null}
                {error || setupError ? (
                  <Text accessibilityRole="alert" style={styles.fieldErrorText}>
                    {error || setupError}
                  </Text>
                ) : null}
                <Pressable
                  accessibilityRole="button"
                  disabled={disabled}
                  onPress={() => void submit()}
                  style={[styles.primaryButton, disabled && styles.primaryButtonDisabled]}
                >
                  <Text style={styles.primaryButtonLabel}>
                    {disabled ? 'Please wait...' : setup ? 'Create encrypted space'
                      : resetting ? 'Reset master password' : 'Save security questions'}
                  </Text>
                </Pressable>
              </>
            )}
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
