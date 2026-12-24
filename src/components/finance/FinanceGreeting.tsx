import { StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import Svg, { Circle, Defs, LinearGradient, Path, Rect, Stop } from 'react-native-svg';

import { usePreferences } from '../../context/PreferencesContext';
import { scaleFontSize } from '../../styles/theme';
import { AnimatedMascot } from '../AnimatedMascot';

function Valley() {
  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      <Svg width="100%" height="100%" viewBox="0 0 400 200" preserveAspectRatio="none">
        <Defs>
          <LinearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor="#24172C" />
            <Stop offset="0.32" stopColor="#815047" />
            <Stop offset="0.63" stopColor="#FFCA76" />
            <Stop offset="1" stopColor="#FFF0AC" />
          </LinearGradient>
          <LinearGradient id="peak" x1="0" y1="0" x2="1" y2="0">
            <Stop offset="0" stopColor="#DF885F" />
            <Stop offset="0.65" stopColor="#78505B" />
            <Stop offset="1" stopColor="#344451" />
          </LinearGradient>
        </Defs>
        <Rect width="400" height="200" fill="url(#sky)" />
        <Circle cx="356" cy="66" r="32" fill="#FFDDA2" opacity={0.14} />
        <Circle cx="356" cy="66" r="19" fill="#FFE0A4" opacity={0.7} />
        <Path d="M0 106 Q55 74 92 94 T210 97 L400 85 V150 H0Z" fill="#AC725C" />
        <Path d="M104 132 Q218 112 275 62 L285 62 Q338 103 400 108 V147Z" fill="url(#peak)" />
        <Path d="M285 62 L302 101 L290 92 L311 124 H400 V108 Q335 101 285 62" fill="#34394D" opacity={0.53} />
        <Path d="M0 117 Q47 96 97 123 T224 119 Q281 141 400 97 V200 H0Z" fill="#38554A" />
        <Path d="M0 144 Q124 124 238 146 T400 125 V200 H0Z" fill="#C9A352" />
        <Path d="M0 161 Q150 119 400 153 M0 174 Q190 134 400 174 M0 193 Q160 160 400 188" stroke="#68703D" strokeWidth={5} fill="none" />
        <Path d="M0 152 Q50 170 165 184 T400 155 V200 H0Z" fill="#1F403B" />
        <Path d="M0 165 Q25 173 28 185 Q35 160 67 156 L52 188 Q88 165 116 200 H0Z M400 132 Q372 154 380 174 Q354 158 331 166 L357 189 L296 200 H400Z" fill="#112F30" />
      </Svg>
    </View>
  );
}

export function FinanceGreeting({ hasExpense }: { hasExpense: boolean }) {
  const { preferences } = usePreferences();
  const { width } = useWindowDimensions();
  const size = Math.min(128, Math.round(width * 0.27));
  const font = (value: number) => scaleFontSize(value, preferences.largeText);
  const now = new Date();
  const hour = now.getHours();
  const period = hour < 12 ? 'morning' : hour < 18 ? 'afternoon' : 'evening';
  const date = now.toLocaleDateString('en-US', {
    weekday: 'long', month: 'long', day: 'numeric',
  });
  const name = preferences.displayName.trim().split(/\s+/)[0];
  const pose = hour >= 21 || hour < 6 ? 'rest' : hasExpense ? 'savings' : 'planning';

  return (
    <View style={styles.card}>
      <Valley />
      <Text style={[styles.date, { fontSize: font(11) }]}>{date.toUpperCase()}</Text>
      <Text style={[styles.greeting, { fontSize: font(21) }]}>
        Good {period}, <Text style={styles.name}>{name}!</Text>
      </Text>
      <View style={styles.scene}>
        <AnimatedMascot size={size} pose={pose} />
        <View style={styles.bubble}>
          <View style={styles.tail} />
          <Text style={{ color: '#91D8A3', fontSize: font(13), fontWeight: '700' }}>Tarsi</Text>
          <Text style={{ color: '#E1E1EA', fontSize: font(13), lineHeight: font(18) }}>
            {hasExpense
              ? 'Naka-log na ang gastos mo today. May idadagdag ka pa ba?'
              : 'Wala pang naka-log na gastos today. May ihahabol ka pa ba, o wala talagang gastos ngayon?'}
          </Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { borderRadius: 22, overflow: 'hidden', backgroundColor: '#30213A', paddingTop: 16 },
  date: { marginHorizontal: 18, letterSpacing: 1, color: '#FFF6EF' },
  greeting: { marginHorizontal: 18, marginTop: 3, color: '#FFFFFF', textShadowColor: '#392132', textShadowRadius: 5 },
  name: { fontWeight: '700' },
  scene: { flexDirection: 'row', alignItems: 'flex-end', paddingRight: 14, marginTop: 24 },
  bubble: { flex: 1, padding: 13, gap: 3, borderRadius: 18, marginBottom: 16, backgroundColor: '#101015' },
  tail: { position: 'absolute', left: -6, bottom: 21, width: 14, height: 14, transform: [{ rotate: '45deg' }], backgroundColor: '#101015' },
});
