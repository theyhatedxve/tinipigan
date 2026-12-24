import { useState } from 'react';
import {
  Image, ImageBackground, Modal, Pressable, ScrollView, StyleSheet, Text, View,
} from 'react-native';
import { Check, ChevronLeft, ImageIcon, RotateCcw, Shirt, Smile } from 'lucide-react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { usePreferences } from '../../context/PreferencesContext';
import { getMuniBackgrounds, getMuniScene, outfits, poses } from '../../logic/mascot/muniLooks';
import { DEFAULT_APP_PREFERENCES, saveAppPreferences } from '../../logic/settings/settingsRepository';

const tabs = [
  { label: 'Outfits', icon: Shirt, options: outfits },
  { label: 'Poses', icon: Smile, options: poses },
  { label: 'Scenes', icon: ImageIcon, options: null },
];

export function MuniCustomizer({ onClose }: { onClose: () => void }) {
  const { preferences, palette, reloadPreferences } = usePreferences();
  const [lookId, setLookId] = useState(preferences.muniLook);
  const [backgroundId, setBackgroundId] = useState(preferences.muniBackground);
  const [tab, setTab] = useState(poses.some(item => item.id === lookId) ? tabs[1] : tabs[0]);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const { look, background } = getMuniScene(lookId, backgroundId, preferences.themeMode);
  const choosingScene = tab.options === null;
  const options = tab.options ?? getMuniBackgrounds(preferences.themeMode);

  function reset() {
    setLookId(DEFAULT_APP_PREFERENCES.muniLook);
    setBackgroundId(DEFAULT_APP_PREFERENCES.muniBackground);
    setTab(tabs[0]);
    setError('');
  }

  async function save() {
    if (saving) return;
    setSaving(true);
    const result = await saveAppPreferences({
      ...preferences, muniLook: look.id, muniBackground: background.id,
    });
    if (!result.ok) {
      setError(result.error);
      setSaving(false);
      return;
    }
    await reloadPreferences();
    onClose();
  }

  return (
    <Modal visible animationType={preferences.reduceMotion ? 'none' : 'slide'}
      onRequestClose={() => { if (!saving) onClose(); }}>
      <SafeAreaView style={[styles.page, { backgroundColor: palette.background }]}>
        <View style={styles.header}>
          <Pressable accessibilityRole="button" accessibilityLabel="Cancel customization"
            disabled={saving} onPress={onClose} style={styles.back}>
            <ChevronLeft size={24} color={palette.text} />
          </Pressable>
          <Text accessibilityRole="header" style={[styles.title, { color: palette.text }]}>
            Customize Muni
          </Text>
          <Pressable accessibilityRole="button" onPress={reset} disabled={saving} style={styles.reset}>
            <RotateCcw size={16} color={palette.text} />
            <Text style={{ color: palette.text }}>Reset</Text>
          </Pressable>
        </View>

        <ScrollView contentContainerStyle={styles.body}>
          <ImageBackground source={background.image} style={styles.preview} resizeMethod="resize">
            <Image source={look.image} resizeMode="contain" resizeMethod="resize" style={styles.model} />
            <View style={styles.caption} accessibilityLiveRegion="polite">
              <Text style={styles.selection}>{look.label}</Text>
              <Text style={styles.sceneName}>{background.label}</Text>
            </View>
          </ImageBackground>

          <View style={[styles.tabs, { backgroundColor: palette.surface }]}>
            {tabs.map(item => {
              const active = item === tab;
              const color = active ? '#FFFFFF' : palette.text;
              return (
                <Pressable key={item.label} accessibilityRole="tab"
                  accessibilityState={{ selected: active }}
                  accessibilityLabel={item.options === null ? 'Backgrounds' : item.label}
                  onPress={() => setTab(item)}
                  style={[styles.tab, active && styles.active]}>
                  <item.icon size={19} color={color} />
                  <Text style={[styles.tabLabel, { color }]}>{item.label}</Text>
                </Pressable>
              );
            })}
          </View>

          <View style={styles.grid}>
            {options.map(item => {
              const selected = item.id === (choosingScene ? background.id : look.id);
              return (
                <Pressable key={item.id} accessibilityRole="button"
                  accessibilityLabel={item.label} accessibilityState={{ selected }}
                  disabled={saving}
                  onPress={() => choosingScene ? setBackgroundId(item.id) : setLookId(item.id)}
                  style={({ pressed }) => [
                    styles.tile, { backgroundColor: palette.surface, borderColor: palette.border },
                    selected && { borderColor: palette.primary, backgroundColor: palette.primaryLight },
                    pressed && { opacity: 0.7 },
                  ]}>
                  <View style={[styles.thumbnail, choosingScene && styles.landscape]}>
                    <Image
                      source={item.image}
                      resizeMethod="resize"
                      resizeMode={choosingScene ? 'cover' : 'contain'}
                      style={styles.art}
                    />
                  </View>
                  <Text style={[styles.label, { color: palette.text }]}>{item.label}</Text>
                  {selected && <View style={styles.check}><Check color="#FFF" size={14} /></View>}
                </Pressable>
              );
            })}
          </View>
        </ScrollView>

        {error ? <Text accessibilityRole="alert" style={{ color: palette.danger }}>{error}</Text> : null}
        <Pressable accessibilityRole="button" disabled={saving} onPress={save}
          style={({ pressed }) => [styles.save, (pressed || saving) && { opacity: 0.7 }]}>
          <Text style={styles.saveText}>{saving ? 'Saving...' : 'Save changes'}</Text>
        </Pressable>
      </SafeAreaView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, paddingHorizontal: 16 },
  header: { flexDirection: 'row', alignItems: 'center', paddingVertical: 8, gap: 8 },
  back: { width: 44, minHeight: 44, justifyContent: 'center' },
  title: { flex: 1, fontSize: 19, fontWeight: '700' },
  reset: { flexDirection: 'row', gap: 6, minHeight: 44, alignItems: 'center' },
  body: { gap: 16, paddingBottom: 20, width: '100%', maxWidth: 600, alignSelf: 'center' },
  preview: {
    aspectRatio: 1.6, width: '100%', borderRadius: 24, overflow: 'hidden',
    flexDirection: 'row', alignItems: 'center', backgroundColor: '#352449',
  },
  model: { width: '59%', height: '100%' },
  caption: {
    flexShrink: 1, marginRight: 12, padding: 12, gap: 4, borderRadius: 16,
    backgroundColor: 'rgba(24,15,40,0.88)',
  },
  selection: { fontSize: 14, fontWeight: '700', color: '#FFFFFF' },
  sceneName: { fontSize: 12, color: '#E6D5FF' },
  tabs: { flexDirection: 'row', padding: 5, borderRadius: 18 },
  tab: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 4, paddingVertical: 9, borderRadius: 14 },
  tabLabel: { fontSize: 13, fontWeight: '600', textAlign: 'center' },
  active: { backgroundColor: '#58318E' },
  grid: { flexDirection: 'row', flexWrap: 'wrap', columnGap: '3.5%', rowGap: 12 },
  tile: { width: '31%', borderRadius: 17, borderWidth: 2, padding: 5, gap: 5 },
  thumbnail: { width: '100%', aspectRatio: 1, borderRadius: 11, overflow: 'hidden' },
  art: { width: '100%', height: '100%' },
  landscape: { aspectRatio: 1.45 },
  check: { position: 'absolute', top: 4, right: 4, padding: 4, borderRadius: 14, backgroundColor: '#58318E' },
  label: { fontSize: 12, fontWeight: '600', textAlign: 'center', paddingBottom: 5 },
  save: { marginVertical: 10, backgroundColor: '#58318E', borderRadius: 16, alignItems: 'center', padding: 16 },
  saveText: { color: '#FFFFFF', fontSize: 16, fontWeight: '700' },
});
