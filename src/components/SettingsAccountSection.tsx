import { Image, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { Camera, Check, ImagePlus, ShieldCheck, Trash2 } from 'lucide-react-native';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';

import { usePreferences } from '../context/PreferencesContext';
import { getMuniScene } from '../logic/mascot/muniLooks';
import { useLocalWeather } from '../logic/weather/useLocalWeather';
import { scaleFontSize } from '../styles/theme';

const AVATAR_COLORS = [
  '#7525D8',
  '#2563EB',
  '#0891B2',
  '#16A34A',
  '#D97706',
  '#DB2777',
  '#3F3F46',
] as const;

function computeInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'TU';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
}

export type SettingsAccountSectionProps = {
  nameDraft: string;
  onChangeNameDraft: (v: string) => void;
  onPickPhoto: () => void;
  onRemovePhoto: () => void;
  onSaveName: () => void;
};

export function SettingsAccountSection({
  nameDraft,
  onChangeNameDraft,
  onPickPhoto,
  onRemovePhoto,
  onSaveName,
}: SettingsAccountSectionProps) {
  const { palette, isDark, preferences, updatePreferences } = usePreferences();
  const { atmosphere } = useLocalWeather();
  const { background } = getMuniScene(
    preferences.muniLook, preferences.muniBackground, atmosphere,
  );
  const softBg = isDark ? '#1A1328' : '#F4F0FA';
  const size = (v: number) => scaleFontSize(v, preferences.largeText);
  const liveName = nameDraft.trim() || preferences.displayName;
  const liveInitials = computeInitials(liveName);
  const nameChanged = (nameDraft.trim() || 'Tinipigan User') !== preferences.displayName;

  return (
    <View style={styles.wrap}>
      <View style={styles.hero}>
        <Image
          accessible={false}
          source={background.image}
          resizeMode="cover"
          resizeMethod="resize"
          style={styles.heroBg}
        />
        <View style={StyleSheet.absoluteFill} pointerEvents="none">
          <Svg width="100%" height="100%">
            <Defs>
              <LinearGradient id="accountHeroFade" x1="0%" x2="0%" y1="0%" y2="100%">
                <Stop offset="0%" stopColor="#120822" stopOpacity={0.32} />
                <Stop offset="100%" stopColor="#120822" stopOpacity={0.82} />
              </LinearGradient>
            </Defs>
            <Rect width="100%" height="100%" fill="url(#accountHeroFade)" />
          </Svg>
        </View>

        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Change profile picture"
          onPress={onPickPhoto}
          style={({ pressed }) => [styles.avatarWrap, pressed && styles.pressed]}
        >
          <View style={[styles.avatar, { backgroundColor: preferences.avatarColor }]}>
            {preferences.avatarUri ? (
              <Image source={{ uri: preferences.avatarUri }} style={styles.avatarImg} resizeMode="cover" />
            ) : (
              <Text style={[styles.initials, { fontSize: size(30) }]}>{liveInitials}</Text>
            )}
          </View>
          <View style={[styles.cameraBadge, { backgroundColor: '#FFFFFF' }]}>
            <Camera size={15} color="#170B28" strokeWidth={2.3} />
          </View>
        </Pressable>

        <Text style={[styles.heroName, { fontSize: size(22) }]} numberOfLines={1}>
          {liveName}
        </Text>

        <View style={styles.localRow}>
          <ShieldCheck size={13} color="#D8BDFF" strokeWidth={2.2} />
          <Text style={[styles.localText, { fontSize: size(12) }]}>
            Stored only on this device
          </Text>
        </View>

        <View style={styles.photoActions}>
          <Pressable
            accessibilityRole="button"
            onPress={onPickPhoto}
            style={({ pressed }) => [styles.photoBtn, pressed && styles.pressed]}
          >
            <ImagePlus size={13} color="#FFFFFF" strokeWidth={2.2} />
            <Text style={[styles.photoBtnText, { fontSize: size(12) }]}>
              {preferences.avatarUri ? 'Change photo' : 'Add photo'}
            </Text>
          </Pressable>

          {preferences.avatarUri ? (
            <Pressable
              accessibilityRole="button"
              onPress={onRemovePhoto}
              style={({ pressed }) => [styles.removeBtn, pressed && styles.pressed]}
            >
              <Trash2 size={13} color="#FDA4AF" strokeWidth={2.2} />
              <Text style={[styles.removeText, { fontSize: size(12) }]}>Remove</Text>
            </Pressable>
          ) : null}
        </View>
      </View>

      <View style={[styles.card, { backgroundColor: palette.surface, borderColor: palette.border }]}>
        <View style={styles.cardHeader}>
          <Text style={[styles.cardTitle, { color: palette.text, fontSize: size(15) }]}>
            Display name
          </Text>
          <Text style={[styles.charCount, { color: palette.muted, fontSize: size(11) }]}>
            {nameDraft.length}/40
          </Text>
        </View>

        <TextInput
          value={nameDraft}
          onChangeText={onChangeNameDraft}
          placeholder="Your name"
          placeholderTextColor={palette.muted}
          style={[
            styles.input,
            { backgroundColor: softBg, borderColor: palette.border, color: palette.text, fontSize: size(15) },
          ]}
          maxLength={40}
        />

        <Pressable
          accessibilityRole="button"
          onPress={onSaveName}
          style={({ pressed }) => [
            styles.saveBtn,
            { backgroundColor: nameChanged ? palette.primary : palette.primaryLight },
            pressed && styles.pressed,
          ]}
        >
          <Text
            style={[
              styles.saveText,
              { color: nameChanged ? palette.primaryText : palette.primary, fontSize: size(14) },
            ]}
          >
            {nameChanged ? 'Save profile' : 'Saved'}
          </Text>
        </Pressable>
      </View>

      <View style={[styles.card, { backgroundColor: palette.surface, borderColor: palette.border }]}>
        <View style={styles.colorHeader}>
          <Text style={[styles.cardTitle, { color: palette.text, fontSize: size(15) }]}>
            Avatar color
          </Text>
          <Text style={[styles.cardHint, { color: palette.muted, fontSize: size(12) }]}>
            Shown when no profile photo is set
          </Text>
        </View>

        <View style={styles.swatchRow}>
          {AVATAR_COLORS.map((hex) => {
            const selected = !preferences.avatarUri && preferences.avatarColor === hex;
            return (
              <Pressable
                key={hex}
                accessibilityRole="button"
                accessibilityLabel={`Select avatar color ${hex}`}
                accessibilityState={{ selected }}
                onPress={() => void updatePreferences({ avatarColor: hex, avatarUri: null })}
                style={({ pressed }) => [
                  styles.swatchRing,
                  { borderColor: selected ? hex : 'transparent' },
                  pressed && styles.pressed,
                ]}
              >
                <View style={[styles.swatch, { backgroundColor: hex }]}>
                  {selected ? <Check size={15} color="#FFFFFF" strokeWidth={2.8} /> : null}
                </View>
              </Pressable>
            );
          })}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: 16 },
  hero: {
    backgroundColor: '#170B28', borderRadius: 24, paddingHorizontal: 20,
    paddingVertical: 24, alignItems: 'center', gap: 7, overflow: 'hidden',
  },
  heroBg: { ...StyleSheet.absoluteFill, width: undefined, height: undefined, opacity: 0.48 },
  avatarWrap: { marginBottom: 4 },
  avatar: {
    width: 88, height: 88, borderRadius: 44, alignItems: 'center', justifyContent: 'center',
    overflow: 'hidden', borderWidth: 3, borderColor: 'rgba(255,255,255,0.28)',
  },
  avatarImg: { width: '100%', height: '100%' },
  initials: { color: '#FFFFFF', fontWeight: '800' },
  cameraBadge: {
    position: 'absolute', right: -2, bottom: -2, width: 30, height: 30, borderRadius: 15,
    alignItems: 'center', justifyContent: 'center',
  },
  heroName: { color: '#FFFFFF', fontWeight: '800', letterSpacing: -0.3 },
  localRow: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  localText: { color: '#F4EDFF', fontWeight: '500' },
  photoActions: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 8 },
  photoBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 13, paddingVertical: 7,
    borderRadius: 999, backgroundColor: 'rgba(255,255,255,0.18)',
  },
  photoBtnText: { color: '#FFFFFF', fontWeight: '700' },
  removeBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 5, paddingHorizontal: 12, paddingVertical: 7,
    borderRadius: 999, backgroundColor: 'rgba(244,63,94,0.22)',
  },
  removeText: { color: '#FDA4AF', fontWeight: '700' },
  card: { borderRadius: 20, borderWidth: StyleSheet.hairlineWidth, padding: 16, gap: 12 },
  cardHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  colorHeader: { gap: 2 },
  cardTitle: { fontWeight: '800', letterSpacing: -0.2 },
  cardHint: { fontWeight: '500' },
  charCount: { fontWeight: '600', fontVariant: ['tabular-nums'] },
  input: {
    borderRadius: 14, borderWidth: StyleSheet.hairlineWidth,
    paddingHorizontal: 14, minHeight: 50, fontWeight: '600',
  },
  saveBtn: { minHeight: 48, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  saveText: { fontWeight: '800' },
  swatchRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingTop: 2 },
  swatchRing: { padding: 3, borderRadius: 22, borderWidth: 2 },
  swatch: { width: 34, height: 34, borderRadius: 17, alignItems: 'center', justifyContent: 'center' },
  pressed: { opacity: 0.76 },
});
