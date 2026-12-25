import type { ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Delete } from 'lucide-react-native';

import { usePreferences } from '../context/PreferencesContext';
import { PIN_LENGTH } from '../logic/auth/lockPolicy';
import { triggerHaptic } from '../logic/utils/haptics';

const KEY_ROWS = [
  ['1', '2', '3'],
  ['4', '5', '6'],
  ['7', '8', '9'],
] as const;

type PinKeypadProps = {
  value: string;
  onChange: (next: string) => void;
  disabled?: boolean;
  hasError?: boolean;
  leftAction?: ReactNode;
};

/**
 * Tactile 6-digit PIN dot indicator + numeric on-screen keypad.
 */
export function PinKeypad({
  value,
  onChange,
  disabled = false,
  hasError = false,
  leftAction,
}: PinKeypadProps) {
  const { palette, isDark } = usePreferences();
  const keyBg = isDark ? '#231A35' : '#F4F0FA';
  const keyPressedBg = isDark ? '#32254C' : palette.primaryLight;

  function pressDigit(digit: string) {
    if (disabled || value.length >= PIN_LENGTH) return;
    triggerHaptic('selection');
    onChange(`${value}${digit}`);
  }

  function pressBackspace() {
    if (disabled || value.length === 0) return;
    triggerHaptic('light');
    onChange(value.slice(0, -1));
  }

  function pressClear() {
    if (disabled || value.length === 0) return;
    triggerHaptic('light');
    onChange('');
  }

  return (
    <View style={styles.wrap}>
      {/* 6-Digit PIN Dots */}
      <View
        accessible
        accessibilityLabel={`${value.length} of ${PIN_LENGTH} digits entered`}
        style={styles.dotsRow}
      >
        {Array.from({ length: PIN_LENGTH }).map((_, idx) => {
          const filled = idx < value.length;
          const active = idx === value.length && !disabled;
          const borderColor = hasError
            ? palette.danger
            : filled || active
              ? palette.primary
              : palette.border;
          return (
            <View
              key={idx}
              style={[
                styles.dotSlot,
                {
                  borderColor,
                  backgroundColor: filled ? palette.primaryLight : palette.surface,
                },
              ]}
            >
              {filled ? (
                <View
                  style={[
                    styles.dotFill,
                    { backgroundColor: hasError ? palette.danger : palette.primary },
                  ]}
                />
              ) : null}
            </View>
          );
        })}
      </View>

      {/* 3x4 Numeric Keypad */}
      <View style={styles.grid}>
        {KEY_ROWS.map((row, rowIdx) => (
          <View key={rowIdx} style={styles.row}>
            {row.map((digit) => (
              <Pressable
                key={digit}
                accessibilityRole="button"
                accessibilityLabel={`Digit ${digit}`}
                disabled={disabled}
                onPress={() => pressDigit(digit)}
                style={({ pressed }) => [
                  styles.key,
                  { backgroundColor: pressed ? keyPressedBg : keyBg, borderColor: palette.border },
                  disabled && styles.disabled,
                ]}
              >
                <Text style={[styles.keyText, { color: palette.text }]}>{digit}</Text>
              </Pressable>
            ))}
          </View>
        ))}

        <View style={styles.row}>
          {leftAction ? (
            <View style={styles.keySlot}>{leftAction}</View>
          ) : (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Clear PIN"
              disabled={disabled || value.length === 0}
              onPress={pressClear}
              style={({ pressed }) => [
                styles.key,
                styles.ghostKey,
                pressed && { backgroundColor: keyPressedBg },
                (disabled || value.length === 0) && styles.disabled,
              ]}
            >
              <Text style={[styles.clearText, { color: palette.muted }]}>Clear</Text>
            </Pressable>
          )}

          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Digit 0"
            disabled={disabled}
            onPress={() => pressDigit('0')}
            style={({ pressed }) => [
              styles.key,
              { backgroundColor: pressed ? keyPressedBg : keyBg, borderColor: palette.border },
              disabled && styles.disabled,
            ]}
          >
            <Text style={[styles.keyText, { color: palette.text }]}>0</Text>
          </Pressable>

          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Delete digit"
            disabled={disabled || value.length === 0}
            onPress={pressBackspace}
            style={({ pressed }) => [
              styles.key,
              styles.ghostKey,
              pressed && { backgroundColor: keyPressedBg },
              (disabled || value.length === 0) && styles.disabled,
            ]}
          >
            <Delete size={21} color={palette.text} strokeWidth={2.1} />
          </Pressable>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: 18, alignItems: 'center' },
  dotsRow: { flexDirection: 'row', gap: 10, justifyContent: 'center' },
  dotSlot: {
    width: 42, height: 48, borderRadius: 14, borderWidth: 1.5,
    alignItems: 'center', justifyContent: 'center',
  },
  dotFill: { width: 13, height: 13, borderRadius: 7 },
  grid: { width: '100%', maxWidth: 292, gap: 10 },
  row: { flexDirection: 'row', gap: 10 },
  keySlot: { flex: 1, minHeight: 54 },
  key: {
    flex: 1, minHeight: 54, borderRadius: 16, borderWidth: StyleSheet.hairlineWidth,
    alignItems: 'center', justifyContent: 'center',
  },
  ghostKey: { borderWidth: 0, backgroundColor: 'transparent' },
  keyText: { fontSize: 22, fontWeight: '700', fontVariant: ['tabular-nums'] },
  clearText: { fontSize: 13, fontWeight: '700' },
  disabled: { opacity: 0.45 },
});
