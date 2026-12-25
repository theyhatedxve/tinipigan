import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { AlertCircle, CheckCircle2, Download } from 'lucide-react-native';

import { usePreferences } from '../context/PreferencesContext';
import { formatMegabytes } from '../logic/updates/githubUpdater';
import type { useAppUpdater } from '../logic/updates/useAppUpdater';
import { scaleFontSize } from '../styles/theme';
import { AppDialog } from './AppDialog';

type UpdaterVM = ReturnType<typeof useAppUpdater>;

function formatReleaseDate(iso: string | null): string | null {
  if (!iso) return null;
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return null;
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

export function AppUpdateModal({
  visible,
  updater,
  onClose,
}: {
  visible: boolean;
  updater: UpdaterVM;
  onClose: () => void;
}) {
  const { palette, isDark, preferences } = usePreferences();
  const softBg = isDark ? '#1A1328' : '#F4F0FA';
  const trackBg = isDark ? '#2A203E' : '#E6DDF5';
  const okBg = isDark ? '#122B1E' : '#E6F7ED';
  const okFg = isDark ? '#4ADE80' : '#15803D';
  const errBg = isDark ? '#351420' : '#FEECEC';
  const errFg = isDark ? '#FB7185' : '#BE123C';
  const size = (v: number) => scaleFontSize(v, preferences.largeText);

  const pct = Math.min(100, Math.max(0, Math.round(updater.progress.fraction * 100)));
  const writtenLabel = formatMegabytes(updater.progress.writtenBytes);
  const totalLabel = updater.release
    ? formatMegabytes(updater.release.apkSizeBytes)
    : formatMegabytes(updater.progress.totalBytes);
  const releaseDate = formatReleaseDate(updater.release?.publishedAt ?? null);
  const notes = (updater.release?.releaseNotes ?? '').trim() || 'Performance improvements and bug fixes.';
  const isUpToDate = updater.phase === 'up_to_date';
  const isReady = updater.phase === 'ready_to_install';
  const isChecking = updater.phase === 'checking';
  const isDownloading = updater.phase === 'downloading';
  const isError = updater.phase === 'error';

  const badgeBg = isUpToDate || isReady ? okBg : isError ? errBg : palette.primaryLight;
  const title = isChecking
    ? 'Checking for updates'
    : updater.release?.releaseName || `Tinipigan v${updater.release?.latestVersion ?? updater.currentVersion}`;
  const subtitle = isChecking
    ? `Installed v${updater.currentVersion}`
    : [
        updater.release?.hasUpdate ? `v${updater.currentVersion} → v${updater.release.latestVersion}` : `v${updater.currentVersion}`,
        releaseDate,
        updater.release?.apkSizeBytes ? formatMegabytes(updater.release.apkSizeBytes) : null,
      ].filter(Boolean).join(' · ');

  return (
    <AppDialog
      visible={visible}
      onClose={onClose}
      variant="sheet"
      title={title}
      subtitle={subtitle}
      badge={
        <View style={[styles.iconBadge, { backgroundColor: badgeBg }]}>
          {isChecking ? (
            <ActivityIndicator size="small" color={palette.primary} />
          ) : isUpToDate || isReady ? (
            <CheckCircle2 size={20} color={okFg} strokeWidth={2.2} />
          ) : isError ? (
            <AlertCircle size={20} color={errFg} strokeWidth={2.2} />
          ) : (
            <Download size={20} color={palette.primary} strokeWidth={2.2} />
          )}
        </View>
      }
      footer={
        <>
          <Pressable
            accessibilityRole="button"
            onPress={onClose}
            style={({ pressed }) => [styles.secondaryBtn, { backgroundColor: softBg }, pressed && styles.pressed]}
          >
            <Text style={[styles.secondaryText, { color: palette.text, fontSize: size(14) }]}>
              {isDownloading ? 'Hide' : isUpToDate ? 'Close' : 'Later'}
            </Text>
          </Pressable>
          {isReady ? (
            <Pressable
              accessibilityRole="button"
              onPress={() => void updater.installDownloadedApk()}
              style={({ pressed }) => [styles.primaryBtn, { backgroundColor: okFg }, pressed && styles.pressed]}
            >
              <Text style={[styles.primaryText, { fontSize: size(14) }]}>Install update</Text>
            </Pressable>
          ) : updater.phase === 'available' ? (
            <Pressable
              accessibilityRole="button"
              onPress={() => void updater.downloadAndInstall()}
              style={({ pressed }) => [styles.primaryBtn, { backgroundColor: palette.primary }, pressed && styles.pressed]}
            >
              <Text style={[styles.primaryText, { fontSize: size(14) }]}>Download update</Text>
            </Pressable>
          ) : isError ? (
            <Pressable
              accessibilityRole="button"
              onPress={() => void updater.checkForUpdate()}
              style={({ pressed }) => [styles.primaryBtn, { backgroundColor: palette.primary }, pressed && styles.pressed]}
            >
              <Text style={[styles.primaryText, { fontSize: size(14) }]}>Retry</Text>
            </Pressable>
          ) : null}
        </>
      }
    >
      <View style={styles.body}>
        {isChecking ? (
          <View style={[styles.checkingCard, { backgroundColor: softBg }]}>
            <Text style={[styles.checkingText, { color: palette.muted, fontSize: size(13) }]}>
              Contacting GitHub releases…
            </Text>
          </View>
        ) : (
          <>
            {updater.release ? (
              <View style={[styles.notesCard, { backgroundColor: softBg }]}>
                <Text style={[styles.notesHeading, { color: palette.muted, fontSize: size(12) }]}>
                  {isUpToDate ? 'Current release' : "What's new"}
                </Text>
                <ScrollView style={styles.notesScroll} showsVerticalScrollIndicator={false}>
                  <Text style={[styles.notesText, { color: palette.text, fontSize: size(13) }]}>
                    {notes}
                  </Text>
                </ScrollView>
              </View>
            ) : null}

            {isDownloading ? (
              <View style={styles.progressBox}>
                <View style={styles.progressTop}>
                  <Text style={[styles.progressLabel, { color: palette.text, fontSize: size(13) }]}>
                    {writtenLabel} of {totalLabel}
                  </Text>
                  <Text style={[styles.progressPct, { color: palette.primary, fontSize: size(13) }]}>
                    {pct}%
                  </Text>
                </View>
                <View style={[styles.track, { backgroundColor: trackBg }]}>
                  <View style={[styles.fill, { width: `${pct}%`, backgroundColor: palette.primary }]} />
                </View>
              </View>
            ) : null}

            {isError && updater.errorMessage ? (
              <View style={[styles.errorBox, { backgroundColor: errBg }]}>
                <Text style={[styles.errorText, { color: errFg, fontSize: size(12) }]}>
                  {updater.errorMessage}
                </Text>
              </View>
            ) : null}
          </>
        )}
      </View>
    </AppDialog>
  );
}

const styles = StyleSheet.create({
  iconBadge: { width: 42, height: 42, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  body: { paddingHorizontal: 18, paddingBottom: 14, gap: 12 },
  checkingCard: { borderRadius: 16, padding: 18, alignItems: 'center' },
  checkingText: { fontWeight: '600' },
  notesCard: { borderRadius: 16, padding: 14, gap: 6 },
  notesHeading: { fontWeight: '700' },
  notesScroll: { maxHeight: 160 },
  notesText: { lineHeight: 20, fontWeight: '500' },
  progressBox: { gap: 7 },
  progressTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  progressLabel: { fontWeight: '600', fontVariant: ['tabular-nums'] },
  progressPct: { fontWeight: '800', fontVariant: ['tabular-nums'] },
  track: { height: 6, borderRadius: 3, overflow: 'hidden' },
  fill: { height: '100%', borderRadius: 3 },
  errorBox: { borderRadius: 12, paddingHorizontal: 12, paddingVertical: 10 },
  errorText: { fontWeight: '600', lineHeight: 17 },
  secondaryBtn: { flex: 1, minHeight: 48, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  secondaryText: { fontWeight: '700' },
  primaryBtn: { flex: 1.4, minHeight: 48, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  primaryText: { color: '#FFFFFF', fontWeight: '800' },
  pressed: { opacity: 0.75 },
});
