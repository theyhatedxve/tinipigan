import { useEffect, useMemo, useRef, useState } from 'react';
import { ActivityIndicator, Pressable, Text, View } from 'react-native';

import { AppIcon } from '../components/AppIcon';
import { OnboardingShell } from '../components/OnboardingShell';
import { SecretField, SecurityAnswerFields } from '../components/SecurityAnswerFields';
import { SecurityQuestionStepFlow } from '../components/SecurityQuestionStepFlow';
import { usePreferences } from '../context/PreferencesContext';
import { MIN_PASSWORD_LENGTH } from '../logic/auth/authService';
import {
  clearPrescannedAnswers, MIN_QUESTIONS, prescanSecurityAnswer, readSecurityQuestions,
  updateRecovery, validateQuestions, verifyMasterPasswordForRecovery, type SecurityQuestion,
} from '../logic/auth/passwordRecovery';
import { cancelPrewarmedSetup, prewarmSetup } from '../logic/auth/setupPrewarm';
import { getOnboardingStyles } from '../styles/onboarding.styles';

type Props = {
  setup?: (questions: SecurityQuestion[] | null) => Promise<void>;
  setupPassword?: string;
  busy?: boolean;
  setupError?: string | null;
  onBack: (message?: string) => void;
};

export function SecurityQuestionScreen({ setup, setupPassword, busy, setupError, onBack }: Props) {
  const { palette, isDark, preferences } = usePreferences();
  const styles = useMemo(
    () => getOnboardingStyles(palette, isDark, preferences.largeText),
    [palette, isDark, preferences.largeText]
  );

  const [saved, setSaved] = useState<string[] | undefined>(
    setup ? [] : undefined
  );
  const [upgrading, setUpgrading] = useState(false);
  const [step, setStep] = useState(0);
  const [selected, setSelected] = useState<string[]>(['', '', '']);
  const [answers, setAnswers] = useState<string[]>(['', '', '']);
  const [checks, setChecks] = useState<string[]>(['', '', '']);
  const [verifiedSteps, setVerifiedSteps] = useState<boolean[]>([false, false, false]);
  const [confirm, setConfirm] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const submitting = useRef(false);
  const verifiedKeyRef = useRef<{ password: string; key: string } | null>(null);

  const disabled = Boolean(saving || busy);
  const resetting = Boolean(saved?.length) && !upgrading;
  const questions = resetting ? (saved ?? []) : selected;

  useEffect(() => () => {
    verifiedKeyRef.current = null;
    clearPrescannedAnswers();
    void cancelPrewarmedSetup();
  }, []);

  useEffect(() => {
    if (setup) return;
    let active = true;
    readSecurityQuestions()
      .then((value) => { if (active) setSaved(value); })
      .catch(() => { if (active) setError('Could not read recovery settings. Go back and try again.'); });
    return () => { active = false; };
  }, [setup]);

  function resetWizard() {
    setStep(0); setSelected(['', '', '']); setAnswers(['', '', '']);
    setChecks(['', '', '']); setVerifiedSteps([false, false, false]);
    setConfirm(''); setPassword(''); setError(''); verifiedKeyRef.current = null;
  }

  function updateAnswerAt(idx: number, val: string) {
    setAnswers((prev) => prev.map((a, i) => (i === idx ? val : a)));
    setVerifiedSteps((prev) => prev.map((v, i) => (i === idx ? false : v)));
    setError('');
  }

  function updateCheckAt(idx: number, val: string) {
    setChecks((prev) => prev.map((c, i) => (i === idx ? val : c)));
    setVerifiedSteps((prev) => prev.map((v, i) => (i === idx ? false : v)));
    setError('');
  }

  async function ensureMasterPasswordVerified(): Promise<string | null> {
    if (setup) return null;
    if (verifiedKeyRef.current?.password === password) {
      return verifiedKeyRef.current.key;
    }
    const res = await verifyMasterPasswordForRecovery(password);
    if (!res.ok) { setError(res.error); return null; }
    verifiedKeyRef.current = { password, key: res.data.key };
    return res.data.key;
  }

  async function handleStepNext() {
    if (submitting.current || disabled) return;
    setError('');

    const q = selected[step] ?? '';
    const a = (answers[step] ?? '').trim();
    const c = (checks[step] ?? '').trim();
    if (!q) return setError(`Choose question ${step + 1}.`);
    if (!a) return setError('Enter your answer before continuing.');
    if (a !== c) return setError('Confirmation does not match your answer.');
    const duplicate = answers.some(
      (other, i) => i < step && other.trim().toLowerCase() === a.toLowerCase()
    );
    if (duplicate) return setError('Use a different answer for each question.');

    // On enroll mode, pre-verify the master password during step 1 so step 3 saves faster.
    if (!setup && !password) {
      return setError('Enter your current master password first.');
    }

    if (step < MIN_QUESTIONS - 1) {
      submitting.current = true;
      setSaving(true);
      try {
        if (!setup && !verifiedKeyRef.current) {
          const verified = await ensureMasterPasswordVerified();
          if (!verified) return;
        }
        // Scan this answer (and prewarm vault setup on Q1) in the background while user fills the next question.
        prescanSecurityAnswer(a);
        if (setup && setupPassword && step === 0) prewarmSetup(setupPassword);
        setVerifiedSteps((prev) => prev.map((v, i) => (i === step ? true : v)));
        setStep((s) => s + 1);
      } finally { submitting.current = false; setSaving(false); }
      return;
    }

    // Final step: save immediately using already-scanned steps and pre-verified key.
    await submit(false);
  }

  async function submit(skip = false) {
    if (submitting.current || disabled || saved === undefined) return;
    setError('');
    const input = questions.map((question, i) => ({
      question,
      answer: answers[i] ?? '',
    }));

    if (!setup && !password) return setError('Enter your master password.');
    if (resetting) {
      if (input.some((item) => !item.answer.trim())) return setError('Answer every question.');
      if (password.length < MIN_PASSWORD_LENGTH) return setError(`Use at least ${MIN_PASSWORD_LENGTH} characters for your password.`);
      if (password !== confirm) return setError('Passwords do not match.');
    } else if (!skip) {
      const issue = validateQuestions(input);
      if (issue) return setError(issue);
      const mismatch = input.findIndex((item, i) => item.answer.trim() !== checks[i]?.trim());
      if (mismatch >= 0) return setError(`Check your confirmation for question ${mismatch + 1}.`);
    }

    submitting.current = true;
    setSaving(true);
    try {
      if (setup) {
        await setup(skip ? null : input);
        return;
      }
      const preVerifiedKey =
        !resetting && verifiedKeyRef.current?.password === password
          ? verifiedKeyRef.current.key
          : undefined;
      const result = await updateRecovery(
        resetting
          ? { mode: 'reset', password, answers }
          : { mode: 'enroll', password, input, preVerifiedKey }
      );
      if (!result.ok) { setError(result.error); return; }
      verifiedKeyRef.current = null;
      onBack(
        resetting
          ? 'Password reset. Unlock with your new master password.'
          : 'Security questions saved. Unlock with your master password.'
      );
    } catch { setError('Could not save changes. Please try again.'); }
    finally { submitting.current = false; setSaving(false); }
  }

  const stageTitle =
    saved === undefined ? 'Password recovery' : resetting ? 'Reset password' : 'Security questions';
  const stageSubtitle = resetting
    ? 'Answer every question to set a new master password.'
    : setup
      ? 'Set up 3 quick questions—each step is checked as you go.'
      : `Set up ${MIN_QUESTIONS} questions for offline recovery.`;

  return (
    <OnboardingShell
      step={setup ? 3 : undefined}
      stepText={setup ? '3 of 3' : 'Recovery'}
      title={stageTitle}
      subtitle={stageSubtitle}
      topRight={
        setup && !resetting && saved !== undefined ? (
          <Pressable accessibilityRole="button" disabled={disabled} onPress={() => void submit(true)}
            style={({ pressed }) => [styles.skipPill, pressed && { opacity: 0.72 }]}>
            <Text style={styles.skipPillText}>Skip</Text>
          </Pressable>
        ) : undefined
      }
      stageRight={
        <View style={styles.stageIconBadge}>
          <AppIcon name="shield-check" size={26} color="#FFFFFF" />
        </View>
      }
      tip={resetting ? undefined : {
        title: 'Offline recovery tip',
        body: 'Pick answers only you know and will remember later. Everything is checked locally on this device—you can update these anytime in Settings.',
      }}
      onBack={() => onBack()}
      backLabel={setup ? 'Back to password setup' : 'Back to unlock'}
      backDisabled={disabled}
      errorMessage={error || setupError}
      footerText="Answers are scanned as you go and verified only on this device."
    >
      {saved === undefined ? (
        <Text style={styles.helperText}>{error || 'Loading recovery settings...'}</Text>
      ) : resetting ? (
        <>
          {saved.length === 1 ? (
            <Pressable
              accessibilityRole="button"
              disabled={disabled}
              onPress={() => { setUpgrading(true); resetWizard(); }}
              style={styles.chipBtn}
            >
              <Text style={styles.chipText}>Upgrade with current password</Text>
            </Pressable>
          ) : null}

          <SecurityAnswerFields
            questions={questions}
            answers={answers}
            checks={checks}
            resetting
            disabled={disabled}
            palette={palette}
            styles={styles}
            onChangeAnswer={updateAnswerAt}
            onChangeCheck={updateCheckAt}
          />
          <SecretField label="New master password" value={password} disabled={disabled} styles={styles} onChangeText={setPassword} />
          <SecretField label="Confirm new password" value={confirm} disabled={disabled} styles={styles} onChangeText={setConfirm} />

          <Pressable
            accessibilityRole="button"
            accessibilityState={{ disabled }}
            disabled={disabled}
            onPress={() => void submit()}
            style={({ pressed }) => [styles.primaryBtn, pressed && styles.primaryBtnPressed, disabled && styles.primaryBtnDisabled]}
          >
            <Text style={styles.primaryBtnText}>{disabled ? 'Securing your profile...' : 'Reset master password'}</Text>
            {disabled ? <ActivityIndicator color="#FFFFFF" /> : <AppIcon name="check" size={18} color="#FFFFFF" />}
          </Pressable>
        </>
      ) : (
        <>
          {!setup ? (
            <SecretField
              label="Current master password"
              value={password}
              disabled={disabled}
              styles={styles}
              onChangeText={(val) => {
                setPassword(val);
                if (verifiedKeyRef.current?.password !== val) verifiedKeyRef.current = null;
              }}
            />
          ) : null}

      <SecurityQuestionStepFlow
        step={step} selected={selected} answers={answers} checks={checks}
        verifiedSteps={verifiedSteps} disabled={disabled} isFinalSaving={disabled}
        finishLabel={setup ? 'Create encrypted space' : 'Save & finish'} styles={styles}
        onSelectQuestion={(idx, q) => {
          setSelected((prev) => prev.map((item, i) => (i === idx ? q : item)));
          setVerifiedSteps((prev) => prev.map((v, i) => (i === idx ? false : v)));
          setError('');
        }}
        onChangeAnswer={updateAnswerAt} onChangeCheck={updateCheckAt}
        onPrev={() => { setError(''); setStep((s) => Math.max(0, s - 1)); }}
        onNext={() => void handleStepNext()}
      />
        </>
      )}
    </OnboardingShell>
  );
}
