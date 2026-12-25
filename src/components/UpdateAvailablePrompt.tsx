import { router } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { ArrowRight, Download } from 'lucide-react-native';

import { useAuth } from '../context/AuthContext';
import { usePreferences } from '../context/PreferencesContext';
import {
  fetchLatestGitHubRelease,
  formatMegabytes,
  type ReleaseUpdateInfo,
} from '../logic/updates/githubUpdater';
import { scaleFontSize } from '../styles/theme';
import { AppDialog } from './AppDialog';

export function UpdateAvailablePrompt() {
  const { status } = useAuth();
  const { palette, isDark, preferences } = usePreferences();
  const [release, setRelease] = useState<ReleaseUpdateInfo | null>(null);
  const [visible, setVisible] = useState(false);
  const checkedRef = useRef(false);

  const softBg = isDark ? '#1A1328' : '#F4F0FA';
  const size = (v: number) => scaleFontSize(v, preferences.largeText);

  useEffect(() => {
    if (status !== 'unlocked' || checkedRef.current) return;
    checkedRef.current = true;
    let active = true;

    void fetchLatestGitHubRelease().then((res) => {
      if (!active || !res.ok || !res.data.hasUpdate) return;
      setRelease(res.data);
      setVisible(true);
    });

    return () => { active = false; };
  }, [status]);

  if (!release) return null;

  const notes = release.releaseNotes.trim() || 'Performance improvements and bug fixes.';
  const title = release.releaseName || `Tinipigan v${release.latestVersion}`;

  return (
    <AppDialog
      visible={visible}
      onClose={() => setVisible(false)}
      variant="sheet"
      title={title}
      subtitle={`v${release.currentVersion} → v${release.latestVersion}${release.apkSizeBytes > 0 ? ` · ${formatMegabytes(release.apkSizeBytes)}` : ''}`}
      badge={
        <View style={[styles.iconBadge, { backgroundColor: palette.primaryLight }]}>
          <Download size={20} color={palette.primary} strokeWidth={2.2} />
        </View>
      }
      footer={
        <>
          <Pressable
            accessibilityRole="button"
            onPress={() => setVisible(false)}
            style={({ pressed }) => [styles.secondaryBtn, { backgroundColor: softBg }, pressed && styles.pressed]}
          >
            <Text style={[styles.secondaryText, { color: palette.text, fontSize: size(14) }]}>Later</Text>
          </Pressable>
          <Pressable
            accessibilityRole="button"
            onPress={() => { setVisible(false); router.push('/settings'); }}
            style={({ pressed }) => [styles.primaryBtn, { backgroundColor: palette.primary }, pressed && styles.pressed]}
          >
            <Text style={[styles.primaryText, { fontSize: size(14) }]}>Update now</Text>
            <ArrowRight size={15} color="#FFFFFF" strokeWidth={2.3} />
          </Pressable>
        </>
      }
    >
      <View style={styles.body}>
        <View style={[styles.notesCard, { backgroundColor: softBg }]}>
          <Text style={[styles.notesHeading, { color: palette.muted, fontSize: size(12) }]}>
            What&apos;s new
          </Text>
          <ScrollView style={styles.notesScroll} showsVerticalScrollIndicator={false}>
            <Text style={[styles.notesText, { color: palette.text, fontSize: size(13) }]}>
              {notes}
            </Text>
          </ScrollView>
        </View>
      </View>
    </AppDialog>
  );
}

const styles = StyleSheet.create({
  iconBadge: { width: 42, height: 42, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  body: { paddingHorizontal: 18, paddingBottom: 14 },
  notesCard: { borderRadius: 16, padding: 14, gap: 6 },
  notesHeading: { fontWeight: '700' },
  notesScroll: { maxHeight: 150 },
  notesText: { lineHeight: 20, fontWeight: '500' },
  secondaryBtn: { flex: 1, minHeight: 48, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  secondaryText: { fontWeight: '700' },
  primaryBtn: { flex: 1.4, minHeight: 48, borderRadius: 14, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6 },
  primaryText: { color: '#FFFFFF', fontWeight: '800' },
  pressed: { opacity: 0.75 },
});
