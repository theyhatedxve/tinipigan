import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { usePreferences } from '../context/PreferencesContext';
import type { useFavorites } from '../logic/favorites/useFavorites';
import { FOLDER_COLOR_PALETTE } from '../logic/folders/folderLogic';
import { scaleFontSize } from '../styles/theme';
import { AppDialog } from './AppDialog';
import { AppIcon } from './AppIcon';

type FavoritesVM = ReturnType<typeof useFavorites>;

export function FavoritesModals({ vm }: { vm: FavoritesVM }) {
  const { palette, isDark, preferences } = usePreferences();
  const softBg = isDark ? '#1A1328' : '#F4F0FA';
  const size = (v: number) => scaleFontSize(v, preferences.largeText);

  return (
    <>
      <AppDialog visible={vm.menuFolder !== null} onClose={() => vm.setMenuFolder(null)} variant="sheet" title={vm.menuFolder?.name}>
        {vm.menuFolder ? (
          <View style={[styles.menuCard, { backgroundColor: softBg }]}>
            <Pressable onPress={() => vm.openFolder(vm.menuFolder!)} style={({ pressed }) => [styles.menuRow, pressed && styles.pressed]}>
              <AppIcon name="folders" size={18} color={palette.primary} />
              <Text style={[styles.menuText, { color: palette.text, fontSize: size(14) }]}>Open folder</Text>
            </Pressable>
            <View style={[styles.divider, { borderTopColor: palette.border }]} />
            <Pressable onPress={() => vm.openRenameFolder(vm.menuFolder!)} style={({ pressed }) => [styles.menuRow, pressed && styles.pressed]}>
              <AppIcon name="pencil" size={17} color={palette.primary} />
              <Text style={[styles.menuText, { color: palette.text, fontSize: size(14) }]}>Rename folder</Text>
            </Pressable>
            <View style={[styles.divider, { borderTopColor: palette.border }]} />
            <Pressable onPress={() => vm.openColorFolder(vm.menuFolder!)} style={({ pressed }) => [styles.menuRow, pressed && styles.pressed]}>
              <View style={[styles.colorDot, { backgroundColor: vm.menuFolder.colorHex }]} />
              <Text style={[styles.menuText, { color: palette.text, fontSize: size(14) }]}>Folder color</Text>
            </Pressable>
            <View style={[styles.divider, { borderTopColor: palette.border }]} />
            <Pressable onPress={() => void vm.removeFavorite('folder', vm.menuFolder!.id)} style={({ pressed }) => [styles.menuRow, pressed && styles.pressed]}>
              <AppIcon name="favorites" size={17} color={palette.danger} />
              <Text style={[styles.menuText, { color: palette.danger, fontSize: size(14) }]}>Remove from favorites</Text>
            </Pressable>
          </View>
        ) : null}
      </AppDialog>

      <AppDialog visible={vm.menuPassword !== null} onClose={() => vm.setMenuPassword(null)} variant="sheet" title={vm.menuPassword?.title}>
        {vm.menuPassword ? (
          <View style={[styles.menuCard, { backgroundColor: softBg }]}>
            <Pressable onPress={vm.openPassword} style={({ pressed }) => [styles.menuRow, pressed && styles.pressed]}>
              <AppIcon name="key-round" size={18} color={palette.primary} />
              <Text style={[styles.menuText, { color: palette.text, fontSize: size(14) }]}>Open in Vault</Text>
            </Pressable>
            <View style={[styles.divider, { borderTopColor: palette.border }]} />
            <Pressable onPress={() => void vm.removeFavorite('vault_item', vm.menuPassword!.id)} style={({ pressed }) => [styles.menuRow, pressed && styles.pressed]}>
              <AppIcon name="favorites" size={17} color={palette.danger} />
              <Text style={[styles.menuText, { color: palette.danger, fontSize: size(14) }]}>Remove from favorites</Text>
            </Pressable>
          </View>
        ) : null}
      </AppDialog>

      <AppDialog visible={vm.menuNote !== null} onClose={() => vm.setMenuNote(null)} variant="sheet" title={vm.menuNote?.title || 'Untitled note'}>
        {vm.menuNote ? (
          <View style={[styles.menuCard, { backgroundColor: softBg }]}>
            <Pressable onPress={() => vm.openNote(vm.menuNote!.id)} style={({ pressed }) => [styles.menuRow, pressed && styles.pressed]}>
              <AppIcon name="notes" size={18} color={palette.primary} />
              <Text style={[styles.menuText, { color: palette.text, fontSize: size(14) }]}>Open note</Text>
            </Pressable>
            <View style={[styles.divider, { borderTopColor: palette.border }]} />
            <Pressable onPress={() => void vm.removeFavorite('note', vm.menuNote!.id)} style={({ pressed }) => [styles.menuRow, pressed && styles.pressed]}>
              <AppIcon name="favorites" size={17} color={palette.danger} />
              <Text style={[styles.menuText, { color: palette.danger, fontSize: size(14) }]}>Remove from favorites</Text>
            </Pressable>
          </View>
        ) : null}
      </AppDialog>

      <AppDialog
        visible={vm.renameTarget !== null}
        onClose={() => vm.setRenameTarget(null)}
        variant="dialog"
        title="Rename folder"
        footer={
          <>
            <Pressable onPress={() => vm.setRenameTarget(null)} style={({ pressed }) => [styles.secondaryBtn, { backgroundColor: softBg }, pressed && styles.pressed]}>
              <Text style={[styles.secondaryText, { color: palette.text, fontSize: size(14) }]}>Cancel</Text>
            </Pressable>
            <Pressable onPress={() => void vm.saveRenameFolder()} style={({ pressed }) => [styles.primaryBtn, { backgroundColor: palette.primary }, pressed && styles.pressed]}>
              <Text style={[styles.primaryText, { fontSize: size(14) }]}>Save</Text>
            </Pressable>
          </>
        }
      >
        <View style={styles.body}>
          <TextInput
            value={vm.renameDraft}
            onChangeText={vm.setRenameDraft}
            placeholder="Folder name"
            placeholderTextColor={palette.muted}
            style={[styles.input, { backgroundColor: softBg, color: palette.text, fontSize: size(15) }]}
            autoFocus
            maxLength={120}
          />
        </View>
      </AppDialog>

      <AppDialog visible={vm.colorTarget !== null} onClose={() => vm.setColorTarget(null)} variant="sheet" title="Folder color" subtitle={vm.colorTarget?.name}>
        <View style={styles.colorGrid}>
          {FOLDER_COLOR_PALETTE.map((hex) => {
            const selected = vm.colorTarget?.colorHex === hex;
            return (
              <Pressable key={hex} onPress={() => void vm.saveFolderColor(hex)}
                style={[styles.colorCircle, { backgroundColor: hex }, selected && styles.colorSelected]}>
                {selected ? <AppIcon name="check" size={16} color="#FFFFFF" /> : null}
              </Pressable>
            );
          })}
        </View>
      </AppDialog>
    </>
  );
}

const styles = StyleSheet.create({
  menuCard: { marginHorizontal: 18, marginBottom: 12, borderRadius: 16, overflow: 'hidden' },
  menuRow: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 14, minHeight: 50 },
  menuText: { fontWeight: '600' },
  divider: { borderTopWidth: StyleSheet.hairlineWidth, marginLeft: 44 },
  colorDot: { width: 18, height: 18, borderRadius: 9 },
  body: { paddingHorizontal: 18, paddingBottom: 14 },
  input: { borderRadius: 12, paddingHorizontal: 14, minHeight: 48, fontWeight: '600' },
  secondaryBtn: { flex: 1, minHeight: 46, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  secondaryText: { fontWeight: '700' },
  primaryBtn: { flex: 1.3, minHeight: 46, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  primaryText: { color: '#FFFFFF', fontWeight: '800' },
  colorGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12, paddingHorizontal: 18, paddingBottom: 16, paddingTop: 4 },
  colorCircle: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
  colorSelected: { borderWidth: 3, borderColor: '#FFFFFF' },
  pressed: { opacity: 0.74 },
});
