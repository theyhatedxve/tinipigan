import { useEffect, useState } from 'react';
import { Animated, Pressable, StyleSheet } from 'react-native';

import { usePreferences } from '../context/PreferencesContext';
import { triggerHaptic } from '../logic/utils/haptics';

type Props = {
  open: boolean;
  onPress: () => void;
  color?: string;
};

/**
 * Animated hamburger button that morphs smoothly into a close (X) icon
 * with a tactile spring press.
 */
export function AnimatedBurgerButton({ open, onPress, color = '#FFFFFF' }: Props) {
  const { preferences } = usePreferences();
  const [morph] = useState(() => new Animated.Value(open ? 1 : 0));
  const [pressScale] = useState(() => new Animated.Value(1));

  useEffect(() => {
    if (preferences.reduceMotion) {
      morph.setValue(open ? 1 : 0);
      return;
    }
    const anim = Animated.spring(morph, {
      toValue: open ? 1 : 0,
      damping: 18,
      stiffness: 280,
      mass: 0.75,
      useNativeDriver: true,
    });
    anim.start();
    return () => anim.stop();
  }, [morph, open, preferences.reduceMotion]);

  function animatePress(toValue: number) {
    if (preferences.reduceMotion) return;
    Animated.spring(pressScale, {
      toValue,
      damping: 16,
      stiffness: 340,
      mass: 0.6,
      useNativeDriver: true,
    }).start();
  }

  const topStyle = {
    transform: [
      { translateY: morph.interpolate({ inputRange: [0, 1], outputRange: [0, 5.5] }) },
      { rotate: morph.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '45deg'] }) },
    ],
  };
  const midStyle = {
    opacity: morph.interpolate({ inputRange: [0, 0.5, 1], outputRange: [1, 0, 0] }),
    transform: [
      { scaleX: morph.interpolate({ inputRange: [0, 1], outputRange: [1, 0.2] }) },
    ],
  };
  const bottomStyle = {
    transform: [
      { translateY: morph.interpolate({ inputRange: [0, 1], outputRange: [0, -5.5] }) },
      { rotate: morph.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '-45deg'] }) },
    ],
  };

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={open ? 'Close sidebar menu' : 'Open sidebar menu'}
      accessibilityState={{ expanded: open }}
      hitSlop={4}
      onPressIn={() => animatePress(0.88)}
      onPressOut={() => animatePress(1)}
      onPress={() => {
        triggerHaptic('light');
        onPress();
      }}
      style={styles.btn}
    >
      <Animated.View style={[styles.bars, { transform: [{ scale: pressScale }] }]}>
        <Animated.View style={[styles.bar, { backgroundColor: color }, topStyle]} />
        <Animated.View style={[styles.bar, styles.midBar, { backgroundColor: color }, midStyle]} />
        <Animated.View style={[styles.bar, { backgroundColor: color }, bottomStyle]} />
      </Animated.View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  btn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(255,255,255,0.18)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  bars: {
    width: 19,
    height: 13,
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  bar: {
    width: 19,
    height: 2.1,
    borderRadius: 2,
  },
  midBar: {
    width: 14,
  },
});
