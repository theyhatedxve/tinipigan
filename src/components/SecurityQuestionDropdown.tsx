import { useState } from 'react';
import { Keyboard, Pressable, StyleSheet, Text, View } from 'react-native';

import { usePreferences } from '../context/PreferencesContext';
import { QUESTION_OPTIONS } from '../logic/auth/passwordRecovery';
import { getSetupAuthStyles } from '../styles/auth.styles';
import { AppIcon } from './AppIcon';

type Props = {
  selected: string[];
  disabled?: boolean;
  onToggle: (question: string) => void;
};

export function SecurityQuestionDropdown({ selected, disabled, onToggle }: Props) {
  const { palette, isDark, preferences } = usePreferences();
  const styles = getSetupAuthStyles(palette, isDark, preferences.largeText);
  const [expanded, setExpanded] = useState(false);
  const count = `${selected.length} of ${QUESTION_OPTIONS.length} selected`;

  return (
    <View>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`Security questions, ${count}`}
        accessibilityState={{ expanded, disabled }}
        disabled={disabled}
        onPress={() => {
          Keyboard.dismiss();
          setExpanded(open => !open);
        }}
        style={[
          styles.input,
          layout.row,
          expanded && { borderColor: palette.primary },
        ]}
      >
        <Text accessibilityLiveRegion="polite" style={[styles.label, layout.label]}>
          {selected.length ? count : 'Select security questions'}
        </Text>
        <View style={expanded && layout.flipped}>
          <AppIcon name="chevron-down" color={palette.muted} size={18} />
        </View>
      </Pressable>

      {expanded ? (
        <View style={[layout.menu, { borderColor: palette.border }]}>
          {QUESTION_OPTIONS.map(question => {
            const checked = selected.includes(question);
            return (
              <Pressable
                key={question}
                accessibilityRole="checkbox"
                accessibilityState={{ checked, disabled }}
                disabled={disabled}
                onPress={() => onToggle(question)}
                style={[layout.row, layout.option, { borderBottomColor: palette.border }]}
              >
                <Text style={[styles.label, layout.label]}>{question}</Text>
                <View style={[layout.box, { borderColor: checked ? palette.primary : palette.muted }]}>
                  {checked ? <AppIcon name="check" size={16} color={palette.primary} /> : null}
                </View>
              </Pressable>
            );
          })}
          <Pressable
            accessibilityRole="button"
            disabled={disabled}
            onPress={() => setExpanded(false)}
            style={layout.done}
          >
            <Text style={[styles.secondaryChipText, { color: palette.primary }]}>
              Done ({selected.length} selected)
            </Text>
          </Pressable>
        </View>
      ) : null}
    </View>
  );
}

const layout = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  label: { flex: 1, marginBottom: 0 },
  flipped: { transform: [{ rotate: '180deg' }] },
  menu: { borderWidth: 1, borderRadius: 14, marginTop: 6 },
  option: {
    minHeight: 48,
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  box: {
    width: 22,
    height: 22,
    borderRadius: 6,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  done: { minHeight: 48, alignItems: 'center', justifyContent: 'center' },
});
