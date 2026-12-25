import { ChevronRight, Moon, Sun, X } from 'lucide-react-native';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';

import { usePreferences } from '../context/PreferencesContext';
import { getMuniScene } from '../logic/mascot/muniLooks';
import { useLocalWeather } from '../logic/weather/useLocalWeather';
import { scaleFontSize } from '../styles/theme';

type SidebarProfileCardProps = {
  onClose: () => void;
  onOpenSettings: () => void;
};

export function SidebarProfileCard({ onClose, onOpenSettings }: SidebarProfileCardProps) {
  const { isDark, preferences, setThemeMode } = usePreferences();
  const { atmosphere } = useLocalWeather();
  const { background } = getMuniScene(
    preferences.muniLook, preferences.muniBackground, atmosphere,
  );
  const size = (value: number) => scaleFontSize(value, preferences.largeText);

  return (
    <View style={styles.card}>
      <Image
        accessible={false}
        source={background.image}
        resizeMode="cover"
        resizeMethod="resize"
        style={styles.background}
      />
      <View style={styles.header}>
        <Text style={[styles.brand, { fontSize: size(12) }]}>TINIPIGAN</Text>
        <View style={styles.actions}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
            onPress={() => setThemeMode(isDark ? 'light' : 'dark')}
            style={({ pressed }) => [styles.iconCircle, pressed && styles.pressed]}
          >
            {isDark ? <Sun size={15} color="#FFFFFF" /> : <Moon size={15} color="#FFFFFF" />}
          </Pressable>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Close menu"
            onPress={onClose}
            style={({ pressed }) => [styles.iconCircle, pressed && styles.pressed]}
          >
            <X size={16} color="#FFFFFF" />
          </Pressable>
        </View>
      </View>

      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Open account settings"
        onPress={onOpenSettings}
        style={({ pressed }) => [styles.profileRow, pressed && styles.pressed]}
      >
        <View style={[styles.avatar, { backgroundColor: preferences.avatarColor }]}>
          {preferences.avatarUri ? (
            <Image source={{ uri: preferences.avatarUri }} style={styles.avatarImage} resizeMode="cover" />
          ) : (
            <Text style={[styles.initials, { fontSize: size(15) }]}>{preferences.avatarInitials}</Text>
          )}
        </View>
        <View style={styles.profileMeta}>
          <Text style={[styles.profileName, { fontSize: size(16) }]} numberOfLines={1}>
            {preferences.displayName}
          </Text>
          <Text style={[styles.profileSub, { fontSize: size(12) }]} numberOfLines={1}>
            Encrypted local vault
          </Text>
        </View>
        <ChevronRight size={16} color="rgba(255,255,255,0.85)" />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    margin: 12, borderRadius: 20, padding: 14, gap: 14,
    backgroundColor: '#170B28', overflow: 'hidden',
  },
  background: { ...StyleSheet.absoluteFill, width: undefined, height: undefined, opacity: 0.42 },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  brand: { color: '#F4EDFF', fontWeight: '800', letterSpacing: 1.4 },
  actions: { flexDirection: 'row', gap: 6 },
  iconCircle: {
    width: 32, height: 32, borderRadius: 16, backgroundColor: 'rgba(255,255,255,0.14)',
    alignItems: 'center', justifyContent: 'center',
  },
  profileRow: { flexDirection: 'row', alignItems: 'center', gap: 11 },
  avatar: {
    width: 42, height: 42, borderRadius: 21, alignItems: 'center',
    justifyContent: 'center', overflow: 'hidden',
  },
  avatarImage: { width: '100%', height: '100%' },
  initials: { color: '#FFFFFF', fontWeight: '800' },
  profileMeta: { flex: 1, gap: 1 },
  profileName: { color: '#FFFFFF', fontWeight: '800', letterSpacing: -0.2 },
  profileSub: { color: '#F4EDFF', fontWeight: '500' },
  pressed: { opacity: 0.72 },
});
