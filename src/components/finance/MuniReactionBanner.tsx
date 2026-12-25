import { useCallback, useEffect, useRef, useState } from 'react';
import {
  Animated,
  Easing,
  Image,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { usePreferences } from '../../context/PreferencesContext';
import {
  subscribeFinanceReaction,
  type FinanceReactionEvent,
} from '../../logic/finance/muniFinanceReaction';
import { AppIcon } from '../AppIcon';

const DISPLAY_MS = 3800;

export function MuniReactionBanner() {
  const insets = useSafeAreaInsets();
  const { palette, isDark, preferences } = usePreferences();
  const [reaction, setReaction] = useState<FinanceReactionEvent | null>(null);
  const [anim] = useState(() => new Animated.Value(0));
  const [pop] = useState(() => new Animated.Value(0.85));
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const dismiss = useCallback(() => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    if (preferences.reduceMotion) {
      anim.setValue(0);
      setReaction(null);
      return;
    }
    Animated.timing(anim, {
      toValue: 0,
      duration: 200,
      easing: Easing.in(Easing.cubic),
      useNativeDriver: true,
    }).start(({ finished }) => {
      if (finished) setReaction(null);
    });
  }, [anim, preferences.reduceMotion]);

  useEffect(() => {
    return subscribeFinanceReaction((event) => {
      if (timerRef.current) clearTimeout(timerRef.current);
      setReaction(event);
      if (preferences.reduceMotion) {
        anim.setValue(1);
        pop.setValue(1);
      } else {
        anim.setValue(0);
        pop.setValue(0.8);
        Animated.parallel([
          Animated.spring(anim, {
            toValue: 1,
            damping: 16,
            stiffness: 220,
            useNativeDriver: true,
          }),
          Animated.spring(pop, {
            toValue: 1,
            damping: 12,
            stiffness: 260,
            useNativeDriver: true,
          }),
        ]).start();
      }
      timerRef.current = setTimeout(dismiss, DISPLAY_MS);
    });
  }, [anim, dismiss, pop, preferences.reduceMotion]);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  if (!reaction) return null;

  const accent =
    reaction.kind === 'income'
      ? '#16A34A'
      : reaction.overspent
        ? '#E11D48'
        : palette.primary;

  const translateY = anim.interpolate({
    inputRange: [0, 1],
    outputRange: [28, 0],
  });

  return (
    <Animated.View
      pointerEvents="box-none"
      style={[
        styles.wrap,
        {
          bottom: Math.max(insets.bottom, 12) + 14,
          opacity: anim,
          transform: [{ translateY }],
        },
      ]}
    >
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${reaction.title}. ${reaction.text}. Tap to dismiss`}
        onPress={dismiss}
        style={[
          styles.card,
          {
            backgroundColor: isDark ? '#1E152E' : '#FFFFFF',
            borderColor: isDark ? 'rgba(255,255,255,0.12)' : 'rgba(43,13,79,0.1)',
          },
        ]}
      >
        <View style={[styles.accentBar, { backgroundColor: accent }]} />
        <Animated.View style={{ transform: [{ scale: pop }] }}>
          <Image source={reaction.pose} style={styles.mascot} resizeMode="contain" />
        </Animated.View>
        <View style={styles.copy}>
          <Text style={[styles.title, { color: accent }]} numberOfLines={1}>
            Muni · {reaction.title}
          </Text>
          <Text
            style={[styles.body, { color: isDark ? '#F3EEFA' : '#24183A' }]}
            numberOfLines={2}
          >
            {reaction.text}
          </Text>
        </View>
        <AppIcon name="x" size={16} color={palette.muted} />
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    position: 'absolute',
    left: 16,
    right: 16,
    zIndex: 60,
  },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 10,
    paddingRight: 14,
    paddingLeft: 0,
    borderRadius: 20,
    borderWidth: 1,
    overflow: 'hidden',
    elevation: 8,
    shadowColor: '#160B29',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.2,
    shadowRadius: 16,
  },
  accentBar: {
    width: 5,
    alignSelf: 'stretch',
    marginRight: 2,
  },
  mascot: {
    width: 60,
    height: 60,
  },
  copy: {
    flex: 1,
    gap: 2,
  },
  title: {
    fontSize: 12,
    fontWeight: '800',
    letterSpacing: 0.2,
  },
  body: {
    fontSize: 13,
    lineHeight: 18,
    fontWeight: '500',
  },
});
