import { useEffect, useState } from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';

import { usePreferences } from '../context/PreferencesContext';
import { radius, scaleFontSize, spacing, typography } from '../styles/theme';

const greetings = [
  { pose: require('../../assets/Mascot/talking-poses/01-closed.png'), quote: 'I’m listening. What’s on your mind?' },
  { pose: require('../../assets/Mascot/talking-poses/02-soft-open.png'), quote: 'Ready whenever you want to log or check something.' },
  { pose: require('../../assets/Mascot/talking-poses/03-ah.png'), quote: 'Small steps count. What shall we tackle first?' },
  { pose: require('../../assets/Mascot/talking-poses/04-eh.png'), quote: 'Everything stays private and encrypted on your device.' },
  { pose: require('../../assets/Mascot/talking-poses/05-ee.png'), quote: 'I can help you check your budget.' },
  { pose: require('../../assets/Mascot/talking-poses/06-oh.png'), quote: 'Want to see what’s on your schedule?' },
  { pose: require('../../assets/Mascot/talking-poses/07-oo.png'), quote: 'One thing at a time. What’s on your list?' },
  { pose: require('../../assets/Mascot/talking-poses/closed-mouth.png'), quote: 'Ask about your wallets, tasks, or medicine anytime.' },
  { pose: require('../../assets/Mascot/talking-poses/ah.png'), quote: 'Need a quick spending check before buying?' },
  { pose: require('../../assets/Mascot/talking-poses/ee.png'), quote: 'Let’s keep your day calm and organized.' },
  { pose: require('../../assets/Mascot/talking-poses/oh.png'), quote: 'Checking today’s reminders for you!' },
  { pose: require('../../assets/Mascot/talking-poses/oo.png'), quote: 'You’ve got this—just tell me what to track.' },
];
const GREETING_DURATION_MS = 10_000;

export function MascotTalkingPortrait() {
  const { palette, preferences } = usePreferences();
  const { reduceMotion, largeText } = preferences;
  const [greetingIndex, setGreetingIndex] = useState(() => Math.floor(Math.random() * greetings.length));
  const [loadedPoses, setLoadedPoses] = useState<Set<number>>(() => new Set());
  const ready = loadedPoses.size === greetings.length;

  useEffect(() => {
    if (reduceMotion || !ready) return;
    const timer = setTimeout(() => {
      const offset = 1 + Math.floor(Math.random() * (greetings.length - 1));
      setGreetingIndex((greetingIndex + offset) % greetings.length);
    }, GREETING_DURATION_MS);
    return () => clearTimeout(timer);
  }, [greetingIndex, ready, reduceMotion]);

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
      <View style={[styles.bubble, bubbleColors]}>
        <Text style={{ color: palette.text, fontSize, lineHeight: Math.ceil(fontSize * 1.4) }}>
          {greetings[greetingIndex].quote}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    width: '100%', flexDirection: 'row', alignItems: 'center', gap: spacing.sm,
    marginTop: spacing.sm, marginBottom: spacing.lg,
  },
  portrait: { width: 116, height: 126 },
  pressed: { opacity: 0.78 },
  frame: { ...StyleSheet.absoluteFill, width: '100%', height: '100%' },
  hidden: { opacity: 0 },
  bubble: {
    flex: 1, minWidth: 0, borderRadius: radius.lg, borderBottomLeftRadius: 4,
    borderWidth: 1, padding: spacing.md,
  },
});
