import { Pressable, Text, View } from 'react-native';

import type { WorldClockCity } from '../logic/dashboard/worldClocks';
import type { getDashboardStyles } from '../styles/dashboard.styles';

type DashboardStyles = ReturnType<typeof getDashboardStyles>;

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
  styles: DashboardStyles;
  onToggleCityPicker: () => void;
  onAddCity: (city: WorldClockCity) => void;
  onRemoveCity: (cityId: string) => void;
};

export function DashboardClocksCard({
  worldClocks,
  availableCities,
  showCityPicker,
  styles,
  onToggleCityPicker,
  onAddCity,
  onRemoveCity,
}: DashboardClocksCardProps) {
  return (
    <View style={styles.sectionCard}>
      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>World Clocks</Text>
        <View style={styles.liveInline}>
          <View style={styles.liveDot} />
          <Text style={styles.liveLabel}>Live</Text>
        </View>
      </View>

      <View style={styles.listWrap}>
        {worldClocks.map((clock, idx) => (
          <Pressable
            key={clock.id}
            accessibilityRole="button"
            accessibilityHint={
              clock.isLocal ? undefined : 'Long press to remove city'
            }
            onLongPress={() => {
              if (!clock.isLocal) onRemoveCity(clock.id);
            }}
            style={[styles.listRow, idx > 0 && styles.listRowDivider]}
          >
            <View style={styles.clockLeft}>
              <Text style={styles.rowTitle}>{clock.city}</Text>
              {clock.isLocal ? (
                <Text style={styles.clockLocalLabel}>Local</Text>
              ) : null}
            </View>
            <View style={styles.clockRight}>
              <Text style={styles.clockTime}>{clock.timeText}</Text>
              <Text style={styles.rowSubtitle}>{clock.dateText}</Text>
            </View>
          </Pressable>
        ))}
      </View>

      {availableCities.length > 0 ? (
        <>
          <Pressable
            accessibilityRole="button"
            onPress={onToggleCityPicker}
            style={({ pressed }) => [
              styles.addCityButton,
              pressed && styles.pressed,
            ]}
          >
            <Text style={styles.addCityText}>
              {showCityPicker ? 'Close city list' : '+ Add city or country'}
            </Text>
          </Pressable>

          {showCityPicker ? (
            <View style={styles.cityPickerWrap}>
              {availableCities.map((city) => (
                <Pressable
                  key={city.id}
                  accessibilityRole="button"
                  onPress={() => onAddCity(city)}
                  style={({ pressed }) => [
                    styles.cityChip,
                    pressed && styles.pressed,
                  ]}
                >
                  <Text style={styles.cityChipText}>+ {city.city}</Text>
                </Pressable>
              ))}
            </View>
          ) : null}
        </>
      ) : null}
    </View>
  );
}
