import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Trash2 } from 'lucide-react-native';

import { usePreferences } from '../context/PreferencesContext';
import type { VaultItemSummary } from '../logic/vault/vaultRepository';
import type { VaultProps } from '../screens/VaultScreen';
import { scaleFontSize } from '../styles/theme';
import { AppDialog } from './AppDialog';

export type VaultDeleteDialogProps = {
  item: VaultItemSummary | null;
  styles: VaultProps['styles'];
  dangerColor: string;
  onCancel: () => void;
  onConfirm: (id: string) => void;
};

export function VaultDeleteDialog({
  item,
  dangerColor,
  onCancel,
  onConfirm,
}: VaultDeleteDialogProps) {
  const { palette, isDark, preferences } = usePreferences();
  const size = (v: number) => scaleFontSize(v, preferences.largeText);
  const softBg = isDark ? '#251C36' : '#F2ECFA';
  const dangerBg = isDark ? '#3B1422' : '#FEECEF';

  return (
    <AppDialog
      visible={Boolean(item)}
      onClose={onCancel}
      variant="dialog"
      hideClose
      footer={
        <>
          <Pressable
            accessibilityRole="button"
            onPress={onCancel}
            style={({ pressed }) => [styles.btn, { backgroundColor: softBg }, pressed && styles.pressed]}
          >
            <Text style={[styles.cancelText, { color: palette.text, fontSize: size(14) }]}>Cancel</Text>
          </Pressable>
          <Pressable
            accessibilityRole="button"
            onPress={() => { if (item) onConfirm(item.id); }}
            style={({ pressed }) => [styles.btn, { backgroundColor: dangerColor }, pressed && styles.pressed]}
          >
            <Text style={[styles.deleteText, { fontSize: size(14) }]}>Delete</Text>
          </Pressable>
        </>
      }
    >
      {item ? (
        <View style={styles.body}>
          <View style={[styles.iconCircle, { backgroundColor: dangerBg }]}>
            <Trash2 size={22} color={dangerColor} strokeWidth={2.2} />
          </View>
          <Text style={[styles.title, { color: palette.text, fontSize: size(17) }]} numberOfLines={2}>
            Delete {item.title}?
          </Text>
          <Text style={[styles.copy, { color: palette.muted, fontSize: size(13) }]}>
            This permanently removes the credential from your local vault.
          </Text>
        </View>
      ) : null}
    </AppDialog>
  );
}

const styles = StyleSheet.create({
  body: { alignItems: 'center', paddingHorizontal: 22, paddingTop: 22, paddingBottom: 18, gap: 8 },
  iconCircle: { width: 48, height: 48, borderRadius: 16, alignItems: 'center', justifyContent: 'center', marginBottom: 4 },
  title: { fontWeight: '800', textAlign: 'center', letterSpacing: -0.2 },
  copy: { textAlign: 'center', lineHeight: 19, fontWeight: '500' },
  btn: { flex: 1, minHeight: 46, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  cancelText: { fontWeight: '700' },
  deleteText: { color: '#FFFFFF', fontWeight: '800' },
  pressed: { opacity: 0.74 },
});
