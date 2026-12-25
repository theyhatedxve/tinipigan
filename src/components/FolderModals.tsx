import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import type { useFolders } from '../logic/folders/useFolders';
import type { getFoldersStyles } from '../styles/folders.styles';
import { AppDialog } from './AppDialog';
import { AppIcon } from './AppIcon';
import { FolderColorModal } from './FolderColorModal';
import { NewFolderSheet } from './NewFolderSheet';

type FoldersVM = ReturnType<typeof useFolders>;
type FoldersStyles = ReturnType<typeof getFoldersStyles>;

export type FolderModalsProps = {
  vm: FoldersVM;
  styles: FoldersStyles;
  primaryColor: string;
  mutedColor: string;
  dangerColor: string;
};

export function FolderModals({
  vm,
  styles,
  primaryColor,
  mutedColor,
  dangerColor,
}: FolderModalsProps) {
  return (
    <>
      <NewFolderSheet vm={vm} />

      <AppDialog
        visible={vm.menuFolder !== null}
        onClose={() => vm.setMenuFolder(null)}
        variant="sheet"
        title={vm.menuFolder?.name}
      >
        {vm.menuFolder ? (
          <View style={[styles.menuList, local.body]}>
            <Pressable
              onPress={() => void vm.handleToggleFavorite(vm.menuFolder!)}
              style={({ pressed }) => [styles.menuRow, pressed && styles.cardPressed]}
            >
              <AppIcon name="favorites" size={18} color={vm.menuFolder.isFavorite ? '#F59E0B' : primaryColor} />
              <Text style={styles.menuRowText}>
                {vm.menuFolder.isFavorite ? 'Remove from favorites' : 'Add to favorites'}
              </Text>
            </Pressable>

            <Pressable
              onPress={() => vm.openRenameModal(vm.menuFolder!)}
              style={({ pressed }) => [styles.menuRow, styles.menuRowDivider, pressed && styles.cardPressed]}
            >
              <AppIcon name="pencil" size={18} color={primaryColor} />
              <Text style={styles.menuRowText}>Rename folder</Text>
            </Pressable>

            <Pressable
              onPress={() => vm.openColorModal(vm.menuFolder!)}
              style={({ pressed }) => [styles.menuRow, styles.menuRowDivider, pressed && styles.cardPressed]}
            >
              <View style={[local.dot, { backgroundColor: vm.menuFolder.colorHex }]} />
              <Text style={styles.menuRowText}>Folder color</Text>
            </Pressable>

            <Pressable
              onPress={() => vm.handleRequestDelete(vm.menuFolder!)}
              style={({ pressed }) => [styles.menuRow, styles.menuRowDivider, pressed && styles.cardPressed]}
            >
              <AppIcon name="trash" size={18} color={dangerColor} />
              <Text style={styles.menuRowDanger}>Delete folder</Text>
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
            <Pressable onPress={() => vm.setRenameTarget(null)} style={styles.modalBtnCancel}>
              <Text style={styles.modalBtnCancelText}>Cancel</Text>
            </Pressable>
            <Pressable disabled={vm.isSaving} onPress={() => void vm.handleRenameSubmit()} style={styles.modalBtnPrimary}>
              <Text style={styles.modalBtnPrimaryText}>{vm.isSaving ? 'Saving...' : 'Save'}</Text>
            </Pressable>
          </>
        }
      >
        <View style={local.renameBody}>
          <TextInput
            value={vm.renameDraft}
            onChangeText={vm.setRenameDraft}
            placeholder="Folder name"
            placeholderTextColor={mutedColor}
            style={styles.modalInput}
            autoFocus
            maxLength={120}
          />
          {vm.modalError ? <Text style={styles.errorBannerText}>{vm.modalError}</Text> : null}
        </View>
      </AppDialog>

      <FolderColorModal vm={vm} styles={styles} mutedColor={mutedColor} />
    </>
  );
}

const local = StyleSheet.create({
  body: { paddingHorizontal: 18, paddingBottom: 14 },
  renameBody: { paddingHorizontal: 18, paddingBottom: 14, gap: 10 },
  dot: { width: 18, height: 18, borderRadius: 9 },
});
