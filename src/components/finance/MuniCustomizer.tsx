import { useState } from 'react';
import { Image, ImageBackground, Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Check, ChevronLeft, RotateCcw } from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';

import { usePreferences } from '../../context/PreferencesContext';
import {
  DEFAULT_DASHBOARD_MUNI_LOOK, dashboardOutfits, getDashboardMuniScene, getMuniBackgrounds,
} from '../../logic/mascot/muniLooks';
import { DEFAULT_APP_PREFERENCES, saveAppPreferences } from '../../logic/settings/settingsRepository';
import { radius, scaleFontSize, spacing } from '../../styles/theme';

type TabKey = 'outfits' | 'scenes';

export function MuniCustomizer({ onClose }: { onClose: () => void }) {
  const insets = useSafeAreaInsets();
  const { preferences, palette, isDark, reloadPreferences } = usePreferences();
  const [lookId, setLookId] = useState(preferences.muniLook);
  const [backgroundId, setBackgroundId] = useState(preferences.muniBackground);
  const [tab, setTab] = useState<TabKey>('outfits');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const scenes = getMuniBackgrounds(preferences.themeMode);
  const { look, background } = getDashboardMuniScene(lookId, backgroundId, preferences.themeMode);
  const saved = getDashboardMuniScene(
    preferences.muniLook, preferences.muniBackground, preferences.themeMode,
  );
  const dirty = look.id !== saved.look.id || background.id !== saved.background.id;
  const isDefault =
    look.id === DEFAULT_DASHBOARD_MUNI_LOOK && background.id === DEFAULT_APP_PREFERENCES.muniBackground;

  const choosingScene = tab === 'scenes';
  const options = choosingScene ? scenes : dashboardOutfits;
  const activeId = choosingScene ? background.id : look.id;
  const activeIndex = Math.max(0, options.findIndex((item) => item.id === activeId)) + 1;
  const font = (value: number) => scaleFontSize(value, preferences.largeText);

  function reset() {
    setLookId(DEFAULT_DASHBOARD_MUNI_LOOK);
    setBackgroundId(DEFAULT_APP_PREFERENCES.muniBackground);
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
    onClose();
  }

  return (
    <Modal
      visible
      statusBarTranslucent
      animationType={preferences.reduceMotion ? 'none' : 'fade'}
      onRequestClose={() => { if (!saving) onClose(); }}
    >
      <View style={[styles.root, { backgroundColor: palette.surface }]}>
        <ImageBackground source={background.image} style={styles.stage} resizeMode="cover">
          <View style={StyleSheet.absoluteFill} pointerEvents="none">
            <Svg width="100%" height="100%">
              <Defs>
                <LinearGradient id="stageScrim" x1="0%" x2="0%" y1="0%" y2="100%">
                  <Stop offset="0%" stopColor="#0D0818" stopOpacity={0.5} />
                  <Stop offset="24%" stopColor="#0D0818" stopOpacity={0} />
                  <Stop offset="58%" stopColor="#0D0818" stopOpacity={0} />
                  <Stop offset="100%" stopColor="#0D0818" stopOpacity={0.78} />
                </LinearGradient>
              </Defs>
              <Rect width="100%" height="100%" fill="url(#stageScrim)" />
            </Svg>
          </View>

          <View style={[styles.topBar, { paddingTop: Math.max(insets.top, spacing.md) + 6 }]}>
            <Pressable accessibilityRole="button" accessibilityLabel="Cancel customization"
              disabled={saving} onPress={onClose}
              style={({ pressed }) => [styles.iconBtn, pressed && styles.pressed]}>
              <ChevronLeft size={22} color="#FFFFFF" strokeWidth={2.3} />
            </Pressable>
            {!isDefault && (
              <Pressable accessibilityRole="button" accessibilityLabel="Reset Muni to default look"
                disabled={saving} onPress={reset}
                style={({ pressed }) => [styles.resetBtn, pressed && styles.pressed]}>
                <RotateCcw size={14} color="#FFFFFF" strokeWidth={2.2} />
                <Text style={[styles.resetText, { fontSize: font(13) }]}>Reset</Text>
              </Pressable>
            )}
          </View>

          <View style={styles.heroWrap} pointerEvents="none">
            <Image source={look.image}
              accessibilityLabel={`Muni wearing ${look.label} in ${background.label}`}
              resizeMode="contain" resizeMethod="resize" style={styles.heroMascot} />
          </View>

          <View style={styles.stageCaption} accessibilityLiveRegion="polite">
            <View style={styles.captionInner}>
              <Text style={[styles.lookName, { fontSize: font(26) }]} numberOfLines={1}>{look.label}</Text>
              <Text style={[styles.sceneSubtitle, { fontSize: font(13) }]} numberOfLines={1}>{background.label}</Text>
            </View>
          </View>
        </ImageBackground>

        <View style={[
          styles.tray,
          { backgroundColor: palette.surface, paddingBottom: Math.max(insets.bottom, spacing.lg) },
        ]}>
          <View style={styles.trayInner}>
            <View style={[styles.tabRow, { borderBottomColor: palette.border }]}>
              <View style={styles.tabsLeft}>
                {(['outfits', 'scenes'] as const).map((key) => {
                  const active = tab === key;
                  const label = key === 'outfits' ? 'Outfits' : 'Scenes';
                  return (
                    <Pressable key={key} accessibilityRole="tab"
                      accessibilityState={{ selected: active }}
                      accessibilityLabel={key === 'scenes' ? 'Backgrounds' : label}
                      onPress={() => setTab(key)} style={styles.tabBtn}>
                      <Text style={[
                        styles.tabLabel,
                        { fontSize: font(15), color: active ? palette.text : palette.muted, fontWeight: active ? '700' : '600' },
                      ]}>
                        {label}
                      </Text>
                      <View style={[styles.tabLine, { backgroundColor: active ? palette.primary : 'transparent' }]} />
                    </Pressable>
                  );
                })}
              </View>
              <Text style={[styles.counter, { color: palette.muted, fontSize: font(12) }]}>
                {`${activeIndex} / ${options.length}`}
              </Text>
            </View>

            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.rail}>
              {options.map((item) => {
                const selected = item.id === activeId;
                return (
                  <Pressable key={item.id} accessibilityRole="button" accessibilityLabel={item.label}
                    accessibilityState={{ selected }} disabled={saving}
                    onPress={() => (choosingScene ? setBackgroundId(item.id) : setLookId(item.id))}
                    style={({ pressed }) => [
                      styles.swatchWrap, choosingScene ? styles.sceneWidth : styles.outfitWidth,
                      pressed && styles.pressed,
                    ]}>
                    <View style={[
                      styles.swatch, choosingScene ? styles.sceneRatio : styles.outfitRatio,
                      {
                        backgroundColor: selected
                          ? palette.primaryLight
                          : isDark ? '#251C36' : palette.background,
                        borderColor: selected ? palette.primary : 'transparent',
                      },
                    ]}>
                      <Image source={item.image} resizeMethod="resize"
                        resizeMode={choosingScene ? 'cover' : 'contain'} style={styles.swatchImage} />
                      {choosingScene && (
                        <View style={styles.sceneScrim} pointerEvents="none">
                          <Text numberOfLines={1} style={[styles.sceneTileLabel, { fontSize: font(12) }]}>
                            {item.label}
                          </Text>
                        </View>
                      )}
                      {selected && (
                        <View style={[styles.checkDot, { backgroundColor: palette.primary }]}>
                          <Check size={12} color={palette.primaryText} strokeWidth={3} />
                        </View>
                      )}
                    </View>
                    {!choosingScene && (
                      <Text numberOfLines={1} style={[
                        styles.swatchLabel,
                        { fontSize: font(12), color: selected ? palette.text : palette.muted, fontWeight: selected ? '700' : '500' },
                      ]}>
                        {item.label}
                      </Text>
                    )}
                  </Pressable>
                );
              })}
            </ScrollView>

            <View style={styles.footer}>
              {error ? (
                <Text accessibilityRole="alert" style={[styles.error, { color: palette.danger, fontSize: font(13) }]}>
                  {error}
                </Text>
              ) : null}
              <Pressable accessibilityRole="button" disabled={saving} onPress={submit}
                style={({ pressed }) => [
                  styles.cta,
                  { backgroundColor: dirty ? palette.primary : palette.primaryLight },
                  (pressed || saving) && styles.pressed,
                ]}>
                <Text style={[
                  styles.ctaText,
                  { fontSize: font(15), color: dirty ? palette.primaryText : palette.primary },
                ]}>
                  {saving ? 'Saving...' : dirty ? 'Save look' : 'Done'}
                </Text>
              </Pressable>
            </View>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  stage: { flex: 1 },
  topBar: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: spacing.lg, zIndex: 2,
  },
  iconBtn: {
    width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center',
    backgroundColor: 'rgba(13,8,24,0.38)',
  },
  resetBtn: {
    minHeight: 40, flexDirection: 'row', alignItems: 'center', gap: 6,
    paddingHorizontal: 14, borderRadius: 20, backgroundColor: 'rgba(13,8,24,0.38)',
  },
  resetText: { color: '#FFFFFF', fontWeight: '600' },
  heroWrap: {
    flex: 1, alignItems: 'center', justifyContent: 'flex-end',
    paddingHorizontal: spacing.xl, paddingBottom: spacing.xxl,
  },
  heroMascot: { width: '100%', height: '100%', maxWidth: 340, maxHeight: 340 },
  stageCaption: {
    position: 'absolute', left: 0, right: 0, bottom: spacing.xxxl + 6,
    paddingHorizontal: spacing.xl,
  },
  captionInner: { width: '100%', maxWidth: 640, alignSelf: 'center', gap: 2 },
  lookName: {
    color: '#FFFFFF', fontWeight: '800', letterSpacing: -0.5,
    textShadowColor: 'rgba(13,8,24,0.65)', textShadowRadius: 10,
  },
  sceneSubtitle: {
    color: 'rgba(255,255,255,0.86)', fontWeight: '600',
    textShadowColor: 'rgba(13,8,24,0.6)', textShadowRadius: 6,
  },
  tray: {
    marginTop: -24, borderTopLeftRadius: 28, borderTopRightRadius: 28, paddingTop: spacing.lg,
  },
  trayInner: { width: '100%', maxWidth: 640, alignSelf: 'center', gap: spacing.lg },
  tabRow: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    marginHorizontal: spacing.xl, borderBottomWidth: StyleSheet.hairlineWidth,
  },
  tabsLeft: { flexDirection: 'row', gap: spacing.xxl },
  tabBtn: { gap: 10 },
  tabLabel: { letterSpacing: -0.2 },
  tabLine: { height: 2.5, borderRadius: 2 },
  counter: { fontWeight: '600', fontVariant: ['tabular-nums'], paddingBottom: 10 },
  rail: { paddingHorizontal: spacing.xl, gap: spacing.md },
  swatchWrap: { gap: 7 },
  outfitWidth: { width: 104 },
  sceneWidth: { width: 156 },
  swatch: { width: '100%', borderRadius: 20, borderWidth: 2, overflow: 'hidden' },
  outfitRatio: { aspectRatio: 0.9, padding: 6 },
  sceneRatio: { aspectRatio: 1.55 },
  swatchImage: { width: '100%', height: '100%' },
  sceneScrim: {
    position: 'absolute', left: 0, right: 0, bottom: 0,
    paddingHorizontal: 10, paddingVertical: 8, backgroundColor: 'rgba(13,8,24,0.52)',
  },
  sceneTileLabel: { color: '#FFFFFF', fontWeight: '700' },
  checkDot: {
    position: 'absolute', top: 7, right: 7, width: 22, height: 22, borderRadius: 11,
    alignItems: 'center', justifyContent: 'center',
  },
  swatchLabel: { textAlign: 'center' },
  footer: { paddingHorizontal: spacing.xl, gap: spacing.sm },
  error: { fontWeight: '600' },
  cta: { minHeight: 52, borderRadius: radius.lg, alignItems: 'center', justifyContent: 'center' },
  ctaText: { fontWeight: '700', letterSpacing: -0.1 },
  pressed: { opacity: 0.72 },
});
