import { Text, View } from 'react-native';
import { Download, History, Upload } from 'lucide-react-native';

import { usePreferences } from '../context/PreferencesContext';
import type { BackupHistoryEntry, RestoreHistoryEntry } from '../logic/backup/backupRepository';
import { formatShortDate } from '../logic/utils/id';
import { backupStyles as styles } from '../styles/backup.styles';
import { scaleFontSize } from '../styles/theme';

export function BackupHistoryCard({
  backupHistory,
  restoreHistory,
}: {
  backupHistory: BackupHistoryEntry[];
  restoreHistory: RestoreHistoryEntry[];
}) {
  const { palette, isDark, preferences } = usePreferences();
  const size = (v: number) => scaleFontSize(v, preferences.largeText);
  const fieldBg = isDark ? '#1A1328' : '#F4F0FA';
  const okBg = isDark ? '#133122' : '#E7F7EE';
  const okFg = isDark ? '#4ADE80' : '#15803D';
  const errBg = isDark ? '#351420' : '#FEECEC';
  const errFg = isDark ? '#FB7185' : '#BE123C';

  const items = [
    ...backupHistory.map((e) => ({
      key: `b-${e.id}`,
      isExport: true,
      title: e.displayName,
      meta: `${formatShortDate(e.createdAt)}${e.fileSizeBytes !== null ? ` · ${(e.fileSizeBytes / 1024).toFixed(1)} KB` : ''}`,
      result: e.result,
    })),
    ...restoreHistory.map((e) => ({
      key: `r-${e.id}`,
      isExport: false,
      title: `Restore · #${e.backupHash.slice(0, 8)}`,
      meta: formatShortDate(e.createdAt),
      result: e.result,
    })),
  ];

  return (
    <View style={styles.historySection}>
      <View style={styles.historyHeader}>
        <Text style={[styles.historyHeading, { color: palette.text, fontSize: size(15) }]}>
          Recent activity
        </Text>
        {items.length > 0 ? (
          <Text style={[styles.cardSub, { color: palette.muted, fontSize: size(12) }]}>
            {items.length}
          </Text>
        ) : null}
      </View>

      <View style={[styles.historyCard, { backgroundColor: palette.surface, borderColor: palette.border }]}>
        {items.length === 0 ? (
          <View style={styles.emptyRow}>
            <View style={[styles.iconTileSm, { backgroundColor: fieldBg }]}>
              <History size={16} color={palette.muted} strokeWidth={2} />
            </View>
            <Text style={[styles.cardSub, { color: palette.muted, fontSize: size(13) }]}>
              No exports or restores recorded yet.
            </Text>
          </View>
        ) : (
          items.map((entry, idx) => {
            const ok = entry.result === 'succeeded';
            const bad = entry.result === 'failed';
            return (
              <View
                key={entry.key}
                style={[
                  styles.historyRow,
                  idx > 0 && { borderTopWidth: 1, borderTopColor: palette.border },
                ]}
              >
                <View style={[styles.iconTileSm, { backgroundColor: fieldBg }]}>
                  {entry.isExport
                    ? <Download size={15} color={palette.primary} />
                    : <Upload size={15} color={palette.primary} />}
                </View>
                <View style={styles.flex}>
                  <Text style={[styles.historyTitle, { color: palette.text, fontSize: size(13) }]} numberOfLines={1}>
                    {entry.title}
                  </Text>
                  <Text style={[styles.cardSub, { color: palette.muted, fontSize: size(11) }]}>
                    {entry.meta}
                  </Text>
                </View>
                <View style={[styles.statusPill, { backgroundColor: ok ? okBg : bad ? errBg : fieldBg }]}>
                  <Text style={[styles.statusText, { color: ok ? okFg : bad ? errFg : palette.muted, fontSize: size(11) }]}>
                    {entry.result}
                  </Text>
                </View>
              </View>
            );
          })
        )}
      </View>
    </View>
  );
}
