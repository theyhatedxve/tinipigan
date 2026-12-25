import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { Folder } from 'lucide-react-native';

import { usePreferences } from '../context/PreferencesContext';
import type { useFolders } from '../logic/folders/useFolders';
import { scaleFontSize } from '../styles/theme';
import { AppDialog } from './AppDialog';
import { AppIcon } from './AppIcon';

const QUICK_COLORS = ['#7525D8', '#3B82F6', '#22C55E', '#F59E0B', '#F26B3A', '#F472B6'] as const;

type FoldersVM = ReturnType<typeof useFolders>;

export function NewFolderSheet({ vm }: { vm: FoldersVM }) {
  const { palette, isDark, preferences } = usePreferences();
  const softBg = isDark ? '#1A1328' : '#F4F0FA';
  const size = (v: number) => scaleFontSize(v, preferences.largeText);
  const accent = vm.newFolderColor || palette.primary;
  const scopeLabel = vm.activeScope === 'passwords' ? 'Passwords' : 'Notes';
  const canCreate = !vm.isSaving && vm.newFolderName.trim().length > 0;

  return (
    <AppDialog
      visible={vm.createModalOpen}
      onClose={() => vm.setCreateModalOpen(false)}
      variant="sheet"
      title="New folder"
      subtitle={`Saved in ${scopeLabel}`}
      badge={
        <View style={[styles.previewBadge, { backgroundColor: `${accent}20` }]}>
          <Folder size={20} color={accent} strokeWidth={2.1} />
        </View>
      }
      footer={
        <>
          <Pressable accessibilityRole="button" onPress={() => vm.setCreateModalOpen(false)}
            style={({ pressed }) => [styles.secondaryBtn, { backgroundColor: softBg }, pressed && styles.pressed]}>
            <Text style={[styles.secondaryText, { color: palette.text, fontSize: size(14) }]}>Cancel</Text>
          </Pressable>
          <Pressable accessibilityRole="button" disabled={!canCreate} onPress={() => void vm.handleCreateFolder()}
            style={({ pressed }) => [styles.primaryBtn, { backgroundColor: canCreate ? accent : softBg }, pressed && styles.pressed]}>
            <Text style={[styles.primaryText, { color: canCreate ? '#FFFFFF' : palette.muted, fontSize: size(14) }]}>
              {vm.isSaving ? 'Creating…' : 'Create folder'}
            </Text>
          </Pressable>
        </>
      }
    >
      <View style={styles.body}>
        <View style={styles.field}>
          <Text style={[styles.label, { color: palette.muted, fontSize: size(12) }]}>Folder name</Text>
          <TextInput
            value={vm.newFolderName}
            onChangeText={vm.setNewFolderName}
            placeholder={vm.activeScope === 'passwords' ? 'e.g. Banking, Social' : 'e.g. Work, Journal'}
            placeholderTextColor={palette.muted}
            style={[styles.input, { backgroundColor: softBg, color: palette.text, fontSize: size(15) }]}
            autoFocus
            maxLength={120}
          />
        </View>

        <View style={styles.field}>
          <Text style={[styles.label, { color: palette.muted, fontSize: size(12) }]}>Color</Text>
          <View style={[styles.swatchBar, { backgroundColor: softBg }]}>
            {QUICK_COLORS.map((hex) => {
              const selected = accent.toLowerCase() === hex.toLowerCase();
              return (
                <Pressable key={hex} accessibilityRole="button" accessibilityLabel={`Select folder color ${hex}`}
                  accessibilityState={{ selected }} onPress={() => vm.setNewFolderColor(hex)}
                  style={[styles.swatch, { backgroundColor: hex }, selected && styles.swatchSelected]}>
                  {selected ? <AppIcon name="check" size={16} color="#FFFFFF" strokeWidth={2.6} /> : null}
                </Pressable>
              );
            })}
          </View>
        </View>

        {vm.modalError ? (
          <View style={[styles.errorBox, { backgroundColor: isDark ? '#351420' : '#FEECEC' }]}>
            <Text style={{ color: isDark ? '#FB7185' : '#BE123C', fontWeight: '600', fontSize: size(12) }}>
              {vm.modalError}
            </Text>
          </View>
        ) : null}
      </View>
    </AppDialog>
  );
}

const styles = StyleSheet.create({
  previewBadge: { width: 42, height: 42, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  body: { paddingHorizontal: 18, paddingBottom: 16, gap: 14 },
  field: { gap: 6 },
  label: { fontWeight: '700' },
  input: { borderRadius: 14, paddingHorizontal: 14, minHeight: 48, fontWeight: '600' },
  swatchBar: { flexDirection: 'row', justifyContent: 'space-between', borderRadius: 16, padding: 12 },
  swatch: { width: 38, height: 38, borderRadius: 19, alignItems: 'center', justifyContent: 'center' },
  swatchSelected: { borderWidth: 2.5, borderColor: '#FFFFFF' },
  errorBox: { borderRadius: 12, paddingHorizontal: 12, paddingVertical: 10 },
  secondaryBtn: { flex: 1, minHeight: 48, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  secondaryText: { fontWeight: '700' },
  primaryBtn: { flex: 1.4, minHeight: 48, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  primaryText: { fontWeight: '800' },
  pressed: { opacity: 0.74 },
});
