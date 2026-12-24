import { useState, type ReactNode } from 'react';
import { Image, ImageBackground, Pressable, StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';
import { Shirt } from 'lucide-react-native';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';

import { usePreferences } from '../../context/PreferencesContext';
import { MASCOT_CONFIG } from '../../logic/mascot/mascotConfig';
import { getMuniScene } from '../../logic/mascot/muniLooks';
import { scaleFontSize } from '../../styles/theme';

export const GREETING_TOP = '#09070F';
const footerInset = 18;

type Props = {
  hasExpense?: boolean;
  children: ReactNode;
  overlayFooter?: boolean;
  footerContentStyle?: StyleProp<ViewStyle>;
  headerAction?: ReactNode;
  onCustomize?: () => void;
};

export function FinanceGreeting({
  hasExpense, children, headerAction, onCustomize, overlayFooter, footerContentStyle,
}: Props) {
  const { preferences } = usePreferences();
  const [sceneHeight, setSceneHeight] = useState(0);
  const { look, background } = getMuniScene(
    preferences.muniLook, preferences.muniBackground, preferences.themeMode,
  );
  const font = (value: number) => scaleFontSize(value, preferences.largeText);
  const now = new Date();
  const hour = now.getHours();
  const period = hour < 12 ? 'morning' : hour < 18 ? 'afternoon' : 'evening';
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
    <Image source={look.image} style={[styles.image, onCustomize && styles.homeImage]}
      resizeMode="contain" resizeMethod="resize" />
  );

  return (
    <View style={styles.card}>
      <ImageBackground
        source={background.image}
        style={styles.scene}
        resizeMode="cover"
        onLayout={overlayFooter ? event => setSceneHeight(event.nativeEvent.layout.height) : undefined}
      >
        <View style={StyleSheet.absoluteFill} pointerEvents="none">
          <Svg width="100%" height="100%">
            <Defs>
              <LinearGradient id="muniShade" x1="0%" x2="0%" y1="0%" y2="100%">
                <Stop offset="0%" stopColor={GREETING_TOP} />
                <Stop offset="12%" stopColor={GREETING_TOP} stopOpacity={0.96} />
                <Stop offset="27%" stopColor={GREETING_TOP} stopOpacity={0.77} />
                <Stop offset="42%" stopColor="#170E30" stopOpacity={0.46} />
                <Stop offset="60%" stopColor="#22153D" stopOpacity={0} />
                <Stop offset="100%" stopColor="#22153D" stopOpacity={0} />
              </LinearGradient>
            </Defs>
            <Rect width="100%" height="100%" fill="url(#muniShade)" />
          </Svg>
        </View>
        <View style={styles.heading}>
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
          {onCustomize ? (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Customize Muni"
              accessibilityHint="Choose an outfit, pose or background"
              onPress={onCustomize}
              style={({ pressed }) => [styles.mascot, styles.homeMascot, pressed && { opacity: 0.8 }]}
            >
              {mascot}
              <View style={styles.edit}><Shirt size={15} color="#301852" /></View>
            </Pressable>
          ) : (
            <View style={styles.mascot}>{mascot}</View>
          )}
          {hasExpense !== undefined && (
            <View style={styles.bubble}>
              <Text style={{ color: '#D8BDFF', fontSize: font(13), fontWeight: '700' }}>
                {MASCOT_CONFIG.name}
              </Text>
              <Text style={{ color: '#FFFFFF', fontSize: font(13), lineHeight: font(18) }}>
                {hasExpense
                  ? 'Naka-log na ang gastos mo today. May idadagdag ka pa ba?'
                  : 'Wala pang naka-log na gastos today. May ihahabol ka pa ba, o wala talagang gastos ngayon?'}
              </Text>
            </View>
          )}
        </View>
        {overlayFooter && footer}
      </ImageBackground>
      {!overlayFooter && footer}
    </View>
  );
}

const styles = StyleSheet.create({
  // Extend the scenery through the overview's gutters, keeping the controls inset.
  card: { marginHorizontal: -18, overflow: 'hidden', backgroundColor: '#22153D' },
  scene: { paddingTop: 32 },
  heading: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 18, gap: 12 },
  date: { letterSpacing: 1.2, color: '#F4EDFF', fontWeight: '600' },
  greeting: { marginTop: 4, color: '#FFF', textShadowColor: '#231336', textShadowRadius: 5 },
  name: { fontWeight: '800' },
  row: { flexDirection: 'row', alignItems: 'center', paddingRight: 18, marginTop: 14, gap: 6 },
  mascot: { width: '36%', maxWidth: 176, aspectRatio: 1, alignSelf: 'flex-end' },
  homeMascot: { width: '40%', maxWidth: 186, alignSelf: 'center' },
  image: { width: '100%', height: '100%' },
  homeImage: { transform: [{ scale: 1.1 }] },
  edit: {
    position: 'absolute', right: 4, bottom: 8, backgroundColor: '#F3EAFF',
    padding: 7, borderRadius: 18, borderWidth: 2, borderColor: '#22153D',
  },
  bubble: {
    flex: 1, padding: 13, gap: 3, borderRadius: 18, borderBottomLeftRadius: 5,
    marginVertical: 10, backgroundColor: 'rgba(22,14,39,0.89)',
  },
  footer: { marginHorizontal: footerInset, marginTop: 10, marginBottom: footerInset, gap: 9 },
  frost: { ...StyleSheet.absoluteFill, borderRadius: 16, overflow: 'hidden' },
  blurredScene: {
    position: 'absolute', bottom: -footerInset, left: -footerInset, right: -footerInset,
    width: undefined,
  },
});
