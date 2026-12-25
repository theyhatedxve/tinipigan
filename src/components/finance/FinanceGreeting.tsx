import { useEffect, useState, type ReactNode } from 'react';
import { Animated, Image, Pressable, StyleSheet, Text, View, type ImageSourcePropType, type StyleProp, type ViewStyle } from 'react-native';
import { Shirt } from 'lucide-react-native';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';

import { usePreferences } from '../../context/PreferencesContext';
import { muniDayPeriod } from '../../logic/dashboard/muniHomeMessages';
import { MASCOT_CONFIG } from '../../logic/mascot/mascotConfig';
import { getMuniScene } from '../../logic/mascot/muniLooks';
import { useLocalWeather } from '../../logic/weather/useLocalWeather';
import { scaleFontSize } from '../../styles/theme';

export const GREETING_TOP = '#09070F';
const footerInset = 18;

type Props = {
  message: string;
  children: ReactNode;
  overlayFooter?: boolean;
  footerContentStyle?: StyleProp<ViewStyle>;
  headerAction?: ReactNode;
  sceneHeader?: ReactNode;
  mascotImage?: ImageSourcePropType;
  hideMascot?: boolean;
  onCustomize?: () => void;
};

export function FinanceGreeting({
  message, children, headerAction, onCustomize, overlayFooter, footerContentStyle, sceneHeader,
  mascotImage, hideMascot = false,
}: Props) {
  const { preferences } = usePreferences();
  const { atmosphere } = useLocalWeather();
  const [sceneHeight, setSceneHeight] = useState(0);
  const [mascotOpacity] = useState(() => new Animated.Value(hideMascot ? 0 : 1));
  const [mascotScale] = useState(() => new Animated.Value(hideMascot ? 0.9 : 1));

  useEffect(() => {
    if (hideMascot) {
      mascotOpacity.setValue(0);
      mascotScale.setValue(0.9);
      return;
    }
    if (preferences.reduceMotion) {
      mascotOpacity.setValue(1);
      mascotScale.setValue(1);
      return;
    }
    Animated.parallel([
      Animated.timing(mascotOpacity, { toValue: 1, duration: 220, useNativeDriver: true }),
      Animated.spring(mascotScale, { toValue: 1, damping: 14, stiffness: 220, useNativeDriver: true }),
    ]).start();
  }, [hideMascot, mascotOpacity, mascotScale, preferences.reduceMotion]);
  const { look, background } = getMuniScene(
    preferences.muniLook, preferences.muniBackground, atmosphere,
  );
  const font = (value: number) => scaleFontSize(value, preferences.largeText);
  const topShade = sceneHeader ? '#27123D' : GREETING_TOP;
  const now = new Date();
  const period = muniDayPeriod(now);
  const date = now.toLocaleDateString('en-US', {
    weekday: 'long', month: 'long', day: 'numeric',
  });
  const name = preferences.displayName.trim().split(/\s+/)[0];

  const footer = (
    <View style={styles.footer}>
      {overlayFooter && sceneHeight > 0 && (
        <View pointerEvents="none" style={styles.frost}>
          {/* Match the scene's cover crop while clipping the blur to the shortcuts. */}
          <Image
            accessible={false}
            source={background.image}
            resizeMode="cover"
            blurRadius={10}
            style={[styles.blurredScene, { height: sceneHeight }]}
          />
        </View>
      )}
      {footerContentStyle ? <View style={footerContentStyle}>{children}</View> : children}
    </View>
  );
  const mascot = (
    <Image source={mascotImage ?? look.image} style={[styles.image, onCustomize ? styles.homeImage : styles.financeImage]}
      resizeMode="contain" resizeMethod="resize" />
  );

  return (
    <View style={styles.card}>
      <View
        style={sceneHeader ? undefined : styles.scene}
        onLayout={overlayFooter ? event => setSceneHeight(event.nativeEvent.layout.height) : undefined}
      >
        <Image
          accessible={false}
          source={background.image}
          resizeMode="cover"
          style={styles.sceneBg}
        />
        <View style={StyleSheet.absoluteFill} pointerEvents="none">
          <Svg width="100%" height="100%">
            <Defs>
              {sceneHeader ? (
                <LinearGradient id="muniShade" x1="0%" x2="0%" y1="0%" y2="100%">
                  <Stop offset="0%" stopColor={GREETING_TOP} stopOpacity={1} />
                  <Stop offset="9%" stopColor={topShade} stopOpacity={0.94} />
                  <Stop offset="15%" stopColor={topShade} stopOpacity={0.42} />
                  <Stop offset="20%" stopColor={topShade} stopOpacity={0} />
                  <Stop offset="100%" stopColor={topShade} stopOpacity={0} />
                </LinearGradient>
              ) : (
                <LinearGradient id="muniShade" x1="0%" x2="0%" y1="0%" y2="100%">
                  <Stop offset="0%" stopColor={topShade} stopOpacity={1} />
                  <Stop offset="12%" stopColor={topShade} stopOpacity={0.96} />
                  <Stop offset="27%" stopColor={GREETING_TOP} stopOpacity={0.77} />
                  <Stop offset="42%" stopColor="#170E30" stopOpacity={0.46} />
                  <Stop offset="60%" stopColor="#22153D" stopOpacity={0} />
                  <Stop offset="100%" stopColor="#22153D" stopOpacity={0} />
                </LinearGradient>
              )}
            </Defs>
            <Rect width="100%" height="100%" fill="url(#muniShade)" />
          </Svg>
        </View>
        {sceneHeader}
        <View style={[styles.heading, sceneHeader ? styles.headingBelowHeader : undefined]}>
          {headerAction}
          <View style={{ flex: 1 }}>
            <Text style={[styles.date, { fontSize: font(11) }]}>{date.toUpperCase()}</Text>
            <Text accessibilityRole="header" style={[styles.greeting, { fontSize: font(22) }]}>
              Good {period}{name && preferences.displayName !== 'Tinipigan User' ? (
                <Text>, <Text style={styles.name}>{name}</Text></Text>
              ) : null}!
            </Text>
          </View>
        </View>
        <View style={styles.row}>
          <Animated.View
            pointerEvents={hideMascot ? 'none' : 'auto'}
            style={[
              styles.mascot,
              onCustomize && styles.homeMascot,
              { opacity: mascotOpacity, transform: [{ scale: mascotScale }] },
            ]}
          >
            {onCustomize ? (
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Customize Muni"
                accessibilityHint="Choose an outfit or background"
                onPress={onCustomize}
                style={({ pressed }) => [styles.mascotFill, pressed && { opacity: 0.8 }]}
              >
                {mascot}
                <View style={styles.edit}><Shirt size={15} color="#301852" /></View>
              </Pressable>
            ) : (
              mascot
            )}
          </Animated.View>
          <View style={styles.bubble}>
            <Text style={{ color: '#D8BDFF', fontSize: font(13), fontWeight: '700' }}>
              {MASCOT_CONFIG.name}
            </Text>
            <Text style={{ color: '#FFFFFF', fontSize: font(13), lineHeight: font(18) }}>
              {message}
            </Text>
          </View>
        </View>
        {overlayFooter && footer}
      </View>
      {!overlayFooter && footer}
    </View>
  );
}

const styles = StyleSheet.create({
  // Extend the scenery through the overview's gutters, keeping the controls inset.
  card: { marginHorizontal: -18, overflow: 'hidden', backgroundColor: '#22153D' },
  scene: { paddingTop: 32 },
  sceneBg: { ...StyleSheet.absoluteFill, width: undefined, height: undefined },
  heading: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 18, gap: 12 },
  headingBelowHeader: { marginTop: 12 },
  date: { letterSpacing: 1.2, color: '#F4EDFF', fontWeight: '600' },
  greeting: { marginTop: 4, color: '#FFF', textShadowColor: '#231336', textShadowRadius: 5 },
  name: { fontWeight: '800' },
  row: { flexDirection: 'row', alignItems: 'center', paddingRight: 18, marginTop: 14, gap: 6, zIndex: 1, overflow: 'visible' },
  mascot: { width: '36%', maxWidth: 176, aspectRatio: 1, alignSelf: 'flex-end', overflow: 'visible' },
  homeMascot: { width: '40%', maxWidth: 186, alignSelf: 'center' },
  mascotFill: { width: '100%', height: '100%' },
  image: { width: '100%', height: '100%' },
  homeImage: { transform: [{ scale: 1.1 }] },
  financeImage: { transform: [{ scale: 1.24 }, { translateY: 14 }] },
  edit: {
    position: 'absolute', right: 4, bottom: 8, backgroundColor: '#F3EAFF',
    padding: 7, borderRadius: 18, borderWidth: 2, borderColor: '#22153D',
  },
  bubble: {
    flex: 1, padding: 13, gap: 3, borderRadius: 18, borderBottomLeftRadius: 5,
    marginVertical: 10, backgroundColor: 'rgba(22,14,39,0.89)',
  },
  footer: { marginHorizontal: footerInset, marginTop: 10, marginBottom: footerInset, gap: 9, zIndex: 2 },
  frost: { ...StyleSheet.absoluteFill, borderRadius: 16, overflow: 'hidden' },
  blurredScene: {
    position: 'absolute', bottom: -footerInset, left: -footerInset, right: -footerInset,
    width: undefined,
  },
});
