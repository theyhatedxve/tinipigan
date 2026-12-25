import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Globe, Plus, X } from 'lucide-react-native';

import { usePreferences } from '../context/PreferencesContext';
import type { WorldClockCity } from '../logic/dashboard/worldClocks';
import { scaleFontSize } from '../styles/theme';

export type WorldClockReading = {
  id: string;
  city: string;
  isLocal: boolean;
  timeText: string;
  dateText: string;
};

export type DashboardClocksCardProps = {
  worldClocks: WorldClockReading[];
  availableCities: WorldClockCity[];
  showCityPicker: boolean;
  onToggleCityPicker: () => void;
  onAddCity: (city: WorldClockCity) => void;
  onRemoveCity: (cityId: string) => void;
};

export function DashboardClocksCard({
  worldClocks,
  availableCities,
  showCityPicker,
  onToggleCityPicker,
  onAddCity,
  onRemoveCity,
}: DashboardClocksCardProps) {
  const { palette, isDark, preferences } = usePreferences();
  const softBg = isDark ? '#241B38' : '#F2ECFA';
  const size = (v: number) => scaleFontSize(v, preferences.largeText);

  return (
    <View style={styles.section}>
      <View style={styles.headerRow}>
        <View style={styles.titleRow}>
          <Text style={[styles.sectionTitle, { color: palette.text, fontSize: size(16) }]}>
            World clocks
          </Text>
          <View style={[styles.liveBadge, { backgroundColor: isDark ? '#133122' : '#E7F7EE' }]}>
            <View style={styles.liveDot} />
            <Text style={[styles.liveText, { color: isDark ? '#4ADE80' : '#15803D', fontSize: size(10) }]}>
              Live
            </Text>
          </View>
        </View>

        {availableCities.length > 0 ? (
          <Pressable
            accessibilityRole="button"
            onPress={onToggleCityPicker}
            style={({ pressed }) => [
              styles.addBtn,
              { backgroundColor: showCityPicker ? palette.primaryLight : palette.surface, borderColor: palette.border },
              pressed && styles.pressed,
            ]}
          >
            {showCityPicker
              ? <X size={13} color={palette.primary} strokeWidth={2.4} />
              : <Plus size={13} color={palette.primary} strokeWidth={2.4} />}
            <Text style={[styles.addBtnText, { color: palette.primary, fontSize: size(12) }]}>
              {showCityPicker ? 'Close' : 'Add city'}
            </Text>
          </Pressable>
        ) : null}
      </View>

      <View style={styles.clockGrid}>
        {worldClocks.map((clock) => (
          <Pressable
            key={clock.id}
            accessibilityRole="button"
            accessibilityHint={clock.isLocal ? undefined : 'Long press to remove city'}
            onLongPress={() => { if (!clock.isLocal) onRemoveCity(clock.id); }}
            style={({ pressed }) => [
              styles.clockTile,
              {
                backgroundColor: clock.isLocal ? (isDark ? '#221738' : palette.surface) : palette.surface,
                borderColor: clock.isLocal ? palette.primary + '55' : palette.border,
              },
              pressed && !clock.isLocal && styles.pressed,
            ]}
          >
            <View style={styles.tileTop}>
              <Text style={[styles.city, { color: palette.text, fontSize: size(13) }]} numberOfLines={1}>
                {clock.city}
              </Text>
              {clock.isLocal ? (
                <View style={[styles.localPill, { backgroundColor: palette.primaryLight }]}>
                  <Text style={[styles.localText, { color: palette.primary, fontSize: size(10) }]}>
                    Local
                  </Text>
                </View>
              ) : (
                <Globe size={13} color={palette.muted} strokeWidth={1.9} />
              )}
            </View>
            <Text
              adjustsFontSizeToFit
              numberOfLines={1}
              style={[styles.time, { color: palette.text, fontSize: size(21) }]}
            >
              {clock.timeText}
            </Text>
            <Text style={[styles.date, { color: palette.muted, fontSize: size(11) }]} numberOfLines={1}>
              {clock.dateText}
            </Text>
          </Pressable>
        ))}
      </View>

      {showCityPicker && availableCities.length > 0 ? (
        <View style={[styles.pickerCard, { backgroundColor: palette.surface, borderColor: palette.border }]}>
          <Text style={[styles.pickerHint, { color: palette.muted, fontSize: size(11) }]}>
            Tap a city to pin · Long press any added city to remove
          </Text>
          <View style={styles.chips}>
            {availableCities.map((city) => (
              <Pressable
                key={city.id}
                accessibilityRole="button"
                onPress={() => onAddCity(city)}
                style={({ pressed }) => [
                  styles.chip,
                  { backgroundColor: softBg },
                  pressed && styles.pressed,
                ]}
              >
                <Plus size={12} color={palette.primary} strokeWidth={2.4} />
                <Text style={[styles.chipText, { color: palette.text, fontSize: size(12) }]}>
                  {city.city}
                </Text>
              </Pressable>
            ))}
          </View>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  section: { gap: 10, marginTop: 4 },
  headerRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 2 },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  sectionTitle: { fontWeight: '800', letterSpacing: -0.3 },
  liveBadge: { flexDirection: 'row', alignItems: 'center', gap: 5, paddingHorizontal: 8, paddingVertical: 3, borderRadius: 10 },
  liveDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: '#16A34A' },
  liveText: { fontWeight: '700' },
  addBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 10, paddingVertical: 6,
    borderRadius: 12, borderWidth: StyleSheet.hairlineWidth,
  },
  addBtnText: { fontWeight: '700' },
  clockGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  clockTile: {
    flexGrow: 1, flexBasis: '47%', minWidth: 145, borderRadius: 20,
    borderWidth: StyleSheet.hairlineWidth, padding: 14, gap: 4,
  },
  tileTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 6, marginBottom: 4 },
  city: { flex: 1, fontWeight: '700' },
  localPill: { paddingHorizontal: 7, paddingVertical: 2, borderRadius: 7 },
  localText: { fontWeight: '800' },
  time: { fontWeight: '800', fontVariant: ['tabular-nums'], letterSpacing: -0.6 },
  date: { fontWeight: '500' },
  pickerCard: { borderRadius: 18, borderWidth: StyleSheet.hairlineWidth, padding: 12, gap: 10 },
  pickerHint: { fontWeight: '500' },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: { flexDirection: 'row', alignItems: 'center', gap: 5, paddingHorizontal: 11, paddingVertical: 7, borderRadius: 11 },
  chipText: { fontWeight: '600' },
  pressed: { opacity: 0.72 },
});
