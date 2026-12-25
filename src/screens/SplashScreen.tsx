import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import { Animated, Pressable, StyleSheet, Text, View } from 'react-native';
import { Pointer } from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Defs, LinearGradient, Path, RadialGradient, Rect, Stop } from 'react-native-svg';

import { SPLASH_BACKGROUND } from '../styles/splash.styles';

type SplashScreenProps = {
  reduceMotion?: boolean;
  asOverlay?: boolean;
  onContinue?: () => void;
};

export function SplashScreen({
  reduceMotion = false,
  asOverlay = false,
  onContinue,
}: SplashScreenProps) {
  const insets = useSafeAreaInsets();
  const skipAnim = reduceMotion || asOverlay;
  const interactive = Boolean(onContinue) && !asOverlay;

  const [glowOpacity] = useState(() => new Animated.Value(skipAnim ? 1 : 0));
  const [bar1] = useState(() => new Animated.Value(skipAnim ? 1 : 0));
  const [bar2] = useState(() => new Animated.Value(skipAnim ? 1 : 0));
  const [bar3] = useState(() => new Animated.Value(skipAnim ? 1 : 0));
  const [topRibbon] = useState(() => new Animated.Value(skipAnim ? 1 : 0));
  const [bottomRibbon] = useState(() => new Animated.Value(skipAnim ? 1 : 0));
  const [wordmark] = useState(() => new Animated.Value(skipAnim ? 1 : 0));
  const [promptOpacity] = useState(() => new Animated.Value(skipAnim ? 1 : 0));
  const [pulse] = useState(() => new Animated.Value(1));
  const [exitOpacity] = useState(() => new Animated.Value(1));
  const [leaving, setLeaving] = useState(false);

  useEffect(() => {
    if (skipAnim) return;

    const barSpring = (val: Animated.Value, delay: number) =>
      Animated.sequence([
        Animated.delay(delay),
        Animated.spring(val, { toValue: 1, damping: 14, stiffness: 180, useNativeDriver: true }),
      ]);

    const intro = Animated.parallel([
      Animated.timing(glowOpacity, { toValue: 1, duration: 700, useNativeDriver: true }),
      barSpring(bar1, 100),
      barSpring(bar2, 210),
      barSpring(bar3, 320),
      Animated.sequence([
        Animated.delay(340),
        Animated.spring(topRibbon, { toValue: 1, damping: 16, stiffness: 140, useNativeDriver: true }),
      ]),
      Animated.sequence([
        Animated.delay(420),
        Animated.spring(bottomRibbon, { toValue: 1, damping: 16, stiffness: 140, useNativeDriver: true }),
      ]),
      Animated.sequence([
        Animated.delay(620),
        Animated.timing(wordmark, { toValue: 1, duration: 420, useNativeDriver: true }),
      ]),
      ...(interactive
        ? [
            Animated.sequence([
              Animated.delay(960),
              Animated.timing(promptOpacity, { toValue: 1, duration: 420, useNativeDriver: true }),
            ]),
          ]
        : []),
    ]);

    intro.start();

    let pulseLoop: Animated.CompositeAnimation | null = null;
    if (interactive) {
      pulseLoop = Animated.loop(
        Animated.sequence([
          Animated.timing(pulse, { toValue: 0.55, duration: 1100, useNativeDriver: true }),
          Animated.timing(pulse, { toValue: 1, duration: 1100, useNativeDriver: true }),
        ]),
      );
      pulseLoop.start();
    }

    return () => {
      intro.stop();
      pulseLoop?.stop();
    };
  }, [bar1, bar2, bar3, bottomRibbon, glowOpacity, interactive, promptOpacity, pulse, skipAnim, topRibbon, wordmark]);

  function handleContinue() {
    if (!onContinue || leaving) return;
    if (reduceMotion) {
      onContinue();
      return;
    }
    setLeaving(true);
    Animated.timing(exitOpacity, { toValue: 0, duration: 220, useNativeDriver: true }).start(() => {
      onContinue();
    });
  }

  const barStyle = (val: Animated.Value, maxShift: number) => ({
    opacity: val,
    transform: [{ translateY: val.interpolate({ inputRange: [0, 1], outputRange: [maxShift, 0] }) }],
  });

  const content = (
    <Animated.View style={[styles.root, asOverlay && styles.overlay, { opacity: exitOpacity }]}>
      <StatusBar style="light" />

      <Animated.View style={[StyleSheet.absoluteFill, { opacity: glowOpacity }]} pointerEvents="none">
        <Svg width="100%" height="100%">
          <Defs>
            <RadialGradient id="splashAura" cx="50%" cy="44%" rx="62%" ry="46%">
              <Stop offset="0%" stopColor="#8B3DFF" stopOpacity={0.34} />
              <Stop offset="55%" stopColor="#4C1D95" stopOpacity={0.14} />
              <Stop offset="100%" stopColor={SPLASH_BACKGROUND} stopOpacity={0} />
            </RadialGradient>
          </Defs>
          <Rect width="100%" height="100%" fill="url(#splashAura)" />
        </Svg>
      </Animated.View>

      <View style={styles.center}>
        <View style={styles.emblem}>
          <Animated.View
            style={[
              StyleSheet.absoluteFill,
              {
                opacity: topRibbon,
                transform: [
                  { translateX: topRibbon.interpolate({ inputRange: [0, 1], outputRange: [-24, 0] }) },
                  { translateY: topRibbon.interpolate({ inputRange: [0, 1], outputRange: [-14, 0] }) },
                ],
              },
            ]}
          >
            <Svg width={132} height={132} viewBox="0 0 132 132">
              <Defs>
                <LinearGradient id="topRibGrad" x1="0%" y1="100%" x2="100%" y2="0%">
                  <Stop offset="0%" stopColor="#6D28D9" />
                  <Stop offset="55%" stopColor="#C084FC" />
                  <Stop offset="100%" stopColor="#F5E8FF" />
                </LinearGradient>
              </Defs>
              <Path
                d="M22 74 C16 44 36 22 68 18 L108 12 C98 34 78 44 50 50 C34 54 24 62 22 74 Z"
                fill="url(#topRibGrad)"
              />
            </Svg>
          </Animated.View>

          <View style={styles.barsRow}>
            <Animated.View style={[styles.bar, styles.barShort, barStyle(bar1, 18)]} />
            <Animated.View style={[styles.bar, styles.barMid, barStyle(bar2, 24)]} />
            <Animated.View style={[styles.bar, styles.barTall, barStyle(bar3, 30)]} />
          </View>

          <Animated.View
            style={[
              StyleSheet.absoluteFill,
              {
                opacity: bottomRibbon,
                transform: [
                  { translateX: bottomRibbon.interpolate({ inputRange: [0, 1], outputRange: [24, 0] }) },
                  { translateY: bottomRibbon.interpolate({ inputRange: [0, 1], outputRange: [14, 0] }) },
                ],
              },
            ]}
          >
            <Svg width={132} height={132} viewBox="0 0 132 132">
              <Defs>
                <LinearGradient id="botRibGrad" x1="0%" y1="100%" x2="100%" y2="0%">
                  <Stop offset="0%" stopColor="#F5E8FF" />
                  <Stop offset="48%" stopColor="#B86BFF" />
                  <Stop offset="100%" stopColor="#6D28D9" />
                </LinearGradient>
              </Defs>
              <Path
                d="M110 58 C116 88 96 110 64 114 L24 120 C34 98 54 88 82 82 C98 78 108 70 110 58 Z"
                fill="url(#botRibGrad)"
              />
            </Svg>
          </Animated.View>
        </View>

        <Animated.View
          style={[
            styles.wordmarkWrap,
            {
              opacity: wordmark,
              transform: [{ translateY: wordmark.interpolate({ inputRange: [0, 1], outputRange: [12, 0] }) }],
            },
          ]}
        >
          <Text style={styles.brand}>TINIPIGAN</Text>
          <Text style={styles.tagline}>Your personal life, encrypted locally</Text>
        </Animated.View>
      </View>

      {interactive ? (
        <Animated.View
          style={[
            styles.promptWrap,
            {
              paddingBottom: Math.max(insets.bottom, 24) + 12,
              opacity: Animated.multiply(promptOpacity, pulse),
            },
          ]}
        >
          <Pointer size={16} color="#E9D5FF" strokeWidth={2.1} />
          <Text style={styles.promptText}>Tap anywhere to continue</Text>
        </Animated.View>
      ) : null}
    </Animated.View>
  );

  if (interactive) {
    return (
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Tap anywhere to continue to Tinipigan setup"
        onPress={handleContinue}
        style={styles.pressRoot}
      >
        {content}
      </Pressable>
    );
  }

  return (
    <View
      style={[styles.pressRoot, asOverlay && styles.overlay]}
      pointerEvents={asOverlay ? 'none' : 'auto'}
      accessibilityLabel="Tinipigan — Your Personal Life OS"
    >
      {content}
    </View>
  );
}

const styles = StyleSheet.create({
  pressRoot: { flex: 1, backgroundColor: SPLASH_BACKGROUND },
  root: { flex: 1, backgroundColor: SPLASH_BACKGROUND, justifyContent: 'space-between' },
  overlay: { ...StyleSheet.absoluteFill, zIndex: 999 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 22, paddingHorizontal: 24 },
  emblem: { width: 132, height: 132, alignItems: 'center', justifyContent: 'center' },
  barsRow: {
    flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'center',
    gap: 8, paddingTop: 12, paddingBottom: 14,
  },
  bar: { width: 18, borderRadius: 6, backgroundColor: '#D8B4FE' },
  barShort: { height: 28, backgroundColor: '#B874FF' },
  barMid: { height: 42, backgroundColor: '#CFA0FF' },
  barTall: { height: 56, backgroundColor: '#EFE2FF' },
  wordmarkWrap: { alignItems: 'center', gap: 8 },
  brand: { color: '#FFFFFF', fontSize: 30, fontWeight: '900', letterSpacing: 5 },
  tagline: { color: 'rgba(233, 213, 255, 0.72)', fontSize: 13, fontWeight: '500', letterSpacing: 0.3 },
  promptWrap: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8,
  },
  promptText: { color: '#E9D5FF', fontSize: 14, fontWeight: '600', letterSpacing: 0.2 },
});
