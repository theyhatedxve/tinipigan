import { useEffect, useState } from 'react';
import { Animated, Easing, StyleSheet, View } from 'react-native';
import Svg, { Defs, RadialGradient, Rect, Stop } from 'react-native-svg';

import { SPLASH_BACKGROUND } from '../styles/splash.styles';

const MOTES = [
  { id: 'm1', left: '16%' as const, top: '22%' as const, size: 4, delay: 0, dur: 4200 },
  { id: 'm2', left: '82%' as const, top: '18%' as const, size: 3, delay: 700, dur: 5100 },
  { id: 'm3', left: '12%' as const, top: '64%' as const, size: 5, delay: 1200, dur: 4800 },
  { id: 'm4', left: '86%' as const, top: '68%' as const, size: 4, delay: 400, dur: 4600 },
  { id: 'm5', left: '28%' as const, top: '80%' as const, size: 3, delay: 900, dur: 5400 },
  { id: 'm6', left: '72%' as const, top: '36%' as const, size: 3, delay: 1500, dur: 4400 },
];

type Props = {
  reduceMotion?: boolean;
  opacity: Animated.Value;
};

// Living aurora orbs and drifting starlight motes behind the splash screen.
export function SplashAmbientBackdrop({ reduceMotion = false, opacity }: Props) {
  const [orbA] = useState(() => new Animated.Value(0));
  const [orbB] = useState(() => new Animated.Value(0));
  const [moteValues] = useState(() => MOTES.map(() => new Animated.Value(0)));

  useEffect(() => {
    if (reduceMotion) return;

    const loopA = Animated.loop(
      Animated.sequence([
        Animated.timing(orbA, { toValue: 1, duration: 5400, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
        Animated.timing(orbA, { toValue: 0, duration: 5400, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
      ]),
    );
    const loopB = Animated.loop(
      Animated.sequence([
        Animated.timing(orbB, { toValue: 1, duration: 6800, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
        Animated.timing(orbB, { toValue: 0, duration: 6800, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
      ]),
    );
    const moteLoops = moteValues.map((val, idx) =>
      Animated.loop(
        Animated.sequence([
          Animated.delay(MOTES[idx].delay),
          Animated.timing(val, { toValue: 1, duration: MOTES[idx].dur, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
          Animated.timing(val, { toValue: 0, duration: MOTES[idx].dur, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
        ]),
      ),
    );

    loopA.start();
    loopB.start();
    moteLoops.forEach((loop) => loop.start());

    return () => {
      loopA.stop();
      loopB.stop();
      moteLoops.forEach((loop) => loop.stop());
    };
  }, [moteValues, orbA, orbB, reduceMotion]);

  const orbAStyle = {
    transform: [
      { translateX: orbA.interpolate({ inputRange: [0, 1], outputRange: [-28, 34] }) },
      { translateY: orbA.interpolate({ inputRange: [0, 1], outputRange: [-18, 28] }) },
      { scale: orbA.interpolate({ inputRange: [0, 0.5, 1], outputRange: [1, 1.14, 1] }) },
    ],
  };

  const orbBStyle = {
    transform: [
      { translateX: orbB.interpolate({ inputRange: [0, 1], outputRange: [30, -32] }) },
      { translateY: orbB.interpolate({ inputRange: [0, 1], outputRange: [24, -22] }) },
      { scale: orbB.interpolate({ inputRange: [0, 0.5, 1], outputRange: [1.08, 0.94, 1.08] }) },
    ],
  };

  return (
    <Animated.View style={[StyleSheet.absoluteFill, { opacity }]} pointerEvents="none">
      <Animated.View style={[styles.orbTop, orbAStyle]}>
        <Svg width="100%" height="100%">
          <Defs>
            <RadialGradient id="auroraA" cx="50%" cy="50%" rx="50%" ry="50%">
              <Stop offset="0%" stopColor="#8B3DFF" stopOpacity={0.34} />
              <Stop offset="55%" stopColor="#581C87" stopOpacity={0.14} />
              <Stop offset="100%" stopColor={SPLASH_BACKGROUND} stopOpacity={0} />
            </RadialGradient>
          </Defs>
          <Rect width="100%" height="100%" fill="url(#auroraA)" />
        </Svg>
      </Animated.View>

      <Animated.View style={[styles.orbBottom, orbBStyle]}>
        <Svg width="100%" height="100%">
          <Defs>
            <RadialGradient id="auroraB" cx="50%" cy="50%" rx="50%" ry="50%">
              <Stop offset="0%" stopColor="#D946EF" stopOpacity={0.22} />
              <Stop offset="55%" stopColor="#6B21A8" stopOpacity={0.1} />
              <Stop offset="100%" stopColor={SPLASH_BACKGROUND} stopOpacity={0} />
            </RadialGradient>
          </Defs>
          <Rect width="100%" height="100%" fill="url(#auroraB)" />
        </Svg>
      </Animated.View>

      <View style={StyleSheet.absoluteFill}>
        {MOTES.map((mote, idx) => {
          const v = moteValues[idx];
          return (
            <Animated.View
              key={mote.id}
              style={[
                styles.mote,
                {
                  left: mote.left,
                  top: mote.top,
                  width: mote.size,
                  height: mote.size,
                  borderRadius: mote.size / 2,
                  opacity: v.interpolate({ inputRange: [0, 0.5, 1], outputRange: [0.14, 0.72, 0.14] }),
                  transform: [
                    { translateY: v.interpolate({ inputRange: [0, 1], outputRange: [10, -14] }) },
                    { scale: v.interpolate({ inputRange: [0, 0.5, 1], outputRange: [0.8, 1.3, 0.8] }) },
                  ],
                },
              ]}
            />
          );
        })}
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  orbTop: { position: 'absolute', top: '-12%', left: '-18%', width: 420, height: 420 },
  orbBottom: { position: 'absolute', bottom: '-14%', right: '-18%', width: 400, height: 400 },
  mote: { position: 'absolute', backgroundColor: '#F3D9FF' },
});
