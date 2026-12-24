import { useEffect, useState } from 'react';
import { Animated, Image, Pressable, StyleSheet, Text, View } from 'react-native';

import { usePreferences } from '../context/PreferencesContext';
import { radius, scaleFontSize, spacing, typography } from '../styles/theme';

const greetings = [
  {
    pose: require('../../assets/Mascot/talking-poses/closed-mouth.png'),
    quote: 'I’m listening. What’s on your mind?',
  },
  {
    pose: require('../../assets/Mascot/talking-poses/ah.png'),
    quote: 'Small steps count. What shall we tackle first?',
  },
  {
    pose: require('../../assets/Mascot/talking-poses/ee.png'),
    quote: 'I can help you check your budget.',
  },
  {
    pose: require('../../assets/Mascot/talking-poses/oh.png'),
    quote: 'Want to see what’s on your schedule?',
  },
  {
    pose: require('../../assets/Mascot/talking-poses/oo.png'),
    quote: 'One thing at a time. What’s on your list?',
  },
];
const GREETING_DURATION_MS = 10_000;

export function MascotTalkingPortrait() {
  const { palette, preferences } = usePreferences();
  const { reduceMotion, largeText } = preferences;
  const [greetingIndex, setGreetingIndex] = useState(() => Math.floor(Math.random() * greetings.length));
  const [loadedPoses, setLoadedPoses] = useState<Set<number>>(() => new Set());
  const [pop] = useState(() => new Animated.Value(1));
  const ready = loadedPoses.size === greetings.length;

  useEffect(() => {
    if (reduceMotion || !ready) return;
    const timer = setTimeout(() => {
      const offset = 1 + Math.floor(Math.random() * (greetings.length - 1));
      setGreetingIndex((greetingIndex + offset) % greetings.length);
    }, GREETING_DURATION_MS);
    return () => clearTimeout(timer);
  }, [greetingIndex, ready, reduceMotion]);

  useEffect(() => {
    if (reduceMotion || !ready) {
      pop.setValue(1);
      return;
    }
    pop.setValue(0);
    const animation = Animated.timing(pop, {
      toValue: 1, duration: 180, useNativeDriver: true, isInteraction: false,
    });
    animation.start();
    return () => animation.stop();
  }, [greetingIndex, pop, ready, reduceMotion]);

  const fontSize = scaleFontSize(typography.body, largeText);
  const bubbleColors = { backgroundColor: palette.surface, borderColor: palette.border };

  function showNextGreeting() {
    const offset = 1 + Math.floor(Math.random() * (greetings.length - 1));
    setGreetingIndex((greetingIndex + offset) % greetings.length);
  }

  return (
    <View style={styles.row}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Change Muni’s greeting"
        onPress={showNextGreeting}
        style={({ pressed }) => [styles.portrait, pressed && styles.pressed]}
      >
        {greetings.map(({ pose }, index) => (
          (!reduceMotion || index === greetingIndex) && (
            <Image
              key={index}
              accessible={false}
              source={pose}
              resizeMode="contain"
              resizeMethod="resize"
              fadeDuration={0}
              onLoad={() => setLoadedPoses(previous => new Set(previous).add(index))}
              style={[styles.frame, index !== greetingIndex && styles.hidden]}
            />
          )
        ))}
      </Pressable>
      <Animated.View style={[
        styles.bubble, bubbleColors,
        {
          opacity: pop,
          transform: [{ scale: pop.interpolate({ inputRange: [0, 1], outputRange: [0.94, 1] }) }],
        },
      ]}>
        <Text style={{ color: palette.text, fontSize, lineHeight: Math.ceil(fontSize * 1.4) }}>
          {greetings[greetingIndex].quote}
        </Text>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    width: '100%', flexDirection: 'row', alignItems: 'center', gap: spacing.sm,
    marginTop: spacing.sm, marginBottom: spacing.lg,
  },
  portrait: { width: 100, height: 110 },
  pressed: { opacity: 0.78 },
  frame: { ...StyleSheet.absoluteFill, width: '100%', height: '100%' },
  hidden: { opacity: 0 },
  bubble: {
    flex: 1, minWidth: 0, borderRadius: radius.lg, borderBottomLeftRadius: 4,
    borderWidth: 1, padding: spacing.md,
  },
});
