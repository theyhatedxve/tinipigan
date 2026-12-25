import { useEffect, useMemo, useState, type ReactNode } from 'react';
import {
  Animated,
  Easing,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { Lightbulb } from 'lucide-react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Defs, LinearGradient, RadialGradient, Rect, Stop } from 'react-native-svg';

import { usePreferences } from '../context/PreferencesContext';
import { getOnboardingStyles, getStageBg } from '../styles/onboarding.styles';
import { spacing } from '../styles/theme';
import { AppIcon } from './AppIcon';

const STEP_NAMES: Record<1 | 2 | 3, string> = {
  1: 'Profile',
  2: 'PIN Code',
  3: 'Recovery',
};

type OnboardingShellProps = {
  step?: 1 | 2 | 3;
  stepText?: string;
  title: string;
  subtitle: string;
  stageRight: ReactNode;
  topRight?: ReactNode;
  tip?: { title: string; body: string };
  errorMessage?: string | null;
  footerText: string;
  onBack?: () => void;
  backLabel?: string;
  backDisabled?: boolean;
  children: ReactNode;
};

export function OnboardingShell({
  step,
  stepText,
  title,
  subtitle,
  stageRight,
  topRight,
  tip,
  errorMessage,
  footerText,
  onBack,
  backLabel = 'Go back',
  backDisabled = false,
  children,
}: OnboardingShellProps) {
  const { palette, isDark, preferences } = usePreferences();
  const insets = useSafeAreaInsets();
  const styles = useMemo(
    () => getOnboardingStyles(palette, isDark, preferences.largeText),
    [palette, isDark, preferences.largeText],
  );
  const stageBg = getStageBg(palette);
  const [enter] = useState(() => new Animated.Value(preferences.reduceMotion ? 1 : 0));
  const [cardEnter] = useState(() => new Animated.Value(preferences.reduceMotion ? 1 : 0));

  useEffect(() => {
    if (preferences.reduceMotion) {
      enter.setValue(1);
      cardEnter.setValue(1);
      return;
    }
    enter.setValue(0);
    cardEnter.setValue(0);
    const anim = Animated.parallel([
      Animated.timing(enter, { toValue: 1, duration: 460, easing: Easing.out(Easing.cubic), useNativeDriver: true }),
      Animated.sequence([
        Animated.delay(90),
        Animated.timing(cardEnter, { toValue: 1, duration: 460, easing: Easing.out(Easing.cubic), useNativeDriver: true }),
      ]),
    ]);
    anim.start();
    return () => anim.stop();
  }, [cardEnter, enter, preferences.reduceMotion, step]);

  const swipeStyle = {
    opacity: enter,
    transform: [{ translateX: enter.interpolate({ inputRange: [0, 1], outputRange: [38, 0] }) }],
  };
  const cardStyle = {
    opacity: cardEnter,
    transform: [
      { translateX: cardEnter.interpolate({ inputRange: [0, 1], outputRange: [28, 0] }) },
      { translateY: cardEnter.interpolate({ inputRange: [0, 1], outputRange: [14, 0] }) },
    ],
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['bottom']}>
      <StatusBar style="light" />
      <View style={[local.statusFill, { height: insets.top, backgroundColor: stageBg }]} pointerEvents="none" />
      <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
        <ScrollView contentContainerStyle={styles.scrollContent} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
          <View style={[styles.stage, { paddingTop: insets.top + spacing.md }]}>
            <View style={StyleSheet.absoluteFill} pointerEvents="none">
              <Svg width="100%" height="100%">
                <Defs>
                  <LinearGradient id="onbGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                    <Stop offset="0%" stopColor={stageBg} />
                    <Stop offset="100%" stopColor="#120524" />
                  </LinearGradient>
                  <RadialGradient id="onbGlow" cx="88%" cy="18%" rx="55%" ry="65%">
                    <Stop offset="0%" stopColor={palette.primary} stopOpacity={0.42} />
                    <Stop offset="100%" stopColor={stageBg} stopOpacity={0} />
                  </RadialGradient>
                </Defs>
                <Rect width="100%" height="100%" fill="url(#onbGrad)" />
                <Rect width="100%" height="100%" fill="url(#onbGlow)" />
              </Svg>
            </View>

            <View style={styles.stageInner}>
              <View style={styles.topBar}>
                {onBack ? (
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={backLabel}
                    disabled={backDisabled}
                    hitSlop={8}
                    onPress={onBack}
                    style={({ pressed }) => [styles.backBtn, pressed && { opacity: 0.72 }]}
                  >
                    <AppIcon name="arrow-left" size={18} color="#FFFFFF" />
                  </Pressable>
                ) : null}

                {step ? (
                  <View style={styles.progressTrack}>
                    {[1, 2, 3].map((idx) => (
                      <View
                        key={idx}
                        style={[
                          styles.progressSeg,
                          idx < step && styles.progressSegDone,
                          idx === step && styles.progressSegActive,
                        ]}
                      />
                    ))}
                  </View>
                ) : (
                  <View style={styles.flex} />
                )}

                {topRight ?? (
                  <Text style={styles.stepLabel}>
                    {stepText ?? (step ? `${step} of 3` : '')}
                  </Text>
                )}
              </View>

              <Animated.View style={[styles.stageHeader, swipeStyle]}>
                <View style={styles.stageTextCol}>
                  {step ? (
                    <View style={local.stepBadge}>
                      <Text style={local.stepBadgeText}>
                        Step {step} · {STEP_NAMES[step]}
                      </Text>
                    </View>
                  ) : null}
                  <Text accessibilityRole="header" style={styles.stageTitle}>{title}</Text>
                  <Text style={styles.stageSubtitle}>{subtitle}</Text>
                </View>
                {stageRight}
              </Animated.View>
            </View>
          </View>

          <Animated.View style={[styles.sheetWrap, cardStyle]}>
            {errorMessage ? (
              <View style={styles.errorBanner} accessibilityRole="alert">
                <Text style={styles.errorBannerText}>{errorMessage}</Text>
              </View>
            ) : null}

            <View style={styles.card}>{children}</View>

            {tip ? (
              <View
                style={[
                  local.tipCard,
                  {
                    backgroundColor: isDark ? '#1D1530' : '#F4EEFC',
                    borderColor: palette.primary + '2E',
                  },
                ]}
              >
                <View style={[local.tipIcon, { backgroundColor: palette.primary + '1F' }]}>
                  <Lightbulb size={16} color={palette.primary} strokeWidth={2.2} />
                </View>
                <View style={local.tipCopy}>
                  <Text style={[local.tipTitle, { color: palette.text }]}>{tip.title}</Text>
                  <Text style={[local.tipBody, { color: palette.muted }]}>{tip.body}</Text>
                </View>
              </View>
            ) : null}
          </Animated.View>

          <View style={styles.footer}>
            <AppIcon name="lock" size={13} color={palette.muted} />
            <Text style={styles.footerText}>{footerText}</Text>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const local = StyleSheet.create({
  statusFill: { position: 'absolute', top: 0, left: 0, right: 0 },
  stepBadge: {
    alignSelf: 'flex-start',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    backgroundColor: 'rgba(255, 255, 255, 0.14)',
    marginBottom: 2,
  },
  stepBadgeText: { color: '#F3E8FF', fontSize: 11, fontWeight: '700', letterSpacing: 0.2 },
  tipCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 11,
    borderRadius: 18,
    borderWidth: StyleSheet.hairlineWidth,
    padding: 14,
  },
  tipIcon: {
    width: 32,
    height: 32,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 1,
  },
  tipCopy: { flex: 1, gap: 3 },
  tipTitle: { fontSize: 13, fontWeight: '800' },
  tipBody: { fontSize: 12, lineHeight: 18, fontWeight: '500' },
});
