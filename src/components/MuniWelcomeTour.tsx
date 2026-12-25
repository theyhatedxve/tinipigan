import { useEffect, useMemo, useState } from 'react';
import {
  Animated, Easing, Image, Modal, Pressable, StyleSheet, Text,
  useWindowDimensions, View, type ImageSourcePropType,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ChevronLeft, ChevronRight } from 'lucide-react-native';

import { usePreferences } from '../context/PreferencesContext';
import { getMuniTourSteps } from '../logic/mascot/muniTourStorage';
import { useMuniTalkingSpeech } from '../logic/mascot/useMuniTalkingSpeech';
import { triggerHaptic } from '../logic/utils/haptics';
import { scaleFontSize } from '../styles/theme';

const TALKING_POSES: readonly ImageSourcePropType[] = [
  require('../../assets/Mascot/talking-poses/01-closed.png'),
  require('../../assets/Mascot/talking-poses/02-soft-open.png'),
  require('../../assets/Mascot/talking-poses/03-ah.png'),
  require('../../assets/Mascot/talking-poses/04-eh.png'),
  require('../../assets/Mascot/talking-poses/05-ee.png'),
  require('../../assets/Mascot/talking-poses/06-oh.png'),
  require('../../assets/Mascot/talking-poses/07-oo.png'),
  require('../../assets/Mascot/talking-poses/closed-mouth.png'),
  require('../../assets/Mascot/talking-poses/ah.png'),
  require('../../assets/Mascot/talking-poses/ee.png'),
  require('../../assets/Mascot/talking-poses/oh.png'),
  require('../../assets/Mascot/talking-poses/oo.png'),
];

type Props = {
  visible: boolean;
  onFinish: () => void;
};

export function MuniWelcomeTour({ visible, onFinish }: Props) {
  const { palette, isDark, preferences } = usePreferences();
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const steps = useMemo(() => getMuniTourSteps(preferences.displayName), [preferences.displayName]);

  const [stepIndex, setStepIndex] = useState(0);
  const [flyingBack, setFlyingBack] = useState(false);
  const [backdrop] = useState(() => new Animated.Value(0));
  const [cardAnim] = useState(() => new Animated.Value(0));
  const [fly] = useState(() => new Animated.Value(0));

  const current = steps[stepIndex] ?? steps[0];
  const size = (v: number) => scaleFontSize(v, preferences.largeText);
  const speech = useMuniTalkingSpeech({
    body: current.body,
    active: visible && !flyingBack,
    stepKey: stepIndex,
    reduceMotion: preferences.reduceMotion,
  });

  useEffect(() => {
    if (!visible) return;
    backdrop.setValue(0);
    cardAnim.setValue(0);
    fly.setValue(0);
    if (preferences.reduceMotion) {
      backdrop.setValue(1);
      cardAnim.setValue(1);
      return;
    }
    Animated.parallel([
      Animated.timing(backdrop, { toValue: 1, duration: 280, useNativeDriver: true }),
      Animated.spring(cardAnim, { toValue: 1, damping: 20, stiffness: 220, useNativeDriver: true }),
    ]).start();
  }, [backdrop, cardAnim, fly, preferences.reduceMotion, visible]);

  function finishWithFlyBack() {
    if (flyingBack) return;
    triggerHaptic('success');
    if (preferences.reduceMotion) {
      onFinish();
      return;
    }
    setFlyingBack(true);
    speech.settleNeutral();
    Animated.parallel([
      Animated.timing(cardAnim, { toValue: 0, duration: 240, easing: Easing.in(Easing.cubic), useNativeDriver: true }),
      Animated.timing(backdrop, { toValue: 0, duration: 540, easing: Easing.out(Easing.cubic), useNativeDriver: true }),
      Animated.timing(fly, { toValue: 1, duration: 720, easing: Easing.inOut(Easing.cubic), useNativeDriver: true }),
    ]).start(() => {
      setFlyingBack(false);
      onFinish();
    });
  }

  function handleNext() {
    if (speech.isSpeaking) {
      speech.completeLine();
      return;
    }
    if (stepIndex < steps.length - 1) {
      triggerHaptic('selection');
      setStepIndex((idx) => idx + 1);
      return;
    }
    finishWithFlyBack();
  }

  function handleBack() {
    if (stepIndex === 0 || flyingBack) return;
    triggerHaptic('light');
    setStepIndex((idx) => idx - 1);
  }

  const targetX = -(width * 0.29);
  const targetY = -(height * 0.5) + insets.top + 178;

  const muniTransform = {
    opacity: fly.interpolate({ inputRange: [0, 0.86, 1], outputRange: [1, 1, 0] }),
    transform: [
      { translateX: fly.interpolate({ inputRange: [0, 1], outputRange: [0, targetX] }) },
      { translateY: Animated.add(speech.talkLift, fly.interpolate({ inputRange: [0, 1], outputRange: [0, targetY] })) },
      { rotate: speech.talkTilt.interpolate({ inputRange: [-1, 1], outputRange: ['-2.5deg', '2.5deg'] }) },
      { scale: Animated.multiply(
        speech.talkPulse.interpolate({ inputRange: [0, 1], outputRange: [1, 1.02] }),
        fly.interpolate({ inputRange: [0, 1], outputRange: [1, 0.58] }),
      ) },
    ],
  };

  const cardStyle = {
    opacity: cardAnim,
    transform: [{ translateY: cardAnim.interpolate({ inputRange: [0, 1], outputRange: [24, 0] }) }],
  };

  if (!visible) return null;

  return (
    <Modal visible transparent hardwareAccelerated statusBarTranslucent animationType="none" onRequestClose={finishWithFlyBack}>
      <View style={styles.root}>
        <Animated.View style={[styles.backdrop, { opacity: backdrop }]} pointerEvents="none" />

        <View style={styles.centerStage}>
          <Animated.View style={[styles.mascotBox, muniTransform]}>
            {TALKING_POSES.map((pose, idx) => (
              <Image
                key={idx}
                accessible={false}
                source={pose}
                resizeMode="contain"
                resizeMethod="resize"
                fadeDuration={0}
                style={[styles.poseFrame, idx !== speech.poseIdx && styles.hidden]}
              />
            ))}
          </Animated.View>

          <Animated.View style={[styles.card, { backgroundColor: palette.surface, borderColor: palette.border }, cardStyle]}>
            <View style={styles.cardTop}>
              <View style={[styles.badge, { backgroundColor: palette.primaryLight }]}>
                <Text style={[styles.badgeText, { color: palette.primary, fontSize: size(10) }]}>{current.badge}</Text>
              </View>
              <Pressable accessibilityRole="button" onPress={finishWithFlyBack} hitSlop={8}>
                <Text style={[styles.skipText, { color: palette.muted, fontSize: size(12) }]}>Skip</Text>
              </Pressable>
            </View>

            <Pressable onPress={() => speech.isSpeaking && speech.completeLine()}>
              <Text style={[styles.title, { color: palette.text, fontSize: size(18) }]}>{current.title}</Text>
              <Text style={[styles.body, { color: isDark ? '#D5CBE6' : '#4E4360', fontSize: size(14) }]}>
                {current.body.slice(0, speech.shownChars)}
              </Text>
            </Pressable>

            <View style={styles.footer}>
              <View style={styles.dots}>
                {steps.map((_, idx) => (
                  <View
                    key={idx}
                    style={[styles.dot, { backgroundColor: idx === stepIndex ? palette.primary : palette.border, width: idx === stepIndex ? 18 : 6 }]}
                  />
                ))}
              </View>

              <View style={styles.actions}>
                {stepIndex > 0 ? (
                  <Pressable accessibilityRole="button" accessibilityLabel="Previous tip" onPress={handleBack}
                    style={[styles.backBtn, { backgroundColor: palette.primaryLight }]}>
                    <ChevronLeft size={17} color={palette.primary} strokeWidth={2.4} />
                  </Pressable>
                ) : null}

                <Pressable accessibilityRole="button" onPress={handleNext}
                  style={({ pressed }) => [styles.nextBtn, { backgroundColor: palette.primary }, pressed && { opacity: 0.84 }]}>
                  <Text style={[styles.nextText, { color: palette.primaryText, fontSize: size(13) }]}>
                    {stepIndex === steps.length - 1 ? "Let's go!" : 'Next'}
                  </Text>
                  <ChevronRight size={16} color={palette.primaryText} strokeWidth={2.4} />
                </Pressable>
              </View>
            </View>
          </Animated.View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, justifyContent: 'center', alignItems: 'center', paddingHorizontal: 22 },
  backdrop: { ...StyleSheet.absoluteFill, backgroundColor: 'rgba(14, 8, 28, 0.78)' },
  centerStage: { width: '100%', maxWidth: 380, alignItems: 'center', gap: 6 },
  mascotBox: { width: 268, height: 268, alignItems: 'center', justifyContent: 'center' },
  poseFrame: { ...StyleSheet.absoluteFill, width: '100%', height: '100%' },
  hidden: { opacity: 0 },
  card: { width: '100%', borderRadius: 24, borderWidth: StyleSheet.hairlineWidth, padding: 18, gap: 10, elevation: 14 },
  cardTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  badge: { flexDirection: 'row', alignItems: 'center', gap: 5, paddingHorizontal: 10, paddingVertical: 4, borderRadius: 999 },
  badgeText: { fontWeight: '800', letterSpacing: 0.8 },
  skipText: { fontWeight: '700' },
  title: { fontWeight: '800', letterSpacing: -0.3, marginBottom: 6 },
  body: { lineHeight: 21, minHeight: 64 },
  footer: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 6 },
  dots: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  dot: { height: 6, borderRadius: 3 },
  actions: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  backBtn: { width: 38, height: 38, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  nextBtn: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 16, height: 38, borderRadius: 12 },
  nextText: { fontWeight: '800' },
});
