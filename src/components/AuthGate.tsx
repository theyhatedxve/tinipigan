import { useEffect, useState } from 'react';
import { Animated, Easing, StyleSheet } from 'react-native';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';

import { useAuth } from '../context/AuthContext';
import { usePreferences } from '../context/PreferencesContext';
import { useAuthRedirect } from '../logic/auth/useAuthRedirect';
import { SplashScreen } from '../screens/SplashScreen';
import { MascotOverlay } from './MascotOverlay';

export function AuthGate() {
  const { status, isPrivacyMasked } = useAuth();
  const { isDark, palette, preferences } = usePreferences();
  const [onboardingReady, setOnboardingReady] = useState(false);
  const [onboardingEntering, setOnboardingEntering] = useState(false);
  const [launchSplashDone, setLaunchSplashDone] = useState(false);
  const [enterAnim] = useState(() => new Animated.Value(1));
  useAuthRedirect(status);

  const showOnboardingSplash = status === 'needs_setup' && !onboardingReady;
  const showLaunchSplash =
    status === 'loading' ||
    ((status === 'locked' || status === 'unlocked') &&
      !preferences.reduceMotion &&
      !launchSplashDone);
  const showSplash = showOnboardingSplash || showLaunchSplash;

  useEffect(() => {
    if (preferences.reduceMotion) {
      enterAnim.setValue(1);
      return;
    }
    if (showOnboardingSplash && !onboardingEntering) {
      enterAnim.setValue(0);
      return;
    }
    if (onboardingEntering) {
      const anim = Animated.timing(enterAnim, {
        toValue: 1,
        duration: 440,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      });
      anim.start();
      return () => anim.stop();
    }
    enterAnim.setValue(1);
  }, [enterAnim, onboardingEntering, preferences.reduceMotion, showOnboardingSplash]);

  const stackStyle = preferences.reduceMotion
    ? undefined
    : {
        opacity: enterAnim.interpolate({ inputRange: [0, 1], outputRange: [0.3, 1] }),
        transform: [
          { translateX: enterAnim.interpolate({ inputRange: [0, 1], outputRange: [32, 0] }) },
          { scale: enterAnim.interpolate({ inputRange: [0, 1], outputRange: [0.95, 1] }) },
        ],
      };

  return (
    <>
      <StatusBar style={showSplash || isDark ? 'light' : 'dark'} />
      <Animated.View style={[styles.stackWrap, { backgroundColor: palette.background }, stackStyle]}>
        <Stack
          screenOptions={{
            headerShown: false,
            animation: preferences.reduceMotion ? 'none' : 'fade_from_bottom',
            animationDuration: 280,
            contentStyle: { backgroundColor: palette.background },
          }}
        />
      </Animated.View>
      {status === 'unlocked' && !isPrivacyMasked && !showSplash ? <MascotOverlay /> : null}
      {showSplash ? (
        <SplashScreen
          reduceMotion={preferences.reduceMotion}
          readyToExit={status === 'locked' || status === 'unlocked'}
          onStartExit={showOnboardingSplash ? () => setOnboardingEntering(true) : undefined}
          onContinue={showOnboardingSplash ? () => setOnboardingReady(true) : undefined}
          onIntroFinish={showOnboardingSplash ? undefined : () => setLaunchSplashDone(true)}
        />
      ) : null}
      {isPrivacyMasked ? <SplashScreen reduceMotion asOverlay /> : null}
    </>
  );
}

const styles = StyleSheet.create({
  stackWrap: { flex: 1 },
});
