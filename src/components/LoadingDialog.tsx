import { useEffect, useState } from 'react';
import { Animated, Easing, Modal, StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';

import { usePreferences } from '../context/PreferencesContext';
import { scaleFontSize } from '../styles/theme';

export type LoadingDialogProps = {
  visible: boolean;
  title: string;
  subtitle?: string;
};

const ORB_SIZE = 72;

export function LoadingDialog({ visible, title, subtitle }: LoadingDialogProps) {
  const { palette, isDark, preferences } = usePreferences();
  const size = (v: number) => scaleFontSize(v, preferences.largeText);

  const [spin] = useState(() => new Animated.Value(0));
  const [pulse] = useState(() => new Animated.Value(0));
  const [bar1] = useState(() => new Animated.Value(0.45));
  const [bar2] = useState(() => new Animated.Value(0.9));
  const [bar3] = useState(() => new Animated.Value(0.55));

  useEffect(() => {
    if (!visible || preferences.reduceMotion) {
      spin.setValue(0);
      pulse.setValue(0);
      bar1.setValue(0.6);
      bar2.setValue(1);
      bar3.setValue(0.75);
      return;
    }

    const spinLoop = Animated.loop(
      Animated.timing(spin, {
        toValue: 1,
        duration: 1350,
        easing: Easing.linear,
        useNativeDriver: true,
      }),
    );

    const pulseLoop = Animated.loop(
      Animated.timing(pulse, {
        toValue: 1,
        duration: 1600,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
    );

    const wave = (val: Animated.Value, delay: number) =>
      Animated.loop(
        Animated.sequence([
          Animated.delay(delay),
          Animated.timing(val, { toValue: 1, duration: 380, easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
          Animated.timing(val, { toValue: 0.35, duration: 380, easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
        ]),
      );

    const b1 = wave(bar1, 0);
    const b2 = wave(bar2, 130);
    const b3 = wave(bar3, 260);

    spinLoop.start();
    pulseLoop.start();
    b1.start();
    b2.start();
    b3.start();

    return () => {
      spinLoop.stop();
      pulseLoop.stop();
      b1.stop();
      b2.stop();
      b3.stop();
    };
  }, [bar1, bar2, bar3, preferences.reduceMotion, pulse, spin, visible]);

  if (!visible) return null;

  const rotate = spin.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '360deg'] });
  const pulseScale = pulse.interpolate({ inputRange: [0, 1], outputRange: [0.85, 1.38] });
  const pulseOpacity = pulse.interpolate({ inputRange: [0, 0.2, 1], outputRange: [0, 0.42, 0] });

  return (
    <Modal
      visible={visible}
      transparent
      statusBarTranslucent
      animationType={preferences.reduceMotion ? 'none' : 'fade'}
      onRequestClose={() => undefined}
    >
      <View style={styles.backdrop} accessibilityViewIsModal accessibilityLiveRegion="polite">
        <View
          style={[
            styles.card,
            {
              backgroundColor: isDark ? '#1D162B' : palette.surface,
              borderColor: palette.border,
            },
          ]}
        >
          <View style={styles.orbWrap}>
            <Animated.View
              pointerEvents="none"
              style={[
                styles.pulseRing,
                {
                  borderColor: palette.primary,
                  opacity: pulseOpacity,
                  transform: [{ scale: pulseScale }],
                },
              ]}
            />

            <Svg width={ORB_SIZE} height={ORB_SIZE} style={styles.svgLayer}>
              <Circle
                cx={ORB_SIZE / 2}
                cy={ORB_SIZE / 2}
                r={30}
                stroke={palette.primary}
                strokeWidth={2.5}
                strokeOpacity={0.16}
                fill={palette.primaryLight}
                fillOpacity={isDark ? 0.5 : 0.7}
              />
            </Svg>

            <Animated.View style={[styles.svgLayer, { transform: [{ rotate }] }]}>
              <Svg width={ORB_SIZE} height={ORB_SIZE}>
                <Path
                  d="M36 6 A30 30 0 0 1 66 36"
                  stroke={palette.primary}
                  strokeWidth={3}
                  strokeLinecap="round"
                  fill="none"
                />
                <Circle cx={66} cy={36} r={3.6} fill={palette.primary} />
              </Svg>
            </Animated.View>

            <View style={styles.barsRow}>
              <Animated.View style={[styles.bar, styles.barSm, { backgroundColor: palette.primary, transform: [{ scaleY: bar1 }] }]} />
              <Animated.View style={[styles.bar, styles.barLg, { backgroundColor: palette.primary, transform: [{ scaleY: bar2 }] }]} />
              <Animated.View style={[styles.bar, styles.barMd, { backgroundColor: palette.primary, transform: [{ scaleY: bar3 }] }]} />
            </View>
          </View>

          <Text style={[styles.title, { color: palette.text, fontSize: size(16) }]}>
            {title}
          </Text>
          {subtitle ? (
            <Text style={[styles.subtitle, { color: palette.muted, fontSize: size(13) }]}>
              {subtitle}
            </Text>
          ) : null}
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(13, 8, 24, 0.58)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 28,
  },
  card: {
    width: '100%',
    maxWidth: 280,
    borderRadius: 26,
    borderWidth: StyleSheet.hairlineWidth,
    paddingHorizontal: 24,
    paddingVertical: 28,
    alignItems: 'center',
    gap: 10,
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
  svgLayer: {
    position: 'absolute',
    width: ORB_SIZE,
    height: ORB_SIZE,
  },
  barsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4.5,
  },
  bar: { width: 5, borderRadius: 3 },
  barSm: { height: 14 },
  barMd: { height: 19 },
  barLg: { height: 24 },
  title: { fontWeight: '800', letterSpacing: -0.2, textAlign: 'center' },
  subtitle: { fontWeight: '500', textAlign: 'center', lineHeight: 18 },
});
