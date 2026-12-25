import { useEffect, useState } from 'react';
import { Animated, Easing, StyleSheet } from 'react-native';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';

import { useAuth } from '../context/AuthContext';
import { usePreferences } from '../context/PreferencesContext';
import { useAuthRedirect } from '../logic/auth/useAuthRedirect';
import { PinMigrationScreen } from '../screens/PinMigrationScreen';
import { SplashScreen } from '../screens/SplashScreen';
import { MascotOverlay } from './MascotOverlay';

export function AuthGate() {
  const { status, isPrivacyMasked, needsPinUpgrade } = useAuth();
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

  const rootFade = preferences.reduceMotion ? 'none' : 'fade';
  const pushSlide = preferences.reduceMotion ? 'none' : 'slide_from_right';
  const sheetSlide = preferences.reduceMotion ? 'none' : 'slide_from_bottom';

  return (
    <>
      <StatusBar style={showSplash || isDark ? 'light' : 'dark'} />
      <Animated.View style={[styles.stackWrap, { backgroundColor: palette.background }, stackStyle]}>
        <Stack
          screenOptions={{
            headerShown: false,
            animation: pushSlide,
            animationDuration: 260,
            gestureEnabled: true,
            contentStyle: { backgroundColor: palette.background },
          }}
        >
          <Stack.Screen name="(tabs)" options={{ animation: rootFade, animationDuration: 220 }} />
          <Stack.Screen name="(auth)" options={{ animation: rootFade, animationDuration: 240 }} />
          <Stack.Screen name="desktop/index" options={{ animation: rootFade, animationDuration: 220 }} />
          <Stack.Screen name="notes/[noteId]" options={{ animation: sheetSlide }} />
          <Stack.Screen name="tasks/[taskId]" options={{ animation: sheetSlide }} />
          <Stack.Screen name="calendar/[eventId]" options={{ animation: sheetSlide }} />
          <Stack.Screen name="finance/transactions/new" options={{ animation: sheetSlide }} />
          <Stack.Screen name="finance/accounts/new" options={{ animation: sheetSlide }} />
          <Stack.Screen name="finance/accounts/[accountId]" options={{ animation: sheetSlide }} />
          <Stack.Screen name="finance/categories/new" options={{ animation: sheetSlide }} />
          <Stack.Screen name="finance/categories/[categoryId]" options={{ animation: sheetSlide }} />
        </Stack>
      </Animated.View>
      {status === 'unlocked' && !needsPinUpgrade && !isPrivacyMasked && !showSplash ? <MascotOverlay /> : null}
      {status === 'unlocked' && needsPinUpgrade && !showSplash ? <PinMigrationScreen /> : null}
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
