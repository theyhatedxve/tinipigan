import { router } from 'expo-router';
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
import { useAuth } from '../context/AuthContext';
import { usePreferences } from '../context/PreferencesContext';
import {
  useFavorites,
  type FavoriteCategory,
} from '../logic/favorites/useFavorites';
import { FOLDER_COLOR_PALETTE } from '../logic/folders/folderLogic';
import { getFavoritesStyles } from '../styles/favorites.styles';

const CATEGORY_OPTIONS: {
  id: FavoriteCategory;
  label: string;
  sectionSub: string;
}[] = [
  {
    id: 'folders',
    label: 'Folders',
    sectionSub: 'Favorite folders from Passwords and Notes.',
  },
  {
    id: 'passwords',
    label: 'Passwords',
    sectionSub: 'Starred credentials from your encrypted Vault.',
  },
  {
    id: 'notes',
    label: 'Notes',
    sectionSub: 'Starred notes for quick access.',
  },
];

export function FavoritesScreen() {
  const { status } = useAuth();
  return status === 'unlocked' ? <UnlockedFavoritesScreen /> : null;
}

function UnlockedFavoritesScreen() {
  const vm = useFavorites();
  const { palette, isDark, preferences } = usePreferences();
  const styles = getFavoritesStyles(palette, isDark, preferences.largeText);

  const activeMeta =
    CATEGORY_OPTIONS.find((opt) => opt.id === vm.category) ??
    CATEGORY_OPTIONS[0];

  const counts: Record<FavoriteCategory, number> = {
    folders: vm.favoriteFolders.length,
    passwords: vm.favoritePasswords.length,
    notes: vm.favoriteNotes.length,
  };

  const activeCount = counts[vm.category];
  const activeCountLabel =
    vm.category === 'folders'
      ? activeCount === 1
        ? '1 folder'
        : `${activeCount} folders`
      : vm.category === 'passwords'
        ? activeCount === 1
          ? '1 password'
          : `${activeCount} passwords`
        : activeCount === 1
          ? '1 note'
          : `${activeCount} notes`;

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'left', 'right']}>
      <View style={styles.container}>
        {/* Deep Purple Favorites Hero */}
        <View style={styles.heroCard}>
          <View style={styles.heroBgClip} pointerEvents="none">
            <View style={styles.heroWaveOuter} />
          </View>

          <View style={styles.headerRow}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Go back"
              onPress={vm.goBack}
              style={({ pressed }) => [
                styles.backBtn,
                pressed && styles.pressed,
              ]}
            >
              <AppIcon name="arrow-left" size={19} color="#FFFFFF" />
            </Pressable>

            <Text accessibilityRole="header" style={styles.title}>
              Favorites
            </Text>

            <View style={styles.dropdownAnchor}>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Switch favorites category"
                onPress={() => vm.setDropdownOpen((prev) => !prev)}
                style={({ pressed }) => [
                  styles.dropdownPill,
                  vm.dropdownOpen && styles.dropdownPillOpen,
                  pressed && styles.pressed,
                ]}
              >
                <Text style={styles.dropdownPillText}>{activeMeta.label}</Text>
                <AppIcon name="chevron-down" size={15} color="#EAE2FA" />
              </Pressable>

              {vm.dropdownOpen ? (
                <View style={styles.dropdownMenu}>
                  {CATEGORY_OPTIONS.map((opt) => {
                    const selected = vm.category === opt.id;
                    return (
                      <Pressable
                        key={opt.id}
                        onPress={() => {
                          vm.setCategory(opt.id);
                          vm.setDropdownOpen(false);
                        }}
                        style={[
                          styles.dropdownOption,
                          selected && styles.dropdownOptionActive,
                        ]}
                      >
                        <Text
                          style={[
                            styles.dropdownOptionText,
                            selected && styles.dropdownOptionTextActive,
                          ]}
                        >
                          {opt.label}
                        </Text>
                        <Text style={styles.dropdownCount}>
                          {counts[opt.id]}
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>
              ) : null}
            </View>
          </View>

          <Text style={styles.subtitle}>
            Star folders, passwords, and notes you want close by.
          </Text>

          <View style={styles.heroStatsRow}>
            <View style={styles.heroStatTile}>
              <Text style={styles.heroStatLabel}>Folders</Text>
              <Text style={styles.heroStatValue}>{counts.folders}</Text>
            </View>
            <View style={styles.heroStatTile}>
              <Text style={styles.heroStatLabel}>Passwords</Text>
              <Text style={styles.heroStatValue}>{counts.passwords}</Text>
            </View>
            <View style={styles.heroStatTile}>
              <Text style={styles.heroStatLabel}>Notes</Text>
              <Text style={styles.heroStatValue}>{counts.notes}</Text>
            </View>
          </View>
        </View>

        {/* Section Bar + Grid / List Toggle */}
        <View style={styles.sectionHeader}>
          <View style={{ flex: 1 }}>
            <View style={styles.sectionTitleRow}>
              <Text style={styles.sectionTitle}>{activeMeta.label}</Text>
              <View style={styles.sectionCountPill}>
                <Text style={styles.sectionCount}>{activeCountLabel}</Text>
              </View>
            </View>
            <Text style={styles.sectionSub}>{activeMeta.sectionSub}</Text>
          </View>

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

        {vm.error ? (
          <View style={styles.errorBanner}>
            <Text style={styles.errorText}>{vm.error}</Text>
          </View>
        ) : null}

        {vm.busy ? (
          <ActivityIndicator
            color={palette.primary}
            size="large"
            style={{ marginTop: 32 }}
          />
        ) : activeCount === 0 ? (
          <View style={styles.emptyCard}>
            <View style={styles.emptyIcon}>
              <AppIcon name="favorites" size={24} color={palette.primary} />
            </View>
            <Text style={styles.emptyTitle}>
              No favorite {vm.category} yet
            </Text>
            <Text style={styles.emptyBody}>
              {vm.category === 'folders'
                ? 'Star your most-used password or note folders to keep them pinned here.'
                : vm.category === 'passwords'
                  ? 'Star important logins or keys in your Vault for instant access.'
                  : 'Star key notes so you can jump back to them anytime.'}
            </Text>
            <Pressable
              onPress={() => {
                if (vm.category === 'folders') router.push('/(tabs)/folders');
                else if (vm.category === 'passwords') router.push('/vault');
                else router.push('/(tabs)/notes');
              }}
              style={({ pressed }) => [
                styles.emptyCta,
                pressed && styles.pressed,
              ]}
            >
              <Text style={styles.emptyCtaText}>
                Open {activeMeta.label}
              </Text>
            </Pressable>
          </View>
        ) : (
          <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={
              vm.viewMode === 'grid' ? styles.gridWrap : styles.listWrap
            }
          >
            {/* Favorite Folders */}
            {vm.category === 'folders'
              ? vm.favoriteFolders.map((folder) => {
                  const scopeLabel =
                    folder.scope === 'passwords' ? 'Passwords' : 'Notes';
                  const itemsLabel =
                    folder.itemCount === 1
                      ? '1 item'
                      : `${folder.itemCount} items`;
                  const tintBg = `${folder.colorHex}22`;

                  if (vm.viewMode === 'grid') {
                    return (
                      <Pressable
                        key={folder.id}
                        onPress={() => vm.openFolder(folder)}
                        style={({ pressed }) => [
                          styles.gridCard,
                          {
                            borderTopWidth: 3,
                            borderTopColor: folder.colorHex,
                          },
                          pressed && styles.pressed,
                        ]}
                      >
                        <View style={styles.gridCardTop}>
                          <View
                            style={[styles.iconBox, { backgroundColor: tintBg }]}
                          >
                            <AppIcon
                              name="folders"
                              size={20}
                              color={folder.colorHex}
                            />
                          </View>
                          <Pressable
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
                          <Text style={styles.cardTitle} numberOfLines={1}>
                            {folder.name}
                          </Text>
                          <View style={styles.cardMetaRow}>
                            <Text style={styles.cardMeta} numberOfLines={1}>
                              {scopeLabel} · {itemsLabel}
                            </Text>
                            <AppIcon
                              name="favorites"
                              size={12}
                              color="#F59E0B"
                            />
                          </View>
                        </View>
                      </Pressable>
                    );
                  }

                  return (
                    <Pressable
                      key={folder.id}
                      onPress={() => vm.openFolder(folder)}
                      style={({ pressed }) => [
                        styles.listCard,
                        pressed && styles.pressed,
                      ]}
                    >
                      <View
                        style={[styles.iconBox, { backgroundColor: tintBg }]}
                      >
                        <AppIcon
                          name="folders"
                          size={20}
                          color={folder.colorHex}
                        />
                      </View>
                      <View style={{ flex: 1 }}>
                        <Text style={styles.cardTitle} numberOfLines={1}>
                          {folder.name}
                        </Text>
                        <View style={styles.cardMetaRow}>
                          <Text style={styles.cardMeta} numberOfLines={1}>
                            {scopeLabel} · {itemsLabel}
                          </Text>
                          <AppIcon
                            name="favorites"
                            size={12}
                            color="#F59E0B"
                          />
                        </View>
                      </View>
                      <Pressable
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
                })
              : null}

            {/* Favorite Passwords */}
            {vm.category === 'passwords'
              ? vm.favoritePasswords.map((cred) => {
                  const tintBg = isDark ? '#2B1B46' : '#F3E8FF';
                  const sub = cred.username || cred.url || 'Vault credential';

                  if (vm.viewMode === 'grid') {
                    return (
                      <Pressable
                        key={cred.id}
                        onPress={vm.openPassword}
                        style={({ pressed }) => [
                          styles.gridCard,
                          {
                            borderTopWidth: 3,
                            borderTopColor: palette.primary,
                          },
                          pressed && styles.pressed,
                        ]}
                      >
                        <View style={styles.gridCardTop}>
                          <View
                            style={[styles.iconBox, { backgroundColor: tintBg }]}
                          >
                            <AppIcon
                              name="key-round"
                              size={20}
                              color={palette.primary}
                            />
                          </View>
                          <Pressable
                            onPress={() => vm.setMenuPassword(cred)}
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
                          <Text style={styles.cardTitle} numberOfLines={1}>
                            {cred.title}
                          </Text>
                          <View style={styles.cardMetaRow}>
                            <Text style={styles.cardMeta} numberOfLines={1}>
                              {sub}
                            </Text>
                            <AppIcon
                              name="favorites"
                              size={12}
                              color="#F59E0B"
                            />
                          </View>
                        </View>
                      </Pressable>
                    );
                  }

                  return (
                    <Pressable
                      key={cred.id}
                      onPress={vm.openPassword}
                      style={({ pressed }) => [
                        styles.listCard,
                        pressed && styles.pressed,
                      ]}
                    >
                      <View
                        style={[styles.iconBox, { backgroundColor: tintBg }]}
                      >
                        <AppIcon
                          name="key-round"
                          size={20}
                          color={palette.primary}
                        />
                      </View>
                      <View style={{ flex: 1 }}>
                        <Text style={styles.cardTitle} numberOfLines={1}>
                          {cred.title}
                        </Text>
                        <View style={styles.cardMetaRow}>
                          <Text style={styles.cardMeta} numberOfLines={1}>
                            {sub}
                          </Text>
                          <AppIcon
                            name="favorites"
                            size={12}
                            color="#F59E0B"
                          />
                        </View>
                      </View>
                      <Pressable
                        onPress={() => vm.setMenuPassword(cred)}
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
                })
              : null}

            {/* Favorite Notes */}
            {vm.category === 'notes'
              ? vm.favoriteNotes.map((note) => {
                  const tintBg = isDark ? '#172554' : '#EFF6FF';
                  const sub =
                    note.folderName ||
                    note.body.replace(/\s+/g, ' ').trim().slice(0, 36) ||
                    'Note';

                  if (vm.viewMode === 'grid') {
                    return (
                      <Pressable
                        key={note.id}
                        onPress={() => vm.openNote(note.id)}
                        style={({ pressed }) => [
                          styles.gridCard,
                          {
                            borderTopWidth: 3,
                            borderTopColor: isDark ? '#60A5FA' : '#2563EB',
                          },
                          pressed && styles.pressed,
                        ]}
                      >
                        <View style={styles.gridCardTop}>
                          <View
                            style={[styles.iconBox, { backgroundColor: tintBg }]}
                          >
                            <AppIcon
                              name="notes"
                              size={20}
                              color={isDark ? '#60A5FA' : '#2563EB'}
                            />
                          </View>
                          <Pressable
                            onPress={() => vm.setMenuNote(note)}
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
                          <Text style={styles.cardTitle} numberOfLines={1}>
                            {note.title || 'Untitled note'}
                          </Text>
                          <View style={styles.cardMetaRow}>
                            <Text style={styles.cardMeta} numberOfLines={1}>
                              {sub}
                            </Text>
                            <AppIcon
                              name="favorites"
                              size={12}
                              color="#F59E0B"
                            />
                          </View>
                        </View>
                      </Pressable>
                    );
                  }

                  return (
                    <Pressable
                      key={note.id}
                      onPress={() => vm.openNote(note.id)}
                      style={({ pressed }) => [
                        styles.listCard,
                        pressed && styles.pressed,
                      ]}
                    >
                      <View
                        style={[styles.iconBox, { backgroundColor: tintBg }]}
                      >
                        <AppIcon
                          name="notes"
                          size={20}
                          color={isDark ? '#60A5FA' : '#2563EB'}
                        />
                      </View>
                      <View style={{ flex: 1 }}>
                        <Text style={styles.cardTitle} numberOfLines={1}>
                          {note.title || 'Untitled note'}
                        </Text>
                        <View style={styles.cardMetaRow}>
                          <Text style={styles.cardMeta} numberOfLines={1}>
                            {sub}
                          </Text>
                          <AppIcon
                            name="favorites"
                            size={12}
                            color="#F59E0B"
                          />
                        </View>
                      </View>
                      <Pressable
                        onPress={() => vm.setMenuNote(note)}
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
                })
              : null}
          </ScrollView>
        )}
      </View>

      {/* Folder Actions Menu */}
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
                  onPress={() => vm.openFolder(vm.menuFolder!)}
                  style={styles.menuRow}
                >
                  <AppIcon name="folders" size={18} color={palette.primary} />
                  <Text style={styles.menuRowText}>Open folder</Text>
                </Pressable>
                <Pressable
                  onPress={() => vm.openRenameFolder(vm.menuFolder!)}
                  style={styles.menuRow}
                >
                  <AppIcon name="pencil" size={18} color={palette.primary} />
                  <Text style={styles.menuRowText}>Rename folder</Text>
                </Pressable>
                <Pressable
                  onPress={() => vm.openColorFolder(vm.menuFolder!)}
                  style={styles.menuRow}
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
                  onPress={() =>
                    void vm.removeFavorite('folder', vm.menuFolder!.id)
                  }
                  style={styles.menuRow}
                >
                  <AppIcon name="favorites" size={18} color={palette.danger} />
                  <Text style={styles.menuRowDanger}>
                    Remove from favorites
                  </Text>
                </Pressable>
              </View>
            ) : null}
          </Pressable>
        </Pressable>
      </Modal>

      {/* Password Actions Menu */}
      <Modal
        visible={vm.menuPassword !== null}
        transparent
        animationType="fade"
        onRequestClose={() => vm.setMenuPassword(null)}
      >
        <Pressable
          style={styles.modalBackdrop}
          onPress={() => vm.setMenuPassword(null)}
        >
          <Pressable style={styles.modalCard} onPress={() => undefined}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle} numberOfLines={1}>
                {vm.menuPassword?.title}
              </Text>
              <Pressable onPress={() => vm.setMenuPassword(null)}>
                <AppIcon name="x" size={18} color={palette.muted} />
              </Pressable>
            </View>
            {vm.menuPassword ? (
              <View>
                <Pressable onPress={vm.openPassword} style={styles.menuRow}>
                  <AppIcon name="key-round" size={18} color={palette.primary} />
                  <Text style={styles.menuRowText}>Open in Vault</Text>
                </Pressable>
                <Pressable
                  onPress={() =>
                    void vm.removeFavorite('vault_item', vm.menuPassword!.id)
                  }
                  style={styles.menuRow}
                >
                  <AppIcon name="favorites" size={18} color={palette.danger} />
                  <Text style={styles.menuRowDanger}>
                    Remove from favorites
                  </Text>
                </Pressable>
              </View>
            ) : null}
          </Pressable>
        </Pressable>
      </Modal>

      {/* Note Actions Menu */}
      <Modal
        visible={vm.menuNote !== null}
        transparent
        animationType="fade"
        onRequestClose={() => vm.setMenuNote(null)}
      >
        <Pressable
          style={styles.modalBackdrop}
          onPress={() => vm.setMenuNote(null)}
        >
          <Pressable style={styles.modalCard} onPress={() => undefined}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle} numberOfLines={1}>
                {vm.menuNote?.title || 'Untitled note'}
              </Text>
              <Pressable onPress={() => vm.setMenuNote(null)}>
                <AppIcon name="x" size={18} color={palette.muted} />
              </Pressable>
            </View>
            {vm.menuNote ? (
              <View>
                <Pressable
                  onPress={() => vm.openNote(vm.menuNote!.id)}
                  style={styles.menuRow}
                >
                  <AppIcon name="notes" size={18} color={palette.primary} />
                  <Text style={styles.menuRowText}>Open note</Text>
                </Pressable>
                <Pressable
                  onPress={() => void vm.removeFavorite('note', vm.menuNote!.id)}
                  style={styles.menuRow}
                >
                  <AppIcon name="favorites" size={18} color={palette.danger} />
                  <Text style={styles.menuRowDanger}>
                    Remove from favorites
                  </Text>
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
                <AppIcon name="x" size={18} color={palette.muted} />
              </Pressable>
            </View>
            <View>
              <Text style={styles.fieldLabel}>Folder name</Text>
              <TextInput
                value={vm.renameDraft}
                onChangeText={vm.setRenameDraft}
                style={styles.input}
                autoFocus
                maxLength={120}
              />
            </View>
            <View style={styles.modalFooter}>
              <Pressable
                onPress={() => vm.setRenameTarget(null)}
                style={styles.btnCancel}
              >
                <Text style={styles.btnCancelText}>Cancel</Text>
              </Pressable>
              <Pressable
                onPress={() => void vm.saveRenameFolder()}
                style={styles.btnPrimary}
              >
                <Text style={styles.btnPrimaryText}>Save</Text>
              </Pressable>
            </View>
          </View>
        </KeyboardAvoidingView>
      </Modal>

      {/* Folder Color Modal */}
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
                    onPress={() => void vm.saveFolderColor(hex)}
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
