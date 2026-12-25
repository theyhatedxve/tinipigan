import { useEffect, useState, type ReactNode } from 'react';
import {
  Animated,
  Easing,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { useIsFocused } from 'expo-router';

import { usePreferences } from '../context/PreferencesContext';

type ScreenTransitionProps = {
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
  distance?: number;
  duration?: number;
  replayOnFocus?: boolean;
};

/**
 * Lightweight native-driver entrance transition for screens and loaded sections.
 * Respects Reduce Motion automatically.
 */
export function ScreenTransition({
  children,
  style,
  distance = 10,
  duration = 240,
  replayOnFocus = false,
}: ScreenTransitionProps) {
  const { preferences } = usePreferences();
  const isFocused = useIsFocused();
  const [progress] = useState(() =>
    new Animated.Value(preferences.reduceMotion ? 1 : 0)
  );

  const shouldPlay = replayOnFocus ? isFocused : true;

  useEffect(() => {
    if (preferences.reduceMotion) {
      progress.setValue(1);
      return;
    }
    if (!shouldPlay) return;

    progress.setValue(0);
    const anim = Animated.timing(progress, {
      toValue: 1,
      duration,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    });
    anim.start();
    return () => anim.stop();
  }, [duration, preferences.reduceMotion, progress, shouldPlay]);

  if (preferences.reduceMotion) {
    return <Animated.View style={style}>{children}</Animated.View>;
  }

  return (
    <Animated.View
      style={[
        style,
        {
          opacity: progress,
          transform: [
            {
              translateY: progress.interpolate({
                inputRange: [0, 1],
                outputRange: [distance, 0],
              }),
            },
          ],
        },
      ]}
    >
      {children}
    </Animated.View>
  );
}
