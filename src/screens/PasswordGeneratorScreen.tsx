import { useState } from 'react';
import {
  Pressable,
  ScrollView,
  Switch,
  Text,
  View,
  type GestureResponderEvent,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AppIcon } from '../components/AppIcon';
import { useAuth } from '../context/AuthContext';
import { usePreferences } from '../context/PreferencesContext';
import {
  MAX_GENERATED_LENGTH,
  MIN_GENERATED_LENGTH,
} from '../logic/vault/passwordGenerator';
import {
  usePasswordGenerator,
  type PasswordStrength,
} from '../logic/vault/usePasswordGenerator';
import { getPasswordGeneratorStyles } from '../styles/passwordGenerator.styles';

const PRESET_LENGTHS = [12, 16, 20, 32] as const;

export function PasswordGeneratorScreen() {
  const { status } = useAuth();
  return status === 'unlocked' ? <UnlockedPasswordGeneratorScreen /> : null;
}

function strengthColor(tone: PasswordStrength['tone'], isDark: boolean): string {
  if (tone === 'purple') return '#7525D8';
  if (tone === 'emerald') return isDark ? '#4ADE80' : '#16A34A';
  if (tone === 'blue') return isDark ? '#60A5FA' : '#2563EB';
  if (tone === 'amber') return isDark ? '#FBBF24' : '#D97706';
  return isDark ? '#FB7185' : '#E11D48';
}

function UnlockedPasswordGeneratorScreen() {
  const vm = usePasswordGenerator();
  const { palette, isDark, preferences } = usePreferences();
  const styles = getPasswordGeneratorStyles(
    palette,
    isDark,
    preferences.largeText
  );
  const [trackWidth, setTrackWidth] = useState(0);

  const lengthRatio =
    (vm.length - MIN_GENERATED_LENGTH) /
    (MAX_GENERATED_LENGTH - MIN_GENERATED_LENGTH);
  const barColor = strengthColor(vm.strength.tone, isDark);

  function handleTrackTouch(e: GestureResponderEvent) {
    if (trackWidth <= 0) return;
    const x = Math.max(0, Math.min(trackWidth, e.nativeEvent.locationX));
    const frac = x / trackWidth;
    const next =
      MIN_GENERATED_LENGTH +
      frac * (MAX_GENERATED_LENGTH - MIN_GENERATED_LENGTH);
    vm.setLength(next);
  }

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'left', 'right']}>
      <View style={styles.header}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Go back"
          onPress={vm.goBack}
          style={({ pressed }) => [styles.backBtn, pressed && styles.pressed]}
        >
          <AppIcon name="arrow-left" size={20} color={palette.text} />
        </Pressable>
        <View style={styles.headerText}>
          <Text accessibilityRole="header" style={styles.title}>
            Generate Password
          </Text>
          <Text style={styles.subtitle}>
            Create strong passwords and use them when saving a credential.
          </Text>
        </View>
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Password Output + Strength Card */}
        <View style={styles.outputCard}>
          <View style={styles.outputRow}>
            <Text selectable style={styles.passwordText}>
              {vm.password || 'Generating...'}
            </Text>

            <View style={styles.outputActions}>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Regenerate password"
                onPress={() => void vm.regenerate()}
                style={({ pressed }) => [
                  styles.regenBtn,
                  pressed && styles.pressed,
                ]}
              >
                <AppIcon name="refresh-cw" size={18} color={palette.primary} />
              </Pressable>

              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Copy password"
                onPress={() => void vm.copyPassword()}
                style={({ pressed }) => [
                  styles.copyBtn,
                  vm.copied && styles.copyBtnCopied,
                  pressed && styles.pressed,
                ]}
              >
                <AppIcon
                  name={vm.copied ? 'check' : 'copy'}
                  size={18}
                  color="#FFFFFF"
                />
              </Pressable>
            </View>
          </View>

          <View style={styles.strengthRow}>
            <View style={styles.strengthTrack}>
              <View
                style={[
                  styles.strengthFill,
                  {
                    width: `${Math.round(vm.strength.ratio * 100)}%`,
                    backgroundColor: barColor,
                  },
                ]}
              />
            </View>
            <Text style={[styles.strengthLabel, { color: barColor }]}>
              {vm.strength.label}
            </Text>
          </View>
        </View>

        {vm.error ? (
          <View style={styles.errorBanner}>
            <Text style={styles.errorText}>{vm.error}</Text>
          </View>
        ) : null}

        {/* Length & Character Toggles Card */}
        <View style={styles.controlsCard}>
          <View style={{ gap: 12 }}>
            <View style={styles.lengthHeader}>
              <Text style={styles.lengthLabel}>Length</Text>
              <Text style={styles.lengthValue}>{vm.length}</Text>
            </View>

            <View style={styles.sliderWrap}>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Decrease length"
                onPress={() => vm.setLength(vm.length - 1)}
                style={({ pressed }) => [
                  styles.stepBtn,
                  pressed && styles.pressed,
                ]}
              >
                <AppIcon name="minus" size={16} color={palette.primary} />
              </Pressable>

              <View
                style={styles.sliderTrackTouch}
                onLayout={(e) => setTrackWidth(e.nativeEvent.layout.width)}
                onStartShouldSetResponder={() => true}
                onMoveShouldSetResponder={() => true}
                onResponderGrant={handleTrackTouch}
                onResponderMove={handleTrackTouch}
              >
                <View style={styles.sliderTrack}>
                  <View
                    style={[
                      styles.sliderFill,
                      { width: `${Math.round(lengthRatio * 100)}%` },
                    ]}
                  />
                  <View
                    style={[
                      styles.sliderThumb,
                      { left: `${Math.round(lengthRatio * 100)}%` },
                    ]}
                  />
                </View>
              </View>

              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Increase length"
                onPress={() => vm.setLength(vm.length + 1)}
                style={({ pressed }) => [
                  styles.stepBtn,
                  pressed && styles.pressed,
                ]}
              >
                <AppIcon name="plus" size={16} color={palette.primary} />
              </Pressable>
            </View>

            <View style={styles.presetRow}>
              {PRESET_LENGTHS.map((preset) => {
                const active = vm.length === preset;
                return (
                  <Pressable
                    key={preset}
                    onPress={() => vm.setLength(preset)}
                    style={[
                      styles.presetPill,
                      active && styles.presetPillActive,
                    ]}
                  >
                    <Text
                      style={[
                        styles.presetText,
                        active && styles.presetTextActive,
                      ]}
                    >
                      {preset}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </View>

          <View style={styles.togglesGroup}>
            <View style={styles.toggleRow}>
              <View style={styles.toggleLeft}>
                <Text style={styles.toggleTitle}>Uppercase</Text>
                <Text style={styles.toggleHint}>A-Z</Text>
              </View>
              <Switch
                value={vm.uppercase}
                onValueChange={vm.toggleUppercase}
                trackColor={{ false: palette.border, true: '#7525D8' }}
                thumbColor="#FFFFFF"
              />
            </View>

            <View style={styles.toggleRow}>
              <View style={styles.toggleLeft}>
                <Text style={styles.toggleTitle}>Lowercase</Text>
                <Text style={styles.toggleHint}>a-z</Text>
              </View>
              <Switch
                value={vm.lowercase}
                onValueChange={vm.toggleLowercase}
                trackColor={{ false: palette.border, true: '#7525D8' }}
                thumbColor="#FFFFFF"
              />
            </View>

            <View style={styles.toggleRow}>
              <View style={styles.toggleLeft}>
                <Text style={styles.toggleTitle}>Numbers</Text>
                <Text style={styles.toggleHint}>0-9</Text>
              </View>
              <Switch
                value={vm.digits}
                onValueChange={vm.toggleDigits}
                trackColor={{ false: palette.border, true: '#7525D8' }}
                thumbColor="#FFFFFF"
              />
            </View>

            <View style={[styles.toggleRow, { borderBottomWidth: 0 }]}>
              <View style={styles.toggleLeft}>
                <Text style={styles.toggleTitle}>Symbols</Text>
                <Text style={styles.toggleHint}>!@#</Text>
              </View>
              <Switch
                value={vm.symbols}
                onValueChange={vm.toggleSymbols}
                trackColor={{ false: palette.border, true: '#7525D8' }}
                thumbColor="#FFFFFF"
              />
            </View>
          </View>

          <Pressable
            accessibilityRole="button"
            onPress={vm.useInNewCredential}
            style={({ pressed }) => [styles.useBtn, pressed && styles.pressed]}
          >
            <AppIcon name="plus" size={18} color={palette.primary} />
            <Text style={styles.useBtnText}>Use in new credential</Text>
          </Pressable>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
