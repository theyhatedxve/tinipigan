import { StatusBar } from 'expo-status-bar';
import { useEffect, useRef } from 'react';
import { Animated, Image, View } from 'react-native';

import { splashStyles as styles } from '../styles/splash.styles';

const SPLASH_IMAGE = require('../../assets/tinipigan-splash.png');

type SplashScreenProps = {
  reduceMotion?: boolean;
  asOverlay?: boolean;
};

export function SplashScreen({
  reduceMotion = false,
  asOverlay = false,
}: SplashScreenProps) {
  const opacity = useRef(
    new Animated.Value(reduceMotion || asOverlay ? 1 : 0.85)
  ).current;

  useEffect(() => {
    if (reduceMotion || asOverlay) {
      opacity.setValue(1);
      return;
    }

    const anim = Animated.timing(opacity, {
      toValue: 1,
      duration: 350,
      useNativeDriver: true,
    });
    anim.start();
    return () => anim.stop();
  }, [asOverlay, opacity, reduceMotion]);

  return (
    <View
      style={[styles.container, asOverlay && styles.overlayContainer]}
      pointerEvents={asOverlay ? 'none' : 'auto'}
      accessibilityLabel="Tinipigan — Your Personal Life OS"
    >
      <StatusBar style="light" translucent />
      <Animated.View style={[styles.imageWrap, { opacity }]}>
        <Image
          source={SPLASH_IMAGE}
          style={styles.image}
          resizeMode="cover"
          accessibilityIgnoresInvertColors
        />
      </Animated.View>
    </View>
  );
}
