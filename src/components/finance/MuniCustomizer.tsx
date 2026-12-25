import { useState } from 'react';
import { Image, Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { ChevronLeft, CloudRain, ImageIcon, Moon, RotateCcw, Shirt, Sun, Sunset } from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';

import { usePreferences } from '../../context/PreferencesContext';
import {
  BACKGROUND_CATEGORIES, DEFAULT_DASHBOARD_MUNI_LOOK, dashboardOutfits,
  getDashboardMuniScene, getMuniBackgrounds, type BackgroundCategory,
} from '../../logic/mascot/muniLooks';
import { DEFAULT_APP_PREFERENCES, saveAppPreferences } from '../../logic/settings/settingsRepository';
import { triggerHaptic } from '../../logic/utils/haptics';
import type { SceneAtmosphere } from '../../logic/weather/localWeather';
import { useLocalWeather } from '../../logic/weather/useLocalWeather';
import { radius, scaleFontSize, spacing } from '../../styles/theme';

type TabKey = 'outfits' | 'scenes';
const PREVIEW_MODES: { id: SceneAtmosphere; label: string; Icon: typeof Sun }[] = [
  { id: 'day', label: 'Preview daytime', Icon: Sun },
  { id: 'sunset', label: 'Preview sunset', Icon: Sunset },
  { id: 'night', label: 'Preview nighttime', Icon: Moon },
  { id: 'rainy', label: 'Preview rainy', Icon: CloudRain },
];

export function MuniCustomizer({ onClose }: { onClose: () => void }) {
  const insets = useSafeAreaInsets();
  const { preferences, palette, isDark, reloadPreferences } = usePreferences();
  const { atmosphere } = useLocalWeather();
  const [lookId, setLookId] = useState(preferences.muniLook);
  const [backgroundId, setBackgroundId] = useState(preferences.muniBackground);
  const [previewMode, setPreviewMode] = useState<SceneAtmosphere>(atmosphere);
  const [tab, setTab] = useState<TabKey>('outfits');
  const [sceneCategory, setSceneCategory] = useState<'All' | BackgroundCategory>('All');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const scenes = getMuniBackgrounds(previewMode);
  const { look, background } = getDashboardMuniScene(lookId, backgroundId, previewMode);
  const saved = getDashboardMuniScene(preferences.muniLook, preferences.muniBackground, atmosphere);
  const dirty = look.id !== saved.look.id || background.id !== saved.background.id;
  const isDefault = look.id === DEFAULT_DASHBOARD_MUNI_LOOK && background.id === DEFAULT_APP_PREFERENCES.muniBackground;
  const choosingScene = tab === 'scenes';
  const filteredScenes = sceneCategory === 'All' ? scenes : scenes.filter((s) => s.category === sceneCategory);
  const options = choosingScene ? filteredScenes : dashboardOutfits;
  const activeId = choosingScene ? background.id : look.id;
  const font = (value: number) => scaleFontSize(value, preferences.largeText);
  const dockBg = isDark ? '#1A1326' : palette.surface;
  const activePillBg = isDark ? '#2A1F3D' : palette.primaryLight;
  const specBg = isDark ? 'rgba(19,14,29,0.78)' : 'rgba(255,255,255,0.88)';

  function reset() {
    triggerHaptic('warning');
    setLookId(DEFAULT_DASHBOARD_MUNI_LOOK);
    setBackgroundId(DEFAULT_APP_PREFERENCES.muniBackground);
    setPreviewMode(atmosphere);
    setError('');
  }

  async function submit() {
    if (saving) return;
    if (!dirty) { onClose(); return; }
    setSaving(true);
    setError('');
    const result = await saveAppPreferences({ ...preferences, muniLook: look.id, muniBackground: background.id });
    if (!result.ok) { setError(result.error); setSaving(false); return; }
    await reloadPreferences();
    triggerHaptic('success');
    onClose();
  }

  return (
    <Modal visible animationType={preferences.reduceMotion ? 'none' : 'slide'} onRequestClose={() => { if (!saving) onClose(); }}>
      <View style={[styles.page, { backgroundColor: palette.background, paddingTop: Math.max(insets.top, spacing.sm) }]}>
        <View style={styles.container}>
          <View style={styles.header}>
            <Pressable accessibilityRole="button" accessibilityLabel="Cancel customization"
              disabled={saving} onPress={onClose} style={({ pressed }) => [styles.backBtn, pressed && styles.pressed]}>
              <ChevronLeft size={24} color={palette.text} strokeWidth={2.2} />
            </Pressable>
            <Text accessibilityRole="header" style={[styles.title, { color: palette.text, fontSize: font(18) }]}>
              Muni Customization
            </Text>
            <View style={styles.backBtn} />
          </View>

          <View style={styles.controlsRow}>
            <View style={[styles.modePill, { backgroundColor: dockBg, borderColor: palette.border }]}>
              {PREVIEW_MODES.map(({ id, label, Icon }) => {
                const active = previewMode === id;
                return (
                  <Pressable key={id} accessibilityRole="button"
                    accessibilityLabel={label}
                    accessibilityState={{ selected: active }}
                    onPress={() => { triggerHaptic('selection'); setPreviewMode(id); }}
                    style={[styles.modeBtn, active && { backgroundColor: activePillBg }]}>
                    <Icon size={17} color={active ? palette.primary : palette.muted} strokeWidth={2.1} />
                  </Pressable>
                );
              })}
            </View>

            <Pressable accessibilityRole="button" accessibilityLabel="Reset Muni to default look"
              disabled={saving || isDefault} onPress={reset}
              style={({ pressed }) => [
                styles.resetPill, { backgroundColor: dockBg, borderColor: palette.border },
                isDefault && styles.disabled, pressed && styles.pressed,
              ]}>
              <RotateCcw size={15} color={palette.muted} strokeWidth={2.1} />
              <Text style={[styles.resetText, { color: palette.text, fontSize: font(13) }]}>Reset</Text>
            </Pressable>
          </View>

          <View style={styles.stageWrap}>
            <View style={styles.stageCard}>
              <Image accessible={false} source={background.image} style={styles.stageImage} resizeMode="cover" />
              <View style={styles.topFade} pointerEvents="none">
                <Svg width="100%" height="100%">
                  <Defs>
                    <LinearGradient id="heroTopFade" x1="0%" x2="0%" y1="0%" y2="100%">
                      <Stop offset="0%" stopColor={palette.background} stopOpacity={1} />
                      <Stop offset="55%" stopColor={palette.background} stopOpacity={0.62} />
                      <Stop offset="100%" stopColor={palette.background} stopOpacity={0} />
                    </LinearGradient>
                  </Defs>
                  <Rect width="100%" height="100%" fill="url(#heroTopFade)" />
                </Svg>
              </View>
            </View>

            <Image source={look.image}
              accessibilityLabel={`Muni wearing ${look.label} in ${background.label}`}
              resizeMode="contain" resizeMethod="resize" style={styles.heroMascot} />

            <View style={[styles.specCard, { backgroundColor: specBg, borderColor: palette.border }]}
              accessibilityLiveRegion="polite">
              <View style={styles.specRow}>
                <Shirt size={14} color={!choosingScene ? palette.primary : palette.muted} strokeWidth={2.1} />
                <Text numberOfLines={1} style={[
                  styles.specText,
                  { fontSize: font(12), color: !choosingScene ? palette.text : palette.muted, fontWeight: !choosingScene ? '700' : '500' },
                ]}>
                  {look.label}
                </Text>
              </View>
              <View style={styles.specRow}>
                <ImageIcon size={14} color={choosingScene ? palette.primary : palette.muted} strokeWidth={2.1} />
                <Text numberOfLines={1} style={[
                  styles.specText,
                  { fontSize: font(12), color: choosingScene ? palette.text : palette.muted, fontWeight: choosingScene ? '700' : '500' },
                ]}>
                  {background.label}
                </Text>
              </View>
            </View>
          </View>

          <View style={[styles.dock, { backgroundColor: dockBg, borderColor: palette.border }]}>
            {(['outfits', 'scenes'] as const).map((key) => {
              const active = tab === key;
              const Icon = key === 'outfits' ? Shirt : ImageIcon;
              const label = key === 'outfits' ? 'Outfits' : 'Backgrounds';
              return (
                <Pressable key={key} accessibilityRole="tab" accessibilityState={{ selected: active }}
                  accessibilityLabel={label} onPress={() => { triggerHaptic('selection'); setTab(key); }}
                  style={[styles.dockTab, active && { backgroundColor: activePillBg }]}>
                  <Icon size={18} color={active ? palette.primary : palette.muted} strokeWidth={2.1} />
                  <Text style={[
                    styles.dockLabel,
                    { fontSize: font(13), color: active ? palette.text : palette.muted, fontWeight: active ? '700' : '600' },
                  ]}>
                    {label}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          {choosingScene ? (
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.catScroll} contentContainerStyle={styles.catRow}>
              {BACKGROUND_CATEGORIES.map((cat) => {
                const active = sceneCategory === cat;
                return (
                  <Pressable key={cat} accessibilityRole="button" accessibilityState={{ selected: active }}
                    onPress={() => { triggerHaptic('selection'); setSceneCategory(cat); }}
                    style={[styles.catChip, { backgroundColor: active ? palette.primary : dockBg, borderColor: active ? palette.primary : palette.border }]}>
                    <Text style={[styles.catText, { color: active ? palette.primaryText : palette.muted, fontSize: font(12) }]}>{cat}</Text>
                  </Pressable>
                );
              })}
            </ScrollView>
          ) : (
            <Text style={[styles.sectionLabel, { color: palette.muted, fontSize: font(12) }]}>
              {`Outfits · ${options.length}`}
            </Text>
          )}

          <ScrollView style={styles.gridScroll} contentContainerStyle={styles.grid}>
            {options.map((item) => {
              const selected = item.id === activeId;
              return (
                <Pressable key={item.id} accessibilityRole="button" accessibilityLabel={item.label}
                  accessibilityState={{ selected }} disabled={saving}
                  onPress={() => { triggerHaptic('selection'); if (choosingScene) setBackgroundId(item.id); else setLookId(item.id); }}
                  style={({ pressed }) => [
                    styles.tile,
                    { backgroundColor: selected ? palette.primary : dockBg, borderColor: selected ? palette.primary : palette.border },
                    pressed && styles.pressed,
                  ]}>
                  <View style={[
                    styles.thumbWrap, choosingScene ? styles.sceneThumb : styles.outfitThumb,
                    !choosingScene && { backgroundColor: selected ? 'rgba(255,255,255,0.16)' : palette.background },
                  ]}>
                    <Image source={item.image} resizeMethod="resize"
                      resizeMode={choosingScene ? 'cover' : 'contain'} style={styles.thumbImage} />
                  </View>
                  <Text numberOfLines={1} style={[
                    styles.tileLabel,
                    { fontSize: font(12), color: selected ? palette.primaryText : palette.text, fontWeight: selected ? '700' : '500' },
                  ]}>
                    {item.label}
                  </Text>
                </Pressable>
              );
            })}
          </ScrollView>

          <View style={[styles.footer, { paddingBottom: Math.max(insets.bottom, spacing.md) }]}>
            {error ? <Text accessibilityRole="alert" style={[styles.error, { color: palette.danger, fontSize: font(13) }]}>{error}</Text> : null}
            <Pressable accessibilityRole="button" disabled={saving} onPress={submit}
              style={({ pressed }) => [styles.cta, { backgroundColor: dirty ? palette.primary : activePillBg }, (pressed || saving) && styles.pressed]}>
              <Text style={[styles.ctaText, { fontSize: font(15), color: dirty ? palette.primaryText : palette.primary }]}>
                {saving ? 'Saving...' : dirty ? 'Save changes' : 'Done'}
              </Text>
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1 },
  container: { flex: 1, width: '100%', maxWidth: 620, alignSelf: 'center', paddingHorizontal: spacing.lg },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 4 },
  backBtn: { width: 44, height: 44, justifyContent: 'center' },
  title: { fontWeight: '700', letterSpacing: -0.2 },
  controlsRow: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 4, marginBottom: 10,
  },
  modePill: { flexDirection: 'row', padding: 4, borderRadius: 16, borderWidth: StyleSheet.hairlineWidth, gap: 4 },
  modeBtn: { width: 40, height: 34, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  resetPill: {
    flexDirection: 'row', alignItems: 'center', gap: 6, height: 42, paddingHorizontal: 14,
    borderRadius: 16, borderWidth: StyleSheet.hairlineWidth,
  },
  resetText: { fontWeight: '600' },
  disabled: { opacity: 0.4 },
  stageWrap: { width: '100%', aspectRatio: 1.56, maxHeight: 245, position: 'relative' },
  stageCard: { position: 'absolute', left: 0, right: 0, bottom: 0, top: 22, overflow: 'hidden', borderRadius: 24 },
  stageImage: { ...StyleSheet.absoluteFill, width: undefined, height: undefined, borderRadius: 24 },
  topFade: { position: 'absolute', top: 0, left: 0, right: 0, height: '42%' },
  heroMascot: { position: 'absolute', left: 2, bottom: -4, width: '50%', height: '100%' },
  specCard: {
    position: 'absolute', top: 6, right: 10, maxWidth: '46%', paddingHorizontal: 11, paddingVertical: 9,
    borderRadius: 16, borderWidth: StyleSheet.hairlineWidth, gap: 6,
  },
  specRow: { flexDirection: 'row', alignItems: 'center', gap: 7 },
  specText: { flexShrink: 1 },
  dock: {
    flexDirection: 'row', marginTop: 14, padding: 5, borderRadius: 18,
    borderWidth: StyleSheet.hairlineWidth, gap: 6,
  },
  dockTab: {
    flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    gap: 8, paddingVertical: 10, borderRadius: 14,
  },
  dockLabel: { letterSpacing: -0.1 },
  sectionLabel: { textAlign: 'center', fontWeight: '600', marginTop: 12, marginBottom: 10 },
  catScroll: { flexGrow: 0, marginTop: 10, marginBottom: 10 },
  catRow: { gap: 7, paddingHorizontal: 2 },
  catChip: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 999, borderWidth: StyleSheet.hairlineWidth },
  catText: { fontWeight: '700' },
  gridScroll: { flex: 1 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', columnGap: '3.2%', rowGap: 10, paddingBottom: 12 },
  tile: { width: '31.2%', borderRadius: 16, borderWidth: StyleSheet.hairlineWidth, padding: 5, gap: 6 },
  thumbWrap: { width: '100%', borderRadius: 12, overflow: 'hidden' },
  outfitThumb: { aspectRatio: 1, padding: 4 },
  sceneThumb: { aspectRatio: 1.48 },
  thumbImage: { width: '100%', height: '100%' },
  tileLabel: { textAlign: 'center', paddingBottom: 4, paddingHorizontal: 2 },
  footer: { paddingTop: 10, gap: spacing.sm },
  error: { fontWeight: '600' },
  cta: { minHeight: 50, borderRadius: radius.lg, alignItems: 'center', justifyContent: 'center' },
  ctaText: { fontWeight: '700' },
  pressed: { opacity: 0.72 },
});
