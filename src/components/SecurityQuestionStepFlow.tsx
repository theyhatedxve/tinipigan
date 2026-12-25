import { useState } from 'react';
import {
  ActivityIndicator,
  Keyboard,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Check, ChevronDown, ChevronLeft, ChevronRight } from 'lucide-react-native';

import { usePreferences } from '../context/PreferencesContext';
import {
  MIN_QUESTIONS,
  QUESTION_OPTIONS,
} from '../logic/auth/passwordRecovery';
import type { getOnboardingStyles } from '../styles/onboarding.styles';
import { scaleFontSize } from '../styles/theme';
import { SecretField } from './SecurityAnswerFields';

type Styles = ReturnType<typeof getOnboardingStyles>;

export type SecurityQuestionStepFlowProps = {
  step: number;
  selected: string[];
  answers: string[];
  checks: string[];
  verifiedSteps: boolean[];
  disabled: boolean;
  isFinalSaving: boolean;
  finishLabel: string;
  passwordError?: string | null;
  styles: Styles;
  onSelectQuestion: (stepIndex: number, question: string) => void;
  onChangeAnswer: (stepIndex: number, value: string) => void;
  onChangeCheck: (stepIndex: number, value: string) => void;
  onPrev: () => void;
  onNext: () => void;
};

export function SecurityQuestionStepFlow({
  step, selected, answers, checks, verifiedSteps, disabled, isFinalSaving,
  finishLabel, styles, onSelectQuestion, onChangeAnswer, onChangeCheck, onPrev, onNext,
}: SecurityQuestionStepFlowProps) {
  const { palette, isDark, preferences } = usePreferences();
  const [pickerOpen, setPickerOpen] = useState(false);

  const softBg = isDark ? '#1A1328' : '#F4F0FA';
  const okBg = isDark ? '#122B1E' : '#E6F7ED';
  const okFg = isDark ? '#4ADE80' : '#15803D';
  const size = (v: number) => scaleFontSize(v, preferences.largeText);

  const currentQuestion = selected[step] ?? '';
  const currentAnswer = answers[step] ?? '';
  const currentCheck = checks[step] ?? '';
  const isLastStep = step === MIN_QUESTIONS - 1;
  const completedCount = verifiedSteps.filter(Boolean).length;

  const totalChars = answers.reduce(
    (sum, item, idx) => sum + (idx <= step ? item.trim().length : 0),
    0
  );
  const availableOptions = QUESTION_OPTIONS.filter(
    (q) => q === currentQuestion || !selected.includes(q)
  );

  return (
    <View style={local.wrap}>
      {/* Step Progress Bar */}
      <View style={local.stepperRow}>
        {Array.from({ length: MIN_QUESTIONS }).map((_, idx) => {
          const isCurrent = idx === step;
          const isDone = Boolean(verifiedSteps[idx]);
          return (
            <View key={idx} style={local.stepItem}>
              <View
                style={[
                  local.stepDot,
                  { backgroundColor: isDone ? okFg : isCurrent ? palette.primary : softBg },
                ]}
              >
                {isDone ? (
                  <Check size={12} color="#FFFFFF" strokeWidth={2.8} />
                ) : (
                  <Text style={[local.stepNum, { color: isCurrent ? '#FFFFFF' : palette.muted, fontSize: size(11) }]}>
                    {idx + 1}
                  </Text>
                )}
              </View>
              {idx < MIN_QUESTIONS - 1 ? (
                <View style={[local.stepLine, { backgroundColor: isDone ? okFg : palette.border }]} />
              ) : null}
            </View>
          );
        })}
      </View>

      {/* Step Heading & Running Character Progress */}
      <View style={local.metaRow}>
        <Text style={[local.stepTitle, { color: palette.text, fontSize: size(13) }]}>
          Question {step + 1} of {MIN_QUESTIONS}
        </Text>
        <View style={[local.charPill, { backgroundColor: totalChars >= 12 ? okBg : softBg }]}>
          <Text style={[local.charMeta, { color: totalChars >= 12 ? okFg : palette.muted, fontSize: size(11) }]}>
            {totalChars} / 12 chars
          </Text>
        </View>
      </View>

      {/* Single Question Dropdown */}
      <View style={local.fieldBlock}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Select question ${step + 1}`}
          accessibilityState={{ expanded: pickerOpen, disabled }}
          disabled={disabled}
          onPress={() => {
            Keyboard.dismiss();
            setPickerOpen((open) => !open);
          }}
          style={[
            local.pickerTrigger,
            { backgroundColor: softBg, borderColor: pickerOpen ? palette.primary : 'transparent' },
          ]}
        >
          <Text
            style={[local.pickerText, { color: currentQuestion ? palette.text : palette.muted, fontSize: size(14) }]}
            numberOfLines={2}
          >
            {currentQuestion || 'Choose a security question'}
          </Text>
          <ChevronDown size={18} color={palette.muted} style={pickerOpen ? local.flipped : undefined} />
        </Pressable>

        {pickerOpen ? (
          <View style={[local.menu, { backgroundColor: palette.surface, borderColor: palette.border }]}>
            {availableOptions.map((option, idx) => {
              const active = option === currentQuestion;
              return (
                <View key={option}>
                  {idx > 0 ? <View style={[local.divider, { borderTopColor: palette.border }]} /> : null}
                  <Pressable
                    accessibilityRole="button"
                    accessibilityState={{ selected: active }}
                    onPress={() => { onSelectQuestion(step, option); setPickerOpen(false); }}
                    style={({ pressed }) => [
                      local.optionRow,
                      active && { backgroundColor: isDark ? '#2A1D42' : '#EFE7FC' },
                      pressed && local.pressed,
                    ]}
                  >
                    <Text style={[local.optionText, { color: palette.text, fontSize: size(13) }, active && local.optionActive]}>
                      {option}
                    </Text>
                    {active ? <Check size={16} color={palette.primary} strokeWidth={2.5} /> : null}
                  </Pressable>
                </View>
              );
            })}
          </View>
        ) : null}
      </View>

      {/* Answer & Confirm for Current Step Only */}
      {currentQuestion ? (
        <View style={local.answersWrap}>
          <SecretField
            label="Your answer"
            value={currentAnswer}
            disabled={disabled}
            styles={styles}
            onChangeText={(val) => onChangeAnswer(step, val)}
          />
          <SecretField
            label="Confirm answer"
            value={currentCheck}
            disabled={disabled}
            styles={styles}
            onChangeText={(val) => onChangeCheck(step, val)}
          />
        </View>
      ) : null}

      {/* Reassuring Pre-Scan Status */}
      {completedCount > 0 && !isFinalSaving ? (
        <View style={[local.savedStrip, { backgroundColor: okBg }]}>
          <Check size={14} color={okFg} strokeWidth={2.5} />
          <Text style={[local.savedText, { color: okFg, fontSize: size(12) }]}>
            {completedCount === 1
              ? 'Question 1 scanned & ready'
              : `Questions 1–${completedCount} scanned & ready`}
          </Text>
        </View>
      ) : null}

      {/* Navigation Footer */}
      <View style={local.navRow}>
        {step > 0 ? (
          <Pressable
            accessibilityRole="button"
            disabled={disabled}
            onPress={() => { setPickerOpen(false); onPrev(); }}
            style={({ pressed }) => [local.backBtn, { backgroundColor: softBg }, pressed && local.pressed]}
          >
            <ChevronLeft size={16} color={palette.text} strokeWidth={2.3} />
            <Text style={[local.backText, { color: palette.text, fontSize: size(14) }]}>Back</Text>
          </Pressable>
        ) : null}

        <Pressable
          accessibilityRole="button"
          accessibilityState={{ disabled }}
          disabled={disabled}
          onPress={() => { setPickerOpen(false); onNext(); }}
          style={({ pressed }) => [
            local.nextBtn,
            { backgroundColor: disabled ? palette.muted : palette.primary },
            pressed && !disabled && local.pressed,
          ]}
        >
          {isFinalSaving ? (
            <ActivityIndicator size="small" color="#FFFFFF" />
          ) : (
            <>
              <Text style={[local.nextText, { fontSize: size(14) }]}>{isLastStep ? finishLabel : 'Save & next'}</Text>
              {isLastStep ? <Check size={17} color="#FFFFFF" strokeWidth={2.5} /> : <ChevronRight size={17} color="#FFFFFF" strokeWidth={2.5} />}
            </>
          )}
        </Pressable>
      </View>
    </View>
  );
}

const local = StyleSheet.create({
  wrap: { gap: 14 },
  stepperRow: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 4 },
  stepItem: { flexDirection: 'row', alignItems: 'center', flex: 1 },
  stepDot: { width: 26, height: 26, borderRadius: 13, alignItems: 'center', justifyContent: 'center' },
  stepNum: { fontWeight: '800', fontVariant: ['tabular-nums'] },
  stepLine: { flex: 1, height: 2, marginHorizontal: 6, borderRadius: 1 },
  metaRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 2 },
  stepTitle: { fontWeight: '800', letterSpacing: -0.1 },
  charPill: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 8 },
  charMeta: { fontWeight: '700', fontVariant: ['tabular-nums'] },
  fieldBlock: { gap: 8 },
  pickerTrigger: {
    flexDirection: 'row', alignItems: 'center', gap: 10,
    borderRadius: 14, borderWidth: 1.2, paddingHorizontal: 14, paddingVertical: 13,
  },
  pickerText: { flex: 1, fontWeight: '600', lineHeight: 19 },
  flipped: { transform: [{ rotate: '180deg' }] },
  menu: { borderRadius: 16, borderWidth: StyleSheet.hairlineWidth, overflow: 'hidden' },
  divider: { borderTopWidth: StyleSheet.hairlineWidth, marginLeft: 14 },
  optionRow: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 14, paddingVertical: 12 },
  optionText: { flex: 1, fontWeight: '500', lineHeight: 18 },
  optionActive: { fontWeight: '700' },
  answersWrap: { gap: 12 },
  savedStrip: { flexDirection: 'row', alignItems: 'center', gap: 7, paddingHorizontal: 12, paddingVertical: 9, borderRadius: 11 },
  savedText: { fontWeight: '700' },
  navRow: { flexDirection: 'row', gap: 10, marginTop: 4 },
  backBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 4,
    paddingHorizontal: 16, minHeight: 50, borderRadius: 14,
  },
  backText: { fontWeight: '700' },
  nextBtn: {
    flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6,
    minHeight: 50, borderRadius: 14,
  },
  nextText: { color: '#FFFFFF', fontWeight: '800' },
  pressed: { opacity: 0.78 },
});
