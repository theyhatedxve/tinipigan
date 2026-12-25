import { useEffect, useState } from 'react';
import { Animated, Easing, StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, Defs, LinearGradient, Path, Stop } from 'react-native-svg';

import type { AuthStatus } from '../context/AuthContext';
import { usePreferences } from '../context/PreferencesContext';
import { scaleFontSize } from '../styles/theme';

type Props = {
  status: AuthStatus;
  isUnlocking: boolean;
  reduceMotion: boolean;
};

const ORB_SIZE = 74;

/**
 * Sleek translucent verification loader for PIN & Biometric unlock:
 * 15% transparent backdrop with a floating card, orbiting gradient arc,
 * soft breathing pulse ring, and staggered Tinipigan 3-bar wave.
 */
export function UnlockSwirlOverlay({ status, isUnlocking, reduceMotion }: Props) {
  const { palette, isDark, preferences } = usePreferences();
  const visible = status === 'locked' && isUnlocking;
  const size = (v: number) => scaleFontSize(v, preferences.largeText);

  const [enter] = useState(() => new Animated.Value(0));
  const [spin] = useState(() => new Animated.Value(0));
  const [pulse] = useState(() => new Animated.Value(0));
  const [bar1] = useState(() => new Animated.Value(0.45));
  const [bar2] = useState(() => new Animated.Value(0.95));
  const [bar3] = useState(() => new Animated.Value(0.55));

  useEffect(() => {
    if (!visible) return;
    if (reduceMotion) {
      enter.setValue(1);
      spin.setValue(0);
      pulse.setValue(0);
      bar1.setValue(0.6);
      bar2.setValue(1);
      bar3.setValue(0.75);
      return;
    }

    enter.setValue(0);
    spin.setValue(0);
    pulse.setValue(0);

    const enterAnim = Animated.spring(enter, {
      toValue: 1,
      damping: 22,
      stiffness: 300,
      mass: 0.75,
      useNativeDriver: true,
    });
    const spinLoop = Animated.loop(
      Animated.timing(spin, {
        toValue: 1,
        duration: 1150,
        easing: Easing.linear,
        useNativeDriver: true,
      }),
    );
    const pulseLoop = Animated.loop(
      Animated.timing(pulse, {
        toValue: 1,
        duration: 1500,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
    );
    const wave = (val: Animated.Value, delay: number) =>
      Animated.loop(
        Animated.sequence([
          Animated.delay(delay),
          Animated.timing(val, { toValue: 1, duration: 340, easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
          Animated.timing(val, { toValue: 0.35, duration: 340, easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
        ]),
      );

    const b1 = wave(bar1, 0);
    const b2 = wave(bar2, 115);
    const b3 = wave(bar3, 230);

    enterAnim.start();
    spinLoop.start();
    pulseLoop.start();
    b1.start();
    b2.start();
    b3.start();

    return () => {
      enterAnim.stop();
      spinLoop.stop();
      pulseLoop.stop();
      b1.stop();
      b2.stop();
      b3.stop();
    };
  }, [bar1, bar2, bar3, enter, pulse, reduceMotion, spin, visible]);

  if (!visible) return null;

  const rotate = spin.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '360deg'] });
  const pulseScale = pulse.interpolate({ inputRange: [0, 1], outputRange: [0.88, 1.38] });
  const pulseOpacity = pulse.interpolate({ inputRange: [0, 0.2, 1], outputRange: [0, 0.42, 0] });
  const cardScale = enter.interpolate({ inputRange: [0, 1], outputRange: [0.92, 1] });

  return (
    <Animated.View
      style={[styles.root, { opacity: enter }]}
      pointerEvents="auto"
      accessibilityLiveRegion="polite"
    >
      <Animated.View
        style={[
          styles.card,
          {
            backgroundColor: isDark ? 'rgba(26, 19, 41, 0.94)' : 'rgba(255, 255, 255, 0.96)',
            borderColor: palette.border,
            transform: [{ scale: cardScale }],
          },
        ]}
      >
        <View style={styles.orbWrap}>
          <Animated.View
            pointerEvents="none"
            style={[
              styles.pulseRing,
              { borderColor: palette.primary, opacity: pulseOpacity, transform: [{ scale: pulseScale }] },
            ]}
          />

          <Svg width={ORB_SIZE} height={ORB_SIZE} style={styles.svgLayer}>
            <Circle
              cx={ORB_SIZE / 2}
              cy={ORB_SIZE / 2}
              r={31}
              stroke={palette.primary}
              strokeWidth={2.4}
              strokeOpacity={0.16}
              fill={palette.primaryLight}
              fillOpacity={isDark ? 0.45 : 0.72}
            />
          </Svg>

          <Animated.View style={[styles.svgLayer, { transform: [{ rotate }] }]}>
            <Svg width={ORB_SIZE} height={ORB_SIZE}>
              <Defs>
                <LinearGradient id="verifyOrbitGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                  <Stop offset="0%" stopColor={palette.primary} stopOpacity={1} />
                  <Stop offset="100%" stopColor={palette.primary} stopOpacity={0.15} />
                </LinearGradient>
              </Defs>
              <Path
                d="M37 6 A31 31 0 1 1 11 53"
                stroke="url(#verifyOrbitGrad)"
                strokeWidth={3.2}
                strokeLinecap="round"
                fill="none"
              />
              <Circle cx={37} cy={6} r={3.6} fill={palette.primary} />
            </Svg>
          </Animated.View>

          <View style={styles.barsRow}>
            <Animated.View style={[styles.bar, styles.barSm, { backgroundColor: palette.primary, transform: [{ scaleY: bar1 }] }]} />
            <Animated.View style={[styles.bar, styles.barLg, { backgroundColor: palette.primary, transform: [{ scaleY: bar2 }] }]} />
            <Animated.View style={[styles.bar, styles.barMd, { backgroundColor: palette.primary, transform: [{ scaleY: bar3 }] }]} />
          </View>
        </View>

        <Text style={[styles.title, { color: palette.text, fontSize: size(15) }]}>
          Verifying…
        </Text>
        <Text style={[styles.sub, { color: palette.muted, fontSize: size(12) }]}>
          Unlocking your vault
        </Text>
      </Animated.View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  root: {
    ...StyleSheet.absoluteFill,
    zIndex: 950,
    backgroundColor: 'rgba(13, 8, 24, 0.15)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 28,
  },
  card: {
    width: '100%',
    maxWidth: 230,
    borderRadius: 26,
    borderWidth: StyleSheet.hairlineWidth,
    paddingHorizontal: 24,
    paddingVertical: 24,
    alignItems: 'center',
    gap: 6,
    shadowColor: '#120724',
    shadowOpacity: 0.16,
    shadowRadius: 24,
    shadowOffset: { width: 0, height: 10 },
    elevation: 10,
  },
  orbWrap: {
    width: ORB_SIZE,
    height: ORB_SIZE,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  pulseRing: {
    position: 'absolute',
    width: ORB_SIZE - 10,
    height: ORB_SIZE - 10,
    borderRadius: (ORB_SIZE - 10) / 2,
    borderWidth: 2,
  },
  svgLayer: { position: 'absolute', width: ORB_SIZE, height: ORB_SIZE },
  barsRow: { flexDirection: 'row', alignItems: 'center', gap: 4.5 },
  bar: { width: 5, borderRadius: 3 },
  barSm: { height: 14 },
  barMd: { height: 19 },
  barLg: { height: 24 },
  title: { fontWeight: '800', letterSpacing: -0.2 },
  sub: { fontWeight: '500' },
});
