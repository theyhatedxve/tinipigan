import { useMemo } from 'react';
import { router } from 'expo-router';
import {
  ActivityIndicator,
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
import { useVault } from '../logic/vault/useVault';
import { getVaultStyles } from '../styles/vault.styles';
import { VaultCredentials } from '../components/VaultCredentials';
import { VaultEditor } from '../components/VaultEditor';
import { VaultMoveFolder } from '../components/VaultMoveFolder';
import { VaultPreview } from '../components/VaultPreview';

export type VaultProps = {
  vault: ReturnType<typeof useVault>;
  styles: ReturnType<typeof getVaultStyles>;
  palette: ReturnType<typeof usePreferences>['palette'];
};

export function VaultScreen() {
  const { status } = useAuth();
  return status === 'unlocked' ? <UnlockedVaultScreen /> : null;
}

function UnlockedVaultScreen() {
  const vault = useVault();
  const { palette, isDark, preferences } = usePreferences();
  const styles = useMemo(
    () => getVaultStyles(palette, preferences.largeText, isDark),
    [palette, preferences.largeText, isDark]
  );

  const props = { vault, styles, palette };

  function goBack() {
    if (router.canGoBack()) router.back();
    else router.replace('/(tabs)');
  }

  const countText =
    vault.items.length === 1
      ? 'You have 1 credential.'
      : `You have ${vault.items.length} credentials.`;

  return (
    <SafeAreaView style={styles.safeArea}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Back to Dashboard"
            onPress={goBack}
            style={styles.backIconButton}
          >
            <AppIcon name="arrow-left" color={palette.primary} size={20} />
          </Pressable>
          <Text accessibilityRole="header" style={styles.title}>
            Vault
          </Text>
        </View>

        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Add new credential"
          onPress={vault.openNewModal}
          style={({ pressed }) => [
            styles.addIconButton,
            pressed && styles.pressed,
          ]}
        >
          <AppIcon name="plus" color="#FFFFFF" size={20} />
        </Pressable>
      </View>

      <Text style={styles.subHeaderText}>
        {countText} Saved logins stay encrypted in this local vault.
      </Text>

      {/* Toolbar: Grid/List Toggle + Search */}
      <View style={styles.toolbarRow}>
        <View style={styles.viewToggleWrap}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Box grid view"
            accessibilityState={{ selected: vault.viewMode === 'grid' }}
            onPress={() => vault.setViewMode('grid')}
            style={[
              styles.viewToggleBtn,
              vault.viewMode === 'grid' && styles.viewToggleBtnActive,
            ]}
          >
            <AppIcon
              name="layout-grid"
              color={
                vault.viewMode === 'grid' ? palette.primary : palette.muted
              }
              size={17}
            />
          </Pressable>

          <Pressable
            accessibilityRole="button"
            accessibilityLabel="List view"
            accessibilityState={{ selected: vault.viewMode === 'list' }}
            onPress={() => vault.setViewMode('list')}
            style={[
              styles.viewToggleBtn,
              vault.viewMode === 'list' && styles.viewToggleBtnActive,
            ]}
          >
            <AppIcon
              name="list"
              color={
                vault.viewMode === 'list' ? palette.primary : palette.muted
              }
              size={17}
            />
          </Pressable>
        </View>

        <View style={styles.searchBox}>
          <AppIcon name="search" color={palette.muted} size={16} />
          <TextInput
            accessibilityLabel="Search vault"
            value={vault.searchQuery}
            onChangeText={vault.setSearchQuery}
            placeholder="Search vault"
            placeholderTextColor={palette.muted}
            autoCapitalize="none"
            autoCorrect={false}
            style={styles.searchInput}
          />
          {vault.searchQuery ? (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Clear search"
              hitSlop={10}
              onPress={() => vault.setSearchQuery('')}
            >
              <AppIcon name="x" color={palette.muted} size={16} />
            </Pressable>
          ) : null}
        </View>
      </View>

      {/* Tag filter chips */}
      {vault.allTags.length > 0 ? (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.tagsScroll}
          style={{ flexGrow: 0 }}
        >
          <Pressable
            accessibilityRole="button"
            onPress={() => vault.setSelectedTag(null)}
            style={[
              styles.tagChip,
              vault.selectedTag === null && styles.tagChipActive,
            ]}
          >
            <Text
              style={[
                styles.tagChipText,
                vault.selectedTag === null && styles.tagChipTextActive,
              ]}
            >
              All tags
            </Text>
          </Pressable>
          {vault.allTags.map((tag) => {
            const active = vault.selectedTag === tag;
            return (
              <Pressable
                key={tag}
                accessibilityRole="button"
                onPress={() => vault.setSelectedTag(active ? null : tag)}
                style={[styles.tagChip, active && styles.tagChipActive]}
              >
                <Text
                  style={[
                    styles.tagChipText,
                    active && styles.tagChipTextActive,
                  ]}
                >
                  #{tag}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>
      ) : null}

      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {vault.busy ? (
          <ActivityIndicator
            accessibilityLabel="Updating vault"
            color={palette.primary}
          />
        ) : null}

        {vault.error ? (
          <Text accessibilityRole="alert" style={styles.error}>
            {vault.error}
          </Text>
        ) : null}

        {vault.message ? (
          <View style={styles.infoBanner} accessibilityLiveRegion="polite">
            <Text style={styles.infoBannerText}>{vault.message}</Text>
          </View>
        ) : null}

        <VaultCredentials {...props} />
      </ScrollView>

      {vault.editorOpen ? <VaultEditor {...props} /> : null}
      <VaultPreview {...props} />
      <VaultMoveFolder {...props} />
    </SafeAreaView>
  );
}
