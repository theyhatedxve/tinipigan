import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import { Animated, Easing, Pressable, StyleSheet, Text, View } from 'react-native';
import { Pointer } from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { SplashAmbientBackdrop } from '../components/SplashAmbientBackdrop';
import { TinipiganSplashLogo } from '../components/TinipiganSplashLogo';
import { triggerHaptic } from '../logic/utils/haptics';
import { SPLASH_BACKGROUND } from '../styles/splash.styles';

type SplashScreenProps = {
  reduceMotion?: boolean;
  asOverlay?: boolean;
  readyToExit?: boolean;
  onStartExit?: () => void;
  onContinue?: () => void;
  onIntroFinish?: () => void;
};

export function SplashScreen({
  reduceMotion = false,
  asOverlay = false,
  readyToExit = true,
  onStartExit,
  onContinue,
  onIntroFinish,
}: SplashScreenProps) {
  const insets = useSafeAreaInsets();
  const skipAnim = reduceMotion || asOverlay;
  const interactive = Boolean(onContinue) && !asOverlay;
  const [introDone, setIntroDone] = useState(skipAnim);

  const [glowOpacity] = useState(() => new Animated.Value(skipAnim ? 1 : 0));
  const [upperRibbon] = useState(() => new Animated.Value(skipAnim ? 1 : 0));
  const [bar1] = useState(() => new Animated.Value(skipAnim ? 1 : 0));
  const [bar2] = useState(() => new Animated.Value(skipAnim ? 1 : 0));
  const [bar3] = useState(() => new Animated.Value(skipAnim ? 1 : 0));
  const [lowerRibbon] = useState(() => new Animated.Value(skipAnim ? 1 : 0));
  const [ringBurst] = useState(() => new Animated.Value(0));
  const [floatAnim] = useState(() => new Animated.Value(0));
  const [brandReveal] = useState(() => new Animated.Value(skipAnim ? 1 : 0));
  const [taglineReveal] = useState(() => new Animated.Value(skipAnim ? 1 : 0));
  const [promptReveal] = useState(() => new Animated.Value(skipAnim ? 1 : 0));
  const [pulse] = useState(() => new Animated.Value(1));
  const [logoZoom] = useState(() => new Animated.Value(1));
  const [logoTilt] = useState(() => new Animated.Value(0));
  const [stageOpacity] = useState(() => new Animated.Value(1));
  const [leaving, setLeaving] = useState(false);

  useEffect(() => {
    if (skipAnim) return;

    const easeOut = Easing.out(Easing.cubic);
    const barSpring = (val: Animated.Value, delay: number) =>
      Animated.sequence([
        Animated.delay(delay),
        Animated.spring(val, { toValue: 1, damping: 13, stiffness: 165, useNativeDriver: true }),
      ]);

    const intro = Animated.parallel([
      Animated.timing(glowOpacity, { toValue: 1, duration: 760, easing: easeOut, useNativeDriver: true }),
      Animated.sequence([
        Animated.delay(80),
        Animated.spring(upperRibbon, { toValue: 1, damping: 15, stiffness: 125, useNativeDriver: true }),
      ]),
      barSpring(bar1, 210),
      barSpring(bar2, 320),
      barSpring(bar3, 430),
      Animated.sequence([
        Animated.delay(470),
        Animated.spring(lowerRibbon, { toValue: 1, damping: 15, stiffness: 125, useNativeDriver: true }),
      ]),
      Animated.sequence([
        Animated.delay(640),
        Animated.timing(ringBurst, { toValue: 1, duration: 720, easing: easeOut, useNativeDriver: true }),
      ]),
      Animated.sequence([
        Animated.delay(740),
        Animated.timing(brandReveal, { toValue: 1, duration: 440, easing: easeOut, useNativeDriver: true }),
      ]),
      Animated.sequence([
        Animated.delay(920),
        Animated.timing(taglineReveal, { toValue: 1, duration: 420, easing: easeOut, useNativeDriver: true }),
      ]),
    ]);

    intro.start(({ finished }) => {
      if (finished) setIntroDone(true);
    });

    const floatLoop = Animated.loop(
      Animated.sequence([
        Animated.timing(floatAnim, { toValue: 1, duration: 2200, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
        Animated.timing(floatAnim, { toValue: 0, duration: 2200, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
      ]),
    );
    floatLoop.start();

    return () => {
      intro.stop();
      floatLoop.stop();
    };
  }, [bar1, bar2, bar3, brandReveal, floatAnim, glowOpacity, lowerRibbon, ringBurst, skipAnim, taglineReveal, upperRibbon]);

  // Reveal "Tap anywhere to continue" only after the intro completes for new users.
  useEffect(() => {
    if (!interactive || !introDone) return;
    if (skipAnim) {
      promptReveal.setValue(1);
      return;
    }
    const reveal = Animated.timing(promptReveal, {
      toValue: 1,
      duration: 420,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    });
    const pulseLoop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, { toValue: 0.55, duration: 1100, useNativeDriver: true }),
        Animated.timing(pulse, { toValue: 1, duration: 1100, useNativeDriver: true }),
      ]),
    );
    reveal.start();
    pulseLoop.start();
    return () => {
      reveal.stop();
      pulseLoop.stop();
    };
  }, [interactive, introDone, promptReveal, pulse, skipAnim]);

  // Returning user: logo fills the screen smoothly then fades out into Login.
  useEffect(() => {
    if (!onIntroFinish || interactive || asOverlay || !introDone || !readyToExit) return;
    if (reduceMotion) {
      onIntroFinish();
      return;
    }
    let revealTimer: ReturnType<typeof setTimeout> | null = null;
    const timer = setTimeout(() => {
      Animated.sequence([
        Animated.parallel([
          Animated.timing(taglineReveal, { toValue: 0, duration: 200, easing: Easing.in(Easing.quad), useNativeDriver: true }),
          Animated.timing(brandReveal, { toValue: 0, duration: 220, easing: Easing.in(Easing.quad), useNativeDriver: true }),
          Animated.timing(logoZoom, { toValue: 0.86, duration: 150, easing: Easing.inOut(Easing.quad), useNativeDriver: true }),
        ]),
        Animated.parallel([
          Animated.timing(logoZoom, { toValue: 18, duration: 720, easing: Easing.in(Easing.cubic), useNativeDriver: true }),
          Animated.timing(logoTilt, { toValue: 1, duration: 720, easing: Easing.in(Easing.quad), useNativeDriver: true }),
          Animated.sequence([
            Animated.delay(340),
            Animated.timing(stageOpacity, { toValue: 0, duration: 380, easing: Easing.out(Easing.quad), useNativeDriver: true }),
          ]),
        ]),
      ]).start(() => onIntroFinish());

      revealTimer = setTimeout(() => { onStartExit?.(); }, 560);
    }, 260);
    return () => {
      clearTimeout(timer);
      if (revealTimer) clearTimeout(revealTimer);
    };
  }, [asOverlay, brandReveal, interactive, introDone, logoTilt, logoZoom, onIntroFinish, onStartExit, readyToExit, reduceMotion, stageOpacity, taglineReveal]);

  // New user: waits for Tap anywhere to continue, then logo fills the screen and fades out into Onboarding.
  function handleContinue() {
    if (!onContinue || leaving) return;
    triggerHaptic('medium');
    if (reduceMotion) {
      onContinue();
      return;
    }
    setLeaving(true);
    const easeIn = Easing.in(Easing.cubic);

    Animated.stagger(90, [
      Animated.timing(promptReveal, { toValue: 0, duration: 200, easing: easeIn, useNativeDriver: true }),
      Animated.timing(taglineReveal, { toValue: 0, duration: 220, easing: easeIn, useNativeDriver: true }),
      Animated.timing(brandReveal, { toValue: 0, duration: 240, easing: easeIn, useNativeDriver: true }),
    ]).start(() => {
      Animated.sequence([
        Animated.timing(logoZoom, { toValue: 0.84, duration: 140, easing: Easing.inOut(Easing.quad), useNativeDriver: true }),
        Animated.parallel([
          Animated.timing(logoZoom, { toValue: 18, duration: 720, easing: Easing.in(Easing.cubic), useNativeDriver: true }),
          Animated.timing(logoTilt, { toValue: 1, duration: 720, easing: Easing.in(Easing.quad), useNativeDriver: true }),
          Animated.sequence([
            Animated.delay(340),
            Animated.timing(stageOpacity, { toValue: 0, duration: 380, easing: Easing.out(Easing.quad), useNativeDriver: true }),
          ]),
        ]),
      ]).start(() => onContinue());

      setTimeout(() => { onStartExit?.(); }, 360);
    });
  }

  const softFadeStyle = (val: Animated.Value, shift = 14) => ({
    opacity: val,
    transform: [
      { translateY: val.interpolate({ inputRange: [0, 1], outputRange: [shift, 0] }) },
      { scale: val.interpolate({ inputRange: [0, 1], outputRange: [0.95, 1] }) },
    ],
  });

  const content = (
    <Animated.View style={[styles.root, asOverlay && styles.overlay, { opacity: stageOpacity }]}>
      <StatusBar style="light" />

      <SplashAmbientBackdrop reduceMotion={skipAnim} opacity={glowOpacity} />

      <View style={styles.center}>
        <Animated.View
          style={{
            transform: [
              { scale: logoZoom },
              { rotate: logoTilt.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '-8deg'] }) },
            ],
          }}
        >
          <TinipiganSplashLogo
            size={162}
            upperRibbon={upperRibbon}
            bar1={bar1}
            bar2={bar2}
            bar3={bar3}
            lowerRibbon={lowerRibbon}
            ringBurst={ringBurst}
            floatAnim={floatAnim}
          />
        </Animated.View>

        <View style={styles.wordmarkWrap}>
          <Animated.Text
            numberOfLines={1}
            adjustsFontSizeToFit
            maxFontSizeMultiplier={1.2}
            style={[styles.brand, softFadeStyle(brandReveal, 12)]}
          >
            TINIPIGAN
          </Animated.Text>
          <Animated.Text style={[styles.tagline, softFadeStyle(taglineReveal, 10)]}>
            Your personal life, encrypted locally
          </Animated.Text>
        </View>
      </View>

      {interactive ? (
        <Animated.View
          style={[
            styles.promptWrap,
            {
              paddingBottom: Math.max(insets.bottom, 24) + 12,
              opacity: Animated.multiply(promptReveal, pulse),
              transform: [{ translateY: promptReveal.interpolate({ inputRange: [0, 1], outputRange: [12, 0] }) }],
            },
          ]}
        >
          <Pointer size={16} color="#E9D5FF" strokeWidth={2.1} />
          <Text style={styles.promptText}>Tap anywhere to continue</Text>
        </Animated.View>
      ) : null}
    </Animated.View>
  );

  if (interactive) {
    return (
      <Pressable accessibilityRole="button" accessibilityLabel="Tap anywhere to continue to Tinipigan setup"
        onPress={handleContinue} style={styles.interactiveOverlay}>
        {content}
      </Pressable>
    );
  }

  return (
    <View style={[styles.pressRoot, (asOverlay || Boolean(onIntroFinish)) && styles.overlay]}
      pointerEvents={asOverlay ? 'none' : 'auto'} accessibilityLabel="Tinipigan — Your Personal Life OS">
      {content}
    </View>
  );
}

const styles = StyleSheet.create({
  pressRoot: { flex: 1, backgroundColor: SPLASH_BACKGROUND },
  interactiveOverlay: { ...StyleSheet.absoluteFill, zIndex: 900, overflow: 'hidden' },
  root: { flex: 1, backgroundColor: SPLASH_BACKGROUND, justifyContent: 'space-between', overflow: 'hidden' },
  overlay: { ...StyleSheet.absoluteFill, zIndex: 999 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 20, paddingHorizontal: 24 },
  wordmarkWrap: { width: '100%', alignItems: 'center', gap: 8 },
  brand: { width: '100%', textAlign: 'center', color: '#FFFFFF', fontFamily: 'Lexend_800ExtraBold', fontSize: 32 },
  tagline: { width: '100%', textAlign: 'center', color: 'rgba(233, 213, 255, 0.76)', fontSize: 13, fontWeight: '500', letterSpacing: 0.3 },
  promptWrap: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 },
  promptText: { color: '#E9D5FF', fontSize: 14, fontWeight: '600', letterSpacing: 0.2 },
});
