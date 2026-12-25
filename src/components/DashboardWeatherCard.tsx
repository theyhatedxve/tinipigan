import { StyleSheet, Text, View } from 'react-native';
import { Cloud, CloudRain, Droplets, Gauge, Moon, Sun, Sunset } from 'lucide-react-native';

import { usePreferences } from '../context/PreferencesContext';
import { useLocalWeather } from '../logic/weather/useLocalWeather';
import { scaleFontSize } from '../styles/theme';

export function DashboardWeatherCard() {
  const { palette, isDark, preferences } = usePreferences();
  const weather = useLocalWeather();
  const size = (v: number) => scaleFontSize(v, preferences.largeText);

  const isRainy = weather.atmosphere === 'rainy';
  const isSunset = weather.atmosphere === 'sunset';
  const isNight = weather.atmosphere === 'night';

  const iconTint = isRainy
    ? (isDark ? '#60A5FA' : '#2563EB')
    : isSunset
      ? (isDark ? '#FB923C' : '#D97706')
      : isNight
        ? (isDark ? '#C4B5FD' : '#6D28D9')
        : (isDark ? '#FACC15' : '#CA8A04');

  const iconBg = isRainy
    ? (isDark ? '#17253D' : '#EBF4FF')
    : isSunset
      ? (isDark ? '#341F12' : '#FFF4E6')
      : isNight
        ? (isDark ? '#24183A' : '#F3EDFF')
        : (isDark ? '#332B12' : '#FEF9E7');

  const WeatherIcon = isRainy
    ? CloudRain
    : weather.condition === 'cloudy'
      ? Cloud
      : isSunset
        ? Sunset
        : isNight
          ? Moon
          : Sun;

  const clockText = weather.now.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
  const sourceLabel = weather.fromSensors ? 'Local sensors' : 'Local time';

  return (
    <View style={styles.section}>
      <View style={styles.headerRow}>
        <Text style={[styles.sectionTitle, { color: palette.text, fontSize: size(16) }]}>
          Local weather
        </Text>
        <View style={[styles.badge, { backgroundColor: palette.primaryLight }]}>
          <Text style={[styles.badgeText, { color: palette.primary, fontSize: size(10) }]}>
            {sourceLabel} · {clockText}
          </Text>
        </View>
      </View>

      <View style={[styles.card, { backgroundColor: palette.surface, borderColor: palette.border }]}>
        <View style={styles.topRow}>
          <View style={[styles.iconWrap, { backgroundColor: iconBg }]}>
            <WeatherIcon size={25} color={iconTint} strokeWidth={2.1} />
          </View>
          <View style={styles.meta}>
            <View style={styles.tempRow}>
              <Text style={[styles.temp, { color: palette.text, fontSize: size(24) }]}>
                {weather.tempC}°C
              </Text>
              <Text style={[styles.label, { color: palette.text, fontSize: size(14) }]}>
                {weather.label}
              </Text>
            </View>
            <View style={styles.subRow}>
              <Text style={[styles.hint, { color: palette.muted, fontSize: size(12) }]}>
                {weather.phaseHint}
              </Text>
              <View style={styles.readings}>
                <View style={styles.metric}>
                  <Droplets size={12} color={palette.muted} strokeWidth={2.2} />
                  <Text style={[styles.hint, { color: palette.muted, fontSize: size(12) }]}>
                    {weather.humidity}%
                  </Text>
                </View>
                {weather.pressureHpa !== null ? (
                  <View style={styles.metric}>
                    <Gauge size={12} color={palette.muted} strokeWidth={2.2} />
                    <Text style={[styles.hint, { color: palette.muted, fontSize: size(12) }]}>
                      {weather.pressureHpa} hPa
                    </Text>
                  </View>
                ) : null}
              </View>
            </View>
          </View>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  section: { gap: 10, marginTop: 4 },
  headerRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 2 },
  sectionTitle: { fontWeight: '800', letterSpacing: -0.3 },
  badge: { paddingHorizontal: 9, paddingVertical: 3, borderRadius: 999 },
  badgeText: { fontWeight: '800', fontVariant: ['tabular-nums'] },
  card: { borderRadius: 20, borderWidth: StyleSheet.hairlineWidth, padding: 14 },
  topRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  iconWrap: { width: 50, height: 50, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  meta: { flex: 1, gap: 4 },
  tempRow: { flexDirection: 'row', alignItems: 'baseline', gap: 8 },
  temp: { fontWeight: '800', fontVariant: ['tabular-nums'], letterSpacing: -0.5 },
  label: { fontWeight: '700' },
  subRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  readings: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  metric: { flexDirection: 'row', alignItems: 'center', gap: 3 },
  hint: { fontWeight: '500', fontVariant: ['tabular-nums'] },
});
