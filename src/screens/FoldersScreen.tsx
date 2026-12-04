import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AppIcon } from '../components/AppIcon';
import { usePreferences } from '../context/PreferencesContext';
import { FOLDER_COLOR_PALETTE } from '../logic/folders/folderLogic';
import { useFolders } from '../logic/folders/useFolders';
import { getFoldersStyles } from '../styles/folders.styles';

const QUICK_COLORS = [
  '#F26B3A',
  '#3B82F6',
  '#22C55E',
  '#7525D8',
  '#F472B6',
  '#F59E0B',
] as const;

export function FoldersScreen() {
  const { palette, isDark, preferences } = usePreferences();
  const styles = getFoldersStyles(palette, isDark, preferences.largeText);
  const vm = useFolders();

  const countLabel =
    vm.folders.length === 1 ? '1 folder' : `${vm.folders.length} folders`;

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'left', 'right']}>
      <View style={styles.screenContainer}>
        {/* Deep Purple Folders Hero */}
        <View style={styles.heroCard}>
          <View style={styles.heroWaveOuter} />

          <View style={styles.topBar}>
            <View style={styles.titleCluster}>
              <View style={styles.titleRow}>
                <Text accessibilityRole="header" style={styles.headerTitle}>
                  Folders
                </Text>
                <View style={styles.countPill}>
                  <Text style={styles.countText}>{countLabel}</Text>
                </View>
              </View>
              <Text style={styles.headerSubtitle}>
                Color-coded groups for credentials &amp; notes.
              </Text>
            </View>

            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Create new folder"
              onPress={vm.openNewFolderModal}
              style={({ pressed }) => [
                styles.plusSquareBtn,
                pressed && styles.primaryActionPressed,
              ]}
            >
              <AppIcon name="plus" size={22} color="#FFFFFF" />
            </Pressable>
          </View>

          <View style={styles.scopeSeg}>
            <Pressable
              accessibilityRole="tab"
              accessibilityState={{ selected: vm.activeScope === 'passwords' }}
              onPress={() => vm.setActiveScope('passwords')}
              style={[
                styles.scopeTab,
                vm.activeScope === 'passwords' && styles.scopeTabActive,
              ]}
            >
              <Text
                style={[
                  styles.scopeTabText,
                  vm.activeScope === 'passwords' && styles.scopeTabTextActive,
                ]}
              >
                Passwords
              </Text>
            </Pressable>

            <Pressable
              accessibilityRole="tab"
              accessibilityState={{ selected: vm.activeScope === 'notes' }}
              onPress={() => vm.setActiveScope('notes')}
              style={[
                styles.scopeTab,
                vm.activeScope === 'notes' && styles.scopeTabActive,
              ]}
            >
              <Text
                style={[
                  styles.scopeTabText,
                  vm.activeScope === 'notes' && styles.scopeTabTextActive,
                ]}
              >
                Notes
              </Text>
            </Pressable>
          </View>
        </View>

        {/* Sort + Grid/List Toggle */}
        <View style={styles.controlsRow}>
          <Pressable
            accessibilityRole="button"
            onPress={vm.toggleSort}
            style={({ pressed }) => [
              styles.sortPill,
              pressed && styles.cardPressed,
            ]}
          >
            <Text style={styles.sortPillText}>
              Name {vm.sortAsc ? '↑' : '↓'}
            </Text>
          </Pressable>

          <View style={styles.viewToggle}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Grid view"
              onPress={() => vm.setViewMode('grid')}
              style={[
                styles.viewToggleBtn,
                vm.viewMode === 'grid' && styles.viewToggleBtnActive,
              ]}
            >
              <AppIcon
                name="layout-grid"
                size={16}
                color={vm.viewMode === 'grid' ? palette.primary : palette.muted}
              />
            </Pressable>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="List view"
              onPress={() => vm.setViewMode('list')}
              style={[
                styles.viewToggleBtn,
                vm.viewMode === 'list' && styles.viewToggleBtnActive,
              ]}
            >
              <AppIcon
                name="list"
                size={16}
                color={vm.viewMode === 'list' ? palette.primary : palette.muted}
              />
            </Pressable>
          </View>
        </View>

        {vm.errorMessage ? (
          <View style={styles.errorBanner} accessibilityRole="alert">
            <Text style={styles.errorBannerText}>{vm.errorMessage}</Text>
          </View>
        ) : null}

        {vm.isLoading ? (
          <View style={styles.centerState}>
            <ActivityIndicator color={palette.primary} size="large" />
          </View>
        ) : vm.folders.length === 0 ? (
          <View style={styles.emptyCard}>
            <View style={styles.emptyIconTile}>
              <AppIcon name="folders" color={palette.primary} size={24} />
            </View>
            <Text style={styles.emptyTitle}>
              No {vm.activeScope === 'passwords' ? 'password' : 'note'} folders
              yet
            </Text>
            <Text style={styles.emptyMessage}>
              {vm.activeScope === 'passwords'
                ? 'Create color-coded folders to organize your vault credentials.'
                : 'Create color-coded folders to organize your notes.'}
            </Text>
            <Pressable
              accessibilityRole="button"
              onPress={vm.openNewFolderModal}
              style={({ pressed }) => [
                styles.emptyCtaButton,
                pressed && styles.primaryActionPressed,
              ]}
            >
              <Text style={styles.primaryActionLabel}>+ New folder</Text>
            </Pressable>
          </View>
        ) : (
          <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={
              vm.viewMode === 'grid' ? styles.gridWrap : styles.listContent
            }
          >
            {vm.folders.map((folder) => {
              const itemText =
                folder.itemCount === 1
                  ? '1 item'
                  : `${folder.itemCount} items`;
              const tintBg = `${folder.colorHex}22`;

              if (vm.viewMode === 'grid') {
                return (
                  <Pressable
                    key={folder.id}
                    accessibilityRole="button"
                    onPress={() => vm.openFolder(folder)}
                    style={({ pressed }) => [
                      styles.gridCard,
                      {
                        borderTopWidth: 3,
                        borderTopColor: folder.colorHex,
                      },
                      pressed && styles.cardPressed,
                    ]}
                  >
                    <View style={styles.gridCardTop}>
                      <View
                        style={[
                          styles.colorIconBox,
                          { backgroundColor: tintBg },
                        ]}
                      >
                        <AppIcon
                          name="folders"
                          size={20}
                          color={folder.colorHex}
                        />
                      </View>
                      <Pressable
                        accessibilityRole="button"
                        accessibilityLabel={`Folder options for ${folder.name}`}
                        onPress={() => vm.setMenuFolder(folder)}
                        style={styles.moreBtn}
                      >
                        <AppIcon
                          name="more-vertical"
                          size={18}
                          color={palette.muted}
                        />
                      </Pressable>
                    </View>

                    <View>
                      <Text style={styles.folderNameText} numberOfLines={1}>
                        {folder.name}
                      </Text>
                      <View style={styles.folderMetaRow}>
                        <Text style={styles.folderMetaText}>{itemText}</Text>
                        {folder.isFavorite ? (
                          <AppIcon
                            name="favorites"
                            size={13}
                            color={folder.colorHex}
                          />
                        ) : null}
                      </View>
                    </View>
                  </Pressable>
                );
              }

              return (
                <Pressable
                  key={folder.id}
                  accessibilityRole="button"
                  onPress={() => vm.openFolder(folder)}
                  style={({ pressed }) => [
                    styles.listCard,
                    pressed && styles.cardPressed,
                  ]}
                >
                  <View
                    style={[styles.colorIconBox, { backgroundColor: tintBg }]}
                  >
                    <AppIcon
                      name="folders"
                      size={20}
                      color={folder.colorHex}
                    />
                  </View>

                  <View style={{ flex: 1 }}>
                    <Text style={styles.folderNameText} numberOfLines={1}>
                      {folder.name}
                    </Text>
                    <View style={styles.folderMetaRow}>
                      <Text style={styles.folderMetaText}>{itemText}</Text>
                      {folder.isFavorite ? (
                        <AppIcon
                          name="favorites"
                          size={13}
                          color={folder.colorHex}
                        />
                      ) : null}
                    </View>
                  </View>

                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={`Folder options for ${folder.name}`}
                    onPress={() => vm.setMenuFolder(folder)}
                    style={styles.moreBtn}
                  >
                    <AppIcon
                      name="more-vertical"
                      size={18}
                      color={palette.muted}
                    />
                  </Pressable>
                </Pressable>
              );
            })}
          </ScrollView>
        )}
      </View>

      {/* New Folder Pop-Up Modal */}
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
                <AppIcon name="x" size={18} color={palette.muted} />
              </Pressable>
            </View>

            <View>
              <Text style={styles.modalFieldLabel}>Folder name</Text>
              <TextInput
                value={vm.newFolderName}
                onChangeText={vm.setNewFolderName}
                placeholder="New folder name"
                placeholderTextColor={palette.muted}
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
                <AppIcon name="x" size={18} color={palette.muted} />
              </Pressable>
            </View>

            {vm.menuFolder ? (
              <View>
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
                    color={
                      vm.menuFolder.isFavorite ? '#F59E0B' : palette.primary
                    }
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
                    pressed && styles.cardPressed,
                  ]}
                >
                  <AppIcon name="pencil" size={18} color={palette.primary} />
                  <Text style={styles.menuRowText}>Rename folder</Text>
                </Pressable>

                <Pressable
                  onPress={() => vm.openColorModal(vm.menuFolder!)}
                  style={({ pressed }) => [
                    styles.menuRow,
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
                    pressed && styles.cardPressed,
                  ]}
                >
                  <AppIcon name="trash" size={18} color={palette.danger} />
                  <Text style={styles.menuRowDanger}>Delete folder</Text>
                </Pressable>
              </View>
            ) : null}
          </Pressable>
        </Pressable>
      </Modal>

      {/* Rename Folder Pop-Up Modal */}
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
                <AppIcon name="x" size={18} color={palette.muted} />
              </Pressable>
            </View>

            <View>
              <Text style={styles.modalFieldLabel}>Folder name</Text>
              <TextInput
                value={vm.renameDraft}
                onChangeText={vm.setRenameDraft}
                placeholder="Folder name"
                placeholderTextColor={palette.muted}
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

      {/* Folder Color Picker Pop-Up Modal */}
      <Modal
        visible={vm.colorTarget !== null}
        transparent
        animationType="fade"
        onRequestClose={() => vm.setColorTarget(null)}
      >
        <Pressable
          style={styles.modalBackdrop}
          onPress={() => vm.setColorTarget(null)}
        >
          <Pressable style={styles.modalCard} onPress={() => undefined}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Folder color</Text>
              <Pressable onPress={() => vm.setColorTarget(null)}>
                <AppIcon name="x" size={18} color={palette.muted} />
              </Pressable>
            </View>

            <View style={styles.colorGrid}>
              {FOLDER_COLOR_PALETTE.map((hex) => {
                const selected = vm.colorTarget?.colorHex === hex;
                return (
                  <Pressable
                    key={hex}
                    accessibilityRole="button"
                    accessibilityLabel={`Select color ${hex}`}
                    onPress={() => void vm.handleSelectColor(hex)}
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
          </Pressable>
        </Pressable>
      </Modal>
    </SafeAreaView>
  );
}
