import { useEffect, useState } from 'react';
import { Animated, Easing } from 'react-native';

import { usePreferences } from '../context/PreferencesContext';
import { MASCOT_IMAGES } from '../logic/mascot/mascotConfig';

type Props = { pose: keyof typeof MASCOT_IMAGES; size: number };

export function AnimatedMascot({ pose, size }: Props) {
  const { preferences } = usePreferences();
  const [motion] = useState(() => new Animated.Value(0));
  const cheering = pose === 'celebrate';
  const resting = pose === 'rest';

  useEffect(() => {
    motion.setValue(0);
    if (preferences.reduceMotion) return;
    const duration = cheering ? 260 : resting ? 1600 : 850;
    const move = (toValue: number) => Animated.timing(motion, {
      toValue, duration, easing: Easing.inOut(Easing.sin), useNativeDriver: true,
      isInteraction: false,
    });
    const animation = Animated.loop(Animated.sequence([move(1), move(0)]), {
      iterations: cheering ? 3 : 2,
    });
    animation.start();
    return () => animation.stop();
  }, [motion, cheering, resting, preferences.reduceMotion, pose]);

  return (
    <Animated.Image
      accessible={false}
      source={MASCOT_IMAGES[pose]}
      resizeMode="contain"
      style={{
        width: size, height: size,
        transform: [
          { translateY: motion.interpolate({
            inputRange: [0, 1], outputRange: [0, cheering ? -14 : resting ? -2 : -5],
          }) },
          { rotate: motion.interpolate({
            inputRange: [0, 1], outputRange: ['0deg', cheering ? '9deg' : resting ? '0deg' : '-4deg'],
          }) },
          { scale: motion.interpolate({
            inputRange: [0, 1], outputRange: [1, cheering ? 1.12 : 1.035],
          }) },
        ],
      }}
    />
  );
}
