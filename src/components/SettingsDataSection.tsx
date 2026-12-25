import { Pressable, StyleSheet, Text, View } from 'react-native';
import {
  ChevronRight,
  Download,
  Lock,
  ShieldCheck,
  Trash2,
  Upload,
} from 'lucide-react-native';

import { usePreferences } from '../context/PreferencesContext';
import { scaleFontSize } from '../styles/theme';

export type SettingsDataSectionProps = {
  onOpenBackupRestore: () => void;
  onResetVault: () => void;
};

export function SettingsDataSection({
  onOpenBackupRestore,
  onResetVault,
}: SettingsDataSectionProps) {
  const { palette, isDark, preferences } = usePreferences();
  const softBg = isDark ? '#1A1328' : '#F4F0FA';
  const errBg = isDark ? '#351420' : '#FEECEC';
  const errFg = isDark ? '#FB7185' : '#BE123C';
  const size = (v: number) => scaleFontSize(v, preferences.largeText);

  const jsonRows = [
    {
      key: 'export',
      title: 'Export Encrypted JSON',
      sub: 'Save a .json file with a separate export password',
      Icon: Download,
    },
    {
      key: 'import',
      title: 'Import Encrypted JSON',
      sub: 'Decrypt & restore a .json file with its export password',
      Icon: Upload,
    },
  ];

  return (
    <View style={styles.wrap}>
      {/* Primary Focal Point: Encrypted JSON Backup */}
      <View style={styles.backupHero}>
        <View style={styles.heroTop}>
          <View style={styles.heroIcon}>
            <ShieldCheck size={20} color="#FFFFFF" strokeWidth={2.2} />
          </View>
          <View style={styles.heroCopy}>
            <Text style={[styles.heroTitle, { fontSize: size(16) }]}>
              Encrypted JSON backup
            </Text>
            <Text style={[styles.heroSub, { fontSize: size(12) }]}>
              AES-256-GCM protected .json file for moving or restoring your vault
            </Text>
          </View>
        </View>
        <Pressable
          accessibilityRole="button"
          onPress={onOpenBackupRestore}
          style={({ pressed }) => [styles.heroBtn, pressed && styles.pressed]}
        >
          <Lock size={16} color="#2B0D4F" strokeWidth={2.3} />
          <Text style={[styles.heroBtnText, { fontSize: size(14) }]}>
            Open Encrypted Export / Import
          </Text>
        </Pressable>
      </View>

      {/* Encrypted JSON Actions */}
      <View style={styles.section}>
        <Text style={[styles.eyebrow, { color: palette.muted, fontSize: size(11) }]}>
          ENCRYPTED JSON FILE
        </Text>
        <View style={[styles.group, { backgroundColor: palette.surface, borderColor: palette.border }]}>
          {jsonRows.map(({ key, title, sub, Icon }, idx) => (
            <View key={key}>
              {idx > 0 ? <View style={[styles.divider, { borderTopColor: palette.border }]} /> : null}
              <Pressable
                accessibilityRole="button"
                onPress={onOpenBackupRestore}
                style={({ pressed }) => [styles.row, pressed && styles.pressed]}
              >
                <View style={[styles.iconBox, { backgroundColor: softBg }]}>
                  <Icon size={17} color={palette.primary} strokeWidth={2.1} />
                </View>
                <View style={styles.rowMeta}>
                  <Text style={[styles.rowTitle, { color: palette.text, fontSize: size(14) }]}>
                    {title}
                  </Text>
                  <Text style={[styles.rowSub, { color: palette.muted, fontSize: size(12) }]}>
                    {sub}
                  </Text>
                </View>
                <ChevronRight size={16} color={palette.muted} />
              </Pressable>
            </View>
          ))}
        </View>
        <View style={[styles.notice, { backgroundColor: palette.primaryLight }]}>
          <Text style={[styles.noticeText, { color: palette.primary, fontSize: size(12) }]}>
            Exports are always encrypted as .json with a password separate from your master password — nobody else can decode or import the file.
          </Text>
        </View>
      </View>

      {/* Danger Zone */}
      <View style={styles.section}>
        <Text style={[styles.eyebrow, { color: errFg, fontSize: size(11) }]}>
          DANGER ZONE
        </Text>
        <View style={[styles.group, { backgroundColor: palette.surface, borderColor: palette.border }]}>
          <View style={styles.row}>
            <View style={[styles.iconBox, { backgroundColor: errBg }]}>
              <Trash2 size={17} color={errFg} strokeWidth={2.1} />
            </View>
            <View style={styles.rowMeta}>
              <Text style={[styles.rowTitle, { color: palette.text, fontSize: size(14) }]}>
                Reset vault
              </Text>
              <Text style={[styles.rowSub, { color: palette.muted, fontSize: size(12) }]}>
                Delete all local data on this device
              </Text>
            </View>
            <Pressable
              accessibilityRole="button"
              onPress={onResetVault}
              style={({ pressed }) => [styles.resetBtn, { backgroundColor: errBg }, pressed && styles.pressed]}
            >
              <Text style={[styles.resetText, { color: errFg, fontSize: size(12) }]}>
                Reset
              </Text>
            </Pressable>
          </View>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: 18 },
  backupHero: { backgroundColor: '#2B0D4F', borderRadius: 22, padding: 16, gap: 14 },
  heroTop: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  heroIcon: {
    width: 42, height: 42, borderRadius: 13,
    backgroundColor: 'rgba(255,255,255,0.14)', alignItems: 'center', justifyContent: 'center',
  },
  heroCopy: { flex: 1, gap: 2 },
  heroTitle: { color: '#FFFFFF', fontWeight: '800', letterSpacing: -0.2 },
  heroSub: { color: 'rgba(255,255,255,0.72)', fontWeight: '500', lineHeight: 16 },
  heroBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 7,
    minHeight: 46, borderRadius: 13, backgroundColor: '#FFFFFF',
  },
  heroBtnText: { color: '#2B0D4F', fontWeight: '800' },
  section: { gap: 8 },
  eyebrow: { fontWeight: '700', letterSpacing: 0.7, paddingHorizontal: 2 },
  group: { borderRadius: 18, borderWidth: StyleSheet.hairlineWidth, overflow: 'hidden' },
  divider: { borderTopWidth: StyleSheet.hairlineWidth, marginLeft: 62 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 14, paddingVertical: 13 },
  iconBox: { width: 36, height: 36, borderRadius: 11, alignItems: 'center', justifyContent: 'center' },
  rowMeta: { flex: 1, gap: 1 },
  rowTitle: { fontWeight: '700' },
  rowSub: { fontWeight: '500' },
  notice: { borderRadius: 12, paddingHorizontal: 12, paddingVertical: 9 },
  noticeText: { fontWeight: '600', lineHeight: 16 },
  resetBtn: { paddingHorizontal: 14, minHeight: 34, borderRadius: 999, alignItems: 'center', justifyContent: 'center' },
  resetText: { fontWeight: '800' },
  pressed: { opacity: 0.74 },
});
