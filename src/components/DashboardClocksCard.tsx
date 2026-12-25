import { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { Check, Globe, Plus, Search, X } from 'lucide-react-native';

import { usePreferences } from '../context/PreferencesContext';
import {
  WORLD_CLOCK_CATALOG,
  isValidTimeZone,
  type WorldClockCity,
} from '../logic/dashboard/worldClocks';
import { triggerHaptic } from '../logic/utils/haptics';
import { scaleFontSize } from '../styles/theme';
import { AppDialog } from './AppDialog';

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

function previewShortTime(timeZone: string): string {
  try {
    return new Date().toLocaleTimeString('en-US', { timeZone, hour: 'numeric', minute: '2-digit', hour12: true });
  } catch { return ''; }
}

export function DashboardClocksCard({
  worldClocks,
  showCityPicker,
  onToggleCityPicker,
  onAddCity,
  onRemoveCity,
}: DashboardClocksCardProps) {
  const { palette, isDark, preferences } = usePreferences();
  const [query, setQuery] = useState('');
  const softBg = isDark ? '#241B38' : '#F2ECFA';
  const size = (v: number) => scaleFontSize(v, preferences.largeText);
  const pinnedIds = useMemo(() => new Set(worldClocks.map((c) => c.id)), [worldClocks]);

  const trimmed = query.trim();
  const filteredCatalog = useMemo(() => {
    if (!trimmed) return WORLD_CLOCK_CATALOG;
    const q = trimmed.toLowerCase();
    return WORLD_CLOCK_CATALOG.filter(
      (item) =>
        item.city.toLowerCase().includes(q) ||
        (item.country ?? '').toLowerCase().includes(q) ||
        item.timeZone.toLowerCase().includes(q)
    );
  }, [trimmed]);

  const customTimeZoneCity: WorldClockCity | null = useMemo(() => {
    if (!trimmed || filteredCatalog.length > 0 || !isValidTimeZone(trimmed)) return null;
    const label = trimmed.split('/').pop()?.replace(/_/g, ' ') || trimmed;
    return { id: `custom_${trimmed.toLowerCase()}`, city: label, country: trimmed, timeZone: trimmed };
  }, [filteredCatalog.length, trimmed]);

  function handleClosePicker() {
    setQuery('');
    onToggleCityPicker();
  }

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

        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Customize world clocks"
          onPress={() => { triggerHaptic('light'); onToggleCityPicker(); }}
          style={({ pressed }) => [
            styles.addBtn,
            { backgroundColor: palette.surface, borderColor: palette.border },
            pressed && styles.pressed,
          ]}
        >
          <Plus size={13} color={palette.primary} strokeWidth={2.4} />
          <Text style={[styles.addBtnText, { color: palette.primary, fontSize: size(12) }]}>
            Customize
          </Text>
        </Pressable>
      </View>

      <View style={styles.clockGrid}>
        {worldClocks.map((clock) => (
          <View
            key={clock.id}
            style={[
              styles.clockTile,
              {
                backgroundColor: clock.isLocal ? (isDark ? '#221738' : palette.surface) : palette.surface,
                borderColor: clock.isLocal ? palette.primary + '55' : palette.border,
              },
            ]}
          >
            <View style={styles.tileTop}>
              <Text style={[styles.city, { color: palette.text, fontSize: size(13) }]} numberOfLines={1}>
                {clock.city}
              </Text>
              {clock.isLocal ? (
                <View style={[styles.localPill, { backgroundColor: palette.primaryLight }]}>
                  <Text style={[styles.localText, { color: palette.primary, fontSize: size(10) }]}>Local</Text>
                </View>
              ) : worldClocks.length > 1 ? (
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={`Remove ${clock.city}`}
                  hitSlop={8}
                  onPress={() => { triggerHaptic('light'); onRemoveCity(clock.id); }}
                  style={({ pressed }) => [styles.removeBtn, pressed && styles.pressed]}
                >
                  <X size={13} color={palette.muted} strokeWidth={2.2} />
                </Pressable>
              ) : (
                <Globe size={13} color={palette.muted} strokeWidth={1.9} />
              )}
            </View>
            <Text adjustsFontSizeToFit numberOfLines={1} style={[styles.time, { color: palette.text, fontSize: size(21) }]}>
              {clock.timeText}
            </Text>
            <Text style={[styles.date, { color: palette.muted, fontSize: size(11) }]} numberOfLines={1}>
              {clock.dateText}
            </Text>
          </View>
        ))}
      </View>

      <AppDialog
        visible={showCityPicker}
        onClose={handleClosePicker}
        variant="sheet"
        title="Customize world clocks"
        subtitle="Pick any cities or enter an IANA timezone (e.g. Europe/Warsaw)"
        maxHeightPct="84%"
      >
        <View style={styles.pickerBody}>
          <View style={[styles.searchBar, { backgroundColor: softBg }]}>
            <Search size={16} color={palette.muted} strokeWidth={2.1} />
            <TextInput
              value={query}
              onChangeText={setQuery}
              placeholder="Search city, country, or timezone…"
              placeholderTextColor={palette.muted}
              style={[styles.searchInput, { color: palette.text, fontSize: size(14) }]}
              autoCorrect={false}
            />
            {query ? (
              <Pressable hitSlop={8} onPress={() => setQuery('')}>
                <X size={15} color={palette.muted} />
              </Pressable>
            ) : null}
          </View>

          <ScrollView style={styles.listScroll} contentContainerStyle={styles.listContent} showsVerticalScrollIndicator={false}>
            {customTimeZoneCity ? (
              <Pressable
                accessibilityRole="button"
                onPress={() => { triggerHaptic('selection'); onAddCity(customTimeZoneCity); setQuery(''); }}
                style={({ pressed }) => [
                  styles.cityRow,
                  { backgroundColor: palette.primaryLight, borderColor: palette.primary },
                  pressed && styles.pressed,
                ]}
              >
                <View style={styles.cityMeta}>
                  <Text style={[styles.cityName, { color: palette.text, fontSize: size(14) }]}>
                    Add {customTimeZoneCity.city}
                  </Text>
                  <Text style={[styles.citySub, { color: palette.muted, fontSize: size(12) }]}>
                    {customTimeZoneCity.timeZone} · {previewShortTime(customTimeZoneCity.timeZone)}
                  </Text>
                </View>
                <Plus size={18} color={palette.primary} strokeWidth={2.4} />
              </Pressable>
            ) : null}

            {filteredCatalog.map((city) => {
              const pinned = pinnedIds.has(city.id);
              const canRemove = pinned && worldClocks.length > 1;
              return (
                <Pressable
                  key={city.id}
                  accessibilityRole="button"
                  accessibilityState={{ selected: pinned }}
                  onPress={() => {
                    triggerHaptic('selection');
                    if (canRemove) onRemoveCity(city.id);
                    else if (!pinned) onAddCity(city);
                  }}
                  style={({ pressed }) => [
                    styles.cityRow,
                    {
                      backgroundColor: pinned ? palette.primaryLight : softBg,
                      borderColor: pinned ? palette.primary : 'transparent',
                    },
                    pressed && styles.pressed,
                  ]}
                >
                  <View style={styles.cityMeta}>
                    <Text style={[styles.cityName, { color: palette.text, fontSize: size(14) }]} numberOfLines={1}>
                      {city.city}
                    </Text>
                    <Text style={[styles.citySub, { color: palette.muted, fontSize: size(12) }]} numberOfLines={1}>
                      {city.country ?? city.timeZone}
                    </Text>
                  </View>
                  <Text style={[styles.cityTime, { color: palette.text, fontSize: size(13) }]}>
                    {previewShortTime(city.timeZone)}
                  </Text>
                  <View style={[styles.cityBadge, { backgroundColor: pinned ? palette.primary : palette.surface }]}>
                    {pinned
                      ? <Check size={14} color={palette.primaryText} strokeWidth={2.8} />
                      : <Plus size={14} color={palette.primary} strokeWidth={2.4} />}
                  </View>
                </Pressable>
              );
            })}

            {filteredCatalog.length === 0 && !customTimeZoneCity ? (
              <Text style={[styles.emptySearch, { color: palette.muted, fontSize: size(13) }]}>
                No matching city. Try a city name or IANA timezone like Asia/Tokyo.
              </Text>
            ) : null}
          </ScrollView>
        </View>
      </AppDialog>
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
  removeBtn: { padding: 2 },
  time: { fontWeight: '800', fontVariant: ['tabular-nums'], letterSpacing: -0.6 },
  date: { fontWeight: '500' },
  pickerBody: { paddingHorizontal: 18, paddingBottom: 14, gap: 12, flexShrink: 1 },
  searchBar: { flexDirection: 'row', alignItems: 'center', gap: 10, borderRadius: 14, paddingHorizontal: 13, minHeight: 46 },
  searchInput: { flex: 1, fontWeight: '600', paddingVertical: 8 },
  listScroll: { maxHeight: 380 },
  listContent: { gap: 8, paddingBottom: 6 },
  cityRow: {
    flexDirection: 'row', alignItems: 'center', gap: 10,
    borderRadius: 14, borderWidth: 1.2, paddingHorizontal: 13, paddingVertical: 11,
  },
  cityMeta: { flex: 1, gap: 1 },
  cityName: { fontWeight: '700' },
  citySub: { fontWeight: '500' },
  cityTime: { fontWeight: '700', fontVariant: ['tabular-nums'] },
  cityBadge: { width: 26, height: 26, borderRadius: 13, alignItems: 'center', justifyContent: 'center' },
  emptySearch: { textAlign: 'center', paddingVertical: 24, fontWeight: '500' },
  pressed: { opacity: 0.72 },
});
