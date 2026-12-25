import { useEffect, useRef, useState } from 'react';
import { Animated, Easing } from 'react-native';

import { delayForSpeechChar, poseForSpeechChar } from './muniTourStorage';

type Params = {
  body: string;
  active: boolean;
  stepKey: number;
  reduceMotion: boolean;
};

/**
 * Drives natural-pace character reveal, phoneme-synced mouth poses,
 * and expressive syllable squash/tilt/nod animations while Muni speaks.
 */
export function useMuniTalkingSpeech({ body, active, stepKey, reduceMotion }: Params) {
  const [shownChars, setShownChars] = useState(0);
  const [poseIdx, setPoseIdx] = useState(0);
  const [talkLift] = useState(() => new Animated.Value(0));
  const [talkTilt] = useState(() => new Animated.Value(0));
  const [talkPulse] = useState(() => new Animated.Value(0));
  const skipRef = useRef(false);

  const isSpeaking = active && shownChars < body.length;

  // Soft perk-up when introducing a new step.
  useEffect(() => {
    if (!active || reduceMotion) return;
    Animated.sequence([
      Animated.timing(talkLift, { toValue: -6, duration: 180, easing: Easing.out(Easing.cubic), useNativeDriver: true }),
      Animated.spring(talkLift, { toValue: 0, damping: 18, stiffness: 160, useNativeDriver: true }),
    ]).start();
  }, [active, reduceMotion, stepKey, talkLift]);

  // Natural speech cadence + smooth uniform emphasis & gentle conversational head tilt.
  useEffect(() => {
    if (!active) return;
    if (reduceMotion) {
      const t = setTimeout(() => { setShownChars(body.length); setPoseIdx(7); }, 0);
      return () => clearTimeout(t);
    }

    let cancelled = false;
    let timer: ReturnType<typeof setTimeout> | null = null;
    let index = 0;
    let lastPose = 0;
    let lastSwitch = 0;
    let tiltDir = 1;
    skipRef.current = false;

    function animateSyllable(pose: number, sentenceEnd: boolean) {
      if (sentenceEnd) {
        Animated.parallel([
          Animated.spring(talkTilt, { toValue: 0, damping: 20, stiffness: 110, useNativeDriver: true }),
          Animated.timing(talkPulse, { toValue: 0, duration: 220, easing: Easing.out(Easing.quad), useNativeDriver: true }),
          Animated.timing(talkLift, { toValue: 0, duration: 220, easing: Easing.out(Easing.quad), useNativeDriver: true }),
        ]).start();
        return;
      }
      if (pose >= 2 && pose !== 7) {
        tiltDir = -tiltDir;
        Animated.parallel([
          Animated.sequence([
            Animated.timing(talkPulse, { toValue: 1, duration: 160, easing: Easing.out(Easing.quad), useNativeDriver: true }),
            Animated.timing(talkPulse, { toValue: 0, duration: 220, easing: Easing.inOut(Easing.quad), useNativeDriver: true }),
          ]),
          Animated.sequence([
            Animated.timing(talkLift, { toValue: -2.5, duration: 160, easing: Easing.out(Easing.quad), useNativeDriver: true }),
            Animated.timing(talkLift, { toValue: 0, duration: 220, easing: Easing.inOut(Easing.quad), useNativeDriver: true }),
          ]),
          Animated.spring(talkTilt, { toValue: tiltDir * 0.65, damping: 22, stiffness: 85, useNativeDriver: true }),
        ]).start();
      }
    }

    function tick() {
      if (cancelled || skipRef.current) return;
      if (index >= body.length) {
        setPoseIdx(7);
        animateSyllable(7, true);
        return;
      }
      const ch = body[index];
      index += 1;
      setShownChars(index);

      const nextPose = poseForSpeechChar(ch, lastPose, index);
      const now = Date.now();
      const isPause = (nextPose === 0 || nextPose === 7) && /[\s.,!?—]/.test(ch);
      if (nextPose !== lastPose && (isPause || now - lastSwitch >= 165)) {
        lastPose = nextPose;
        lastSwitch = now;
        setPoseIdx(nextPose);
        animateSyllable(nextPose, /[.!?]/.test(ch));
      }

      timer = setTimeout(tick, delayForSpeechChar(ch));
    }

    timer = setTimeout(() => {
      setShownChars(0);
      setPoseIdx(0);
      tick();
    }, 120);

    return () => {
      cancelled = true;
      if (timer) clearTimeout(timer);
    };
  }, [active, body, reduceMotion, stepKey, talkLift, talkPulse, talkTilt]);

  function settleNeutral() {
    skipRef.current = true;
    setPoseIdx(7);
    Animated.parallel([
      Animated.spring(talkTilt, { toValue: 0, damping: 20, stiffness: 120, useNativeDriver: true }),
      Animated.timing(talkPulse, { toValue: 0, duration: 180, useNativeDriver: true }),
      Animated.timing(talkLift, { toValue: 0, duration: 180, useNativeDriver: true }),
    ]).start();
  }

  function completeLine() {
    setShownChars(body.length);
    settleNeutral();
  }

  return { shownChars, poseIdx, isSpeaking, talkLift, talkTilt, talkPulse, completeLine, settleNeutral };
}
