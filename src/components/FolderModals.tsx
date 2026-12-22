import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  Text,
  TextInput,
  View,
} from 'react-native';

import type { useFolders } from '../logic/folders/useFolders';
import type { getFoldersStyles } from '../styles/folders.styles';
import { AppIcon } from './AppIcon';
import { FolderColorModal } from './FolderColorModal';

const QUICK_COLORS = [
  '#F26B3A',
  '#3B82F6',
  '#22C55E',
  '#7525D8',
  '#F472B6',
  '#F59E0B',
] as const;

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
      {/* New Folder Modal */}
      <Modal
        visible={vm.createModalOpen}
        transparent
        animationType="fade"
        onRequestClose={() => vm.setCreateModalOpen(false)}
      >
        <KeyboardAvoidingView
          style={styles.modalBackdrop}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
          <View style={styles.modalCard}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>New folder</Text>
              <Pressable onPress={() => vm.setCreateModalOpen(false)}>
                <AppIcon name="x" size={18} color={mutedColor} />
              </Pressable>
            </View>

            <View>
              <Text style={styles.modalFieldLabel}>Folder name</Text>
              <TextInput
                value={vm.newFolderName}
                onChangeText={vm.setNewFolderName}
                placeholder="New folder name"
                placeholderTextColor={mutedColor}
                style={styles.modalInput}
                autoFocus
                maxLength={120}
              />
            </View>

            <View>
              <Text style={styles.modalFieldLabel}>Folder color</Text>
              <View style={styles.colorGrid}>
                {QUICK_COLORS.map((hex) => {
                  const selected = vm.newFolderColor === hex;
                  return (
                    <Pressable
                      key={hex}
                      onPress={() => vm.setNewFolderColor(hex)}
                      style={[
                        styles.colorCircle,
                        { backgroundColor: hex },
                        selected && styles.colorCircleSelected,
                      ]}
                    >
                      {selected ? (
                        <AppIcon name="check" size={16} color="#FFFFFF" />
                      ) : null}
                    </Pressable>
                  );
                })}
              </View>
            </View>

            {vm.modalError ? (
              <Text style={styles.errorBannerText}>{vm.modalError}</Text>
            ) : null}

            <View style={styles.modalFooter}>
              <Pressable
                onPress={() => vm.setCreateModalOpen(false)}
                style={({ pressed }) => [
                  styles.modalBtnCancel,
                  pressed && styles.cardPressed,
                ]}
              >
                <Text style={styles.modalBtnCancelText}>Cancel</Text>
              </Pressable>
              <Pressable
                disabled={vm.isSaving}
                onPress={() => void vm.handleCreateFolder()}
                style={({ pressed }) => [
                  styles.modalBtnPrimary,
                  pressed && styles.primaryActionPressed,
                ]}
              >
                <Text style={styles.modalBtnPrimaryText}>
                  {vm.isSaving ? 'Creating...' : 'Create'}
                </Text>
              </Pressable>
            </View>
          </View>
        </KeyboardAvoidingView>
      </Modal>

      {/* Folder Actions Menu Modal */}
      <Modal
        visible={vm.menuFolder !== null}
        transparent
        animationType="fade"
        onRequestClose={() => vm.setMenuFolder(null)}
      >
        <Pressable
          style={styles.modalBackdrop}
          onPress={() => vm.setMenuFolder(null)}
        >
          <Pressable style={styles.modalCard} onPress={() => undefined}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle} numberOfLines={1}>
                {vm.menuFolder?.name}
              </Text>
              <Pressable onPress={() => vm.setMenuFolder(null)}>
                <AppIcon name="x" size={18} color={mutedColor} />
              </Pressable>
            </View>

            {vm.menuFolder ? (
              <View style={styles.menuList}>
                <Pressable
                  onPress={() => void vm.handleToggleFavorite(vm.menuFolder!)}
                  style={({ pressed }) => [
                    styles.menuRow,
                    pressed && styles.cardPressed,
                  ]}
                >
                  <AppIcon
                    name="favorites"
                    size={18}
                    color={vm.menuFolder.isFavorite ? '#F59E0B' : primaryColor}
                  />
                  <Text style={styles.menuRowText}>
                    {vm.menuFolder.isFavorite
                      ? 'Remove from favorites'
                      : 'Add to favorites'}
                  </Text>
                </Pressable>

                <Pressable
                  onPress={() => vm.openRenameModal(vm.menuFolder!)}
                  style={({ pressed }) => [
                    styles.menuRow,
                    styles.menuRowDivider,
                    pressed && styles.cardPressed,
                  ]}
                >
                  <AppIcon name="pencil" size={18} color={primaryColor} />
                  <Text style={styles.menuRowText}>Rename folder</Text>
                </Pressable>

                <Pressable
                  onPress={() => vm.openColorModal(vm.menuFolder!)}
                  style={({ pressed }) => [
                    styles.menuRow,
                    styles.menuRowDivider,
                    pressed && styles.cardPressed,
                  ]}
                >
                  <View
                    style={{
                      width: 18,
                      height: 18,
                      borderRadius: 9,
                      backgroundColor: vm.menuFolder.colorHex,
                    }}
                  />
                  <Text style={styles.menuRowText}>Folder color</Text>
                </Pressable>

                <Pressable
                  onPress={() => vm.handleRequestDelete(vm.menuFolder!)}
                  style={({ pressed }) => [
                    styles.menuRow,
                    styles.menuRowDivider,
                    pressed && styles.cardPressed,
                  ]}
                >
                  <AppIcon name="trash" size={18} color={dangerColor} />
                  <Text style={styles.menuRowDanger}>Delete folder</Text>
                </Pressable>
              </View>
            ) : null}
          </Pressable>
        </Pressable>
      </Modal>

      {/* Rename Folder Modal */}
      <Modal
        visible={vm.renameTarget !== null}
        transparent
        animationType="fade"
        onRequestClose={() => vm.setRenameTarget(null)}
      >
        <KeyboardAvoidingView
          style={styles.modalBackdrop}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
          <View style={styles.modalCard}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Rename folder</Text>
              <Pressable onPress={() => vm.setRenameTarget(null)}>
                <AppIcon name="x" size={18} color={mutedColor} />
              </Pressable>
            </View>

            <View>
              <Text style={styles.modalFieldLabel}>Folder name</Text>
              <TextInput
                value={vm.renameDraft}
                onChangeText={vm.setRenameDraft}
                placeholder="Folder name"
                placeholderTextColor={mutedColor}
                style={styles.modalInput}
                autoFocus
                maxLength={120}
              />
            </View>

            {vm.modalError ? (
              <Text style={styles.errorBannerText}>{vm.modalError}</Text>
            ) : null}

            <View style={styles.modalFooter}>
              <Pressable
                onPress={() => vm.setRenameTarget(null)}
                style={styles.modalBtnCancel}
              >
                <Text style={styles.modalBtnCancelText}>Cancel</Text>
              </Pressable>
              <Pressable
                disabled={vm.isSaving}
                onPress={() => void vm.handleRenameSubmit()}
                style={styles.modalBtnPrimary}
              >
                <Text style={styles.modalBtnPrimaryText}>
                  {vm.isSaving ? 'Saving...' : 'Save'}
                </Text>
              </Pressable>
            </View>
          </View>
        </KeyboardAvoidingView>
      </Modal>

      <FolderColorModal vm={vm} styles={styles} mutedColor={mutedColor} />
    </>
  );
}
