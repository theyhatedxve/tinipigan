import { ActivityIndicator, Pressable, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppIcon } from '../components/AppIcon';
import { FolderCollection } from '../components/FolderCollection';
import { FolderModals } from '../components/FolderModals';
import { usePreferences } from '../context/PreferencesContext';
import { useFolders } from '../logic/folders/useFolders';
import { getFoldersStyles } from '../styles/folders.styles';

export function FoldersScreen() {
  const { palette, isDark, preferences } = usePreferences();
  const insets = useSafeAreaInsets();
  const styles = getFoldersStyles(palette, isDark, preferences.largeText);
  const vm = useFolders();

  const countLabel =
    vm.folders.length === 1 ? '1 folder' : `${vm.folders.length} folders`;

  return (
    <View
      style={[
        styles.safeArea,
        { paddingTop: Math.max(insets.top, 12) + 12 },
      ]}
    >
      <View style={styles.screenContainer}>
        {/* Flat Deep Purple Masthead */}
        <View style={styles.heroCard}>
          <View style={styles.topBar}>
            <View style={styles.titleCluster}>
              <Text accessibilityRole="header" style={styles.headerTitle}>
                Folders
              </Text>
              <Text style={styles.headerSubtitle}>
                {countLabel} · Credentials &amp; notes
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
              <AppIcon name="plus" size={20} color={palette.primaryText} />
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
              <Text style={styles.primaryActionLabel}>New folder</Text>
            </Pressable>
          </View>
        ) : (
          <FolderCollection
            vm={vm}
            styles={styles}
            mutedColor={palette.muted}
          />
        )}
      </View>

      <FolderModals
        vm={vm}
        styles={styles}
        primaryColor={palette.primary}
        mutedColor={palette.muted}
        dangerColor={palette.danger}
      />
    </View>
  );
}
