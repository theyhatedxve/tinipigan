import { useState } from 'react';
import { router } from 'expo-router';
import {
  ActivityIndicator,
  Alert,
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
import { useVault } from '../logic/vault/useVault';
import type { VaultItemSummary } from '../logic/vault/vaultRepository';
import { getVaultStyles } from '../styles/vault.styles';

function getInitial(title: string): string {
  const clean = title.trim();
  return clean ? clean[0].toUpperCase() : 'V';
}

export function VaultScreen() {
  const { status } = useAuth();
  return status === 'unlocked' ? <UnlockedVaultScreen /> : null;
}

function UnlockedVaultScreen() {
  const vault = useVault();
  const { palette, isDark, preferences } = usePreferences();
  const styles = getVaultStyles(palette, preferences.largeText, isDark);

  const [showEditorPassword, setShowEditorPassword] = useState(false);

  function goBack() {
    if (router.canGoBack()) router.back();
    else router.replace('/(tabs)');
  }

  function confirmDelete(item: VaultItemSummary) {
    Alert.alert(
      `Delete ${item.title}?`,
      'This removes the credential from your local vault.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => {
            void vault.removeItem(item.id);
          },
        },
      ]
    );
  }

  const countText =
    vault.items.length === 1
      ? 'You have 1 credential.'
      : `You have ${vault.items.length} credentials.`;

  const isPreviewRevealed =
    Boolean(vault.previewItem) &&
    vault.revealed?.id === vault.previewItem?.id;
  const isPreviewVerifying =
    Boolean(vault.previewItem) &&
    vault.pendingRevealId === vault.previewItem?.id;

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
          onPress={() => {
            setShowEditorPassword(false);
            vault.openNewModal();
          }}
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

        {vault.filteredItems.length === 0 ? (
          <View style={styles.emptyCard}>
            <AppIcon name="key-round" color={palette.primary} size={28} />
            <Text style={styles.emptyTitle}>
              {vault.items.length === 0
                ? 'No credentials yet'
                : 'No matching credentials'}
            </Text>
            <Text style={styles.emptyBody}>
              {vault.items.length === 0
                ? 'Tap the + button to save your first encrypted login.'
                : 'Try another search term or clear your tag filter.'}
            </Text>
            {vault.items.length === 0 ? (
              <Pressable
                accessibilityRole="button"
                onPress={vault.openNewModal}
                style={({ pressed }) => [
                  styles.primaryBtn,
                  pressed && styles.pressed,
                ]}
              >
                <Text style={styles.primaryBtnText}>+ New credential</Text>
              </Pressable>
            ) : null}
          </View>
        ) : vault.viewMode === 'list' ? (
          vault.filteredItems.map((item) => (
            <View key={item.id} style={styles.listCard}>
              <Pressable
                accessibilityRole="button"
                onPress={() => vault.setPreviewItemId(item.id)}
                style={({ pressed }) => [
                  styles.listCardTop,
                  pressed && styles.pressed,
                ]}
              >
                <View style={styles.avatarTile}>
                  <Text style={styles.avatarLetter}>
                    {getInitial(item.title)}
                  </Text>
                </View>

                <View style={styles.cardTextWrap}>
                  <Text style={styles.cardTitle} numberOfLines={1}>
                    {item.title}
                  </Text>
                  {item.username ? (
                    <Text style={styles.cardSubtitle} numberOfLines={1}>
                      {item.username}
                    </Text>
                  ) : null}
                  {item.notes ? (
                    <Text style={styles.cardNotesPreview} numberOfLines={1}>
                      {item.notes}
                    </Text>
                  ) : null}
                </View>
              </Pressable>

              <View style={styles.cardBottomBar}>
                <Text style={styles.maskedDots}>••••••••••</Text>

                <View style={styles.iconActionsRow}>
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={`Preview ${item.title}`}
                    onPress={() => vault.setPreviewItemId(item.id)}
                    style={styles.smallActionBtn}
                  >
                    <AppIcon name="eye" color={palette.muted} size={17} />
                  </Pressable>

                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={`Move ${item.title} to folder`}
                    onPress={() => vault.setMoveFolderItemId(item.id)}
                    style={styles.smallActionBtn}
                  >
                    <AppIcon
                      name="folder-input"
                      color={item.folderId ? palette.primary : palette.muted}
                      size={17}
                    />
                  </Pressable>

                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={
                      item.isFavorite ? 'Remove favorite' : 'Add favorite'
                    }
                    onPress={() => {
                      void vault.toggleVaultFavorite(item.id);
                    }}
                    style={[
                      styles.smallActionBtn,
                      item.isFavorite && styles.smallActionBtnActive,
                    ]}
                  >
                    <AppIcon
                      name="favorites"
                      color={item.isFavorite ? palette.primary : palette.muted}
                      size={17}
                    />
                  </Pressable>

                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={`Edit ${item.title}`}
                    onPress={() => {
                      setShowEditorPassword(false);
                      void vault.openEditModal(item);
                    }}
                    style={styles.smallActionBtn}
                  >
                    <AppIcon name="pencil" color={palette.muted} size={16} />
                  </Pressable>
                </View>
              </View>
            </View>
          ))
        ) : (
          <View style={styles.gridWrap}>
            {vault.filteredItems.map((item) => (
              <View key={item.id} style={styles.gridCard}>
                <Pressable
                  accessibilityRole="button"
                  onPress={() => vault.setPreviewItemId(item.id)}
                  style={({ pressed }) => [
                    { gap: 8 },
                    pressed && styles.pressed,
                  ]}
                >
                  <View style={styles.gridTopRow}>
                    <View style={styles.avatarTile}>
                      <Text style={styles.avatarLetter}>
                        {getInitial(item.title)}
                      </Text>
                    </View>
                    {item.tags.length > 0 ? (
                      <Text style={styles.gridTagText} numberOfLines={2}>
                        {item.tags
                          .slice(0, 2)
                          .map((t) => `#${t}`)
                          .join(' ')}
                      </Text>
                    ) : null}
                  </View>

                  <View style={{ gap: 2 }}>
                    <Text style={styles.cardTitle} numberOfLines={1}>
                      {item.title}
                    </Text>
                    {item.username ? (
                      <Text style={styles.cardSubtitle} numberOfLines={1}>
                        {item.username}
                      </Text>
                    ) : null}
                    {item.notes ? (
                      <Text style={styles.cardNotesPreview} numberOfLines={2}>
                        {item.notes}
                      </Text>
                    ) : null}
                  </View>
                </Pressable>

                <View style={styles.gridActionsRow}>
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={`Preview ${item.title}`}
                    onPress={() => vault.setPreviewItemId(item.id)}
                    style={styles.smallActionBtn}
                  >
                    <AppIcon name="eye" color={palette.muted} size={16} />
                  </Pressable>

                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={`Move ${item.title} to folder`}
                    onPress={() => vault.setMoveFolderItemId(item.id)}
                    style={styles.smallActionBtn}
                  >
                    <AppIcon
                      name="folder-input"
                      color={item.folderId ? palette.primary : palette.muted}
                      size={16}
                    />
                  </Pressable>

                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel="Favorite"
                    onPress={() => {
                      void vault.toggleVaultFavorite(item.id);
                    }}
                    style={[
                      styles.smallActionBtn,
                      item.isFavorite && styles.smallActionBtnActive,
                    ]}
                  >
                    <AppIcon
                      name="favorites"
                      color={item.isFavorite ? palette.primary : palette.muted}
                      size={16}
                    />
                  </Pressable>

                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={`Edit ${item.title}`}
                    onPress={() => {
                      setShowEditorPassword(false);
                      void vault.openEditModal(item);
                    }}
                    style={styles.smallActionBtn}
                  >
                    <AppIcon name="pencil" color={palette.muted} size={15} />
                  </Pressable>
                </View>
              </View>
            ))}
          </View>
        )}
      </ScrollView>

      {/* POP-UP MODAL 1: Add / Edit Credential */}
      <Modal
        visible={vault.editorOpen}
        transparent
        animationType="fade"
        onRequestClose={vault.closeEditorModal}
      >
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          style={styles.modalOverlay}
        >
          <View style={styles.modalCard}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>
                {vault.editingId ? 'Edit credential' : 'New credential'}
              </Text>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Close"
                onPress={vault.closeEditorModal}
                style={styles.smallActionBtn}
              >
                <AppIcon name="x" color={palette.muted} size={18} />
              </Pressable>
            </View>

            <ScrollView
              contentContainerStyle={styles.modalBody}
              keyboardShouldPersistTaps="handled"
            >
              <View style={styles.fieldGroup}>
                <Text style={styles.fieldEyebrow}>NAME</Text>
                <TextInput
                  accessibilityLabel="Credential name"
                  value={vault.title}
                  onChangeText={vault.setTitle}
                  placeholder="e.g. GitHub"
                  placeholderTextColor={palette.muted}
                  maxLength={120}
                  style={styles.modalInput}
                />
              </View>

              <View style={styles.fieldGroup}>
                <Text style={styles.fieldEyebrow}>USERNAME / EMAIL</Text>
                <TextInput
                  accessibilityLabel="Username or email"
                  value={vault.username}
                  onChangeText={vault.setUsername}
                  placeholder="you@example.com"
                  placeholderTextColor={palette.muted}
                  autoCapitalize="none"
                  autoCorrect={false}
                  maxLength={120}
                  style={styles.modalInput}
                />
              </View>

              <View style={styles.fieldGroup}>
                <Text style={styles.fieldEyebrow}>PASSWORD</Text>
                <View style={styles.passwordRow}>
                  <TextInput
                    accessibilityLabel="Password"
                    value={vault.secret}
                    onChangeText={vault.setSecret}
                    placeholder="password"
                    placeholderTextColor={palette.muted}
                    secureTextEntry={!showEditorPassword}
                    autoCapitalize="none"
                    autoCorrect={false}
                    maxLength={500}
                    style={styles.passwordInput}
                  />
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={
                      showEditorPassword ? 'Hide password' : 'Show password'
                    }
                    onPress={() => setShowEditorPassword((v) => !v)}
                    style={styles.smallActionBtn}
                  >
                    <AppIcon
                      name={showEditorPassword ? 'eye-off' : 'eye'}
                      color={palette.muted}
                      size={17}
                    />
                  </Pressable>
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel="Generate strong password"
                    onPress={() => {
                      setShowEditorPassword(true);
                      void vault.generateAndFillPassword();
                    }}
                    style={styles.smallActionBtn}
                  >
                    <AppIcon name="wand" color={palette.primary} size={17} />
                  </Pressable>
                </View>
              </View>

              <View style={styles.fieldGroup}>
                <Text style={styles.fieldEyebrow}>WEBSITE</Text>
                <TextInput
                  accessibilityLabel="Website"
                  value={vault.website}
                  onChangeText={vault.setWebsite}
                  placeholder="https://example.com"
                  placeholderTextColor={palette.muted}
                  autoCapitalize="none"
                  autoCorrect={false}
                  maxLength={200}
                  style={styles.modalInput}
                />
              </View>

              <View style={styles.folderFavRow}>
                <View style={styles.folderPickerWrap}>
                  <Text style={styles.fieldEyebrow}>FOLDER</Text>
                  <ScrollView
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    contentContainerStyle={{ gap: 8, alignItems: 'center' }}
                  >
                    <Pressable
                      accessibilityRole="button"
                      onPress={() => vault.setFolderId(null)}
                      style={[
                        styles.folderChip,
                        vault.folderId === null && styles.folderChipActive,
                      ]}
                    >
                      <Text
                        style={[
                          styles.tagChipText,
                          vault.folderId === null && styles.tagChipTextActive,
                        ]}
                      >
                        No folder
                      </Text>
                    </Pressable>
                    {vault.folders.map((folder) => {
                      const active = vault.folderId === folder.id;
                      return (
                        <Pressable
                          key={folder.id}
                          accessibilityRole="button"
                          onPress={() => vault.setFolderId(folder.id)}
                          style={[
                            styles.folderChip,
                            active && styles.folderChipActive,
                          ]}
                        >
                          <Text
                            style={[
                              styles.tagChipText,
                              active && styles.tagChipTextActive,
                            ]}
                          >
                            {folder.name}
                          </Text>
                        </Pressable>
                      );
                    })}
                  </ScrollView>
                </View>

                <View style={{ gap: 6, alignItems: 'center' }}>
                  <Text style={styles.fieldEyebrow}>FAVORITE</Text>
                  <Pressable
                    accessibilityRole="checkbox"
                    accessibilityState={{ checked: vault.isFavorite }}
                    onPress={() => vault.setIsFavorite(!vault.isFavorite)}
                    style={[
                      styles.favToggleBox,
                      vault.isFavorite && styles.favToggleBoxActive,
                    ]}
                  >
                    <AppIcon
                      name="favorites"
                      color={vault.isFavorite ? palette.primary : palette.muted}
                      size={18}
                    />
                  </Pressable>
                </View>
              </View>

              <View style={styles.fieldGroup}>
                <Text style={styles.fieldEyebrow}>NOTES (OPTIONAL)</Text>
                <TextInput
                  accessibilityLabel="Notes"
                  value={vault.notes}
                  onChangeText={vault.setNotes}
                  placeholder="Add recovery hints, setup notes, or context."
                  placeholderTextColor={palette.muted}
                  multiline
                  maxLength={400}
                  style={[styles.modalInput, styles.modalTextarea]}
                />
              </View>

              <View style={styles.fieldGroup}>
                <Text style={styles.fieldEyebrow}>TAGS</Text>
                <TextInput
                  accessibilityLabel="Tags"
                  value={vault.tagsText}
                  onChangeText={vault.setTagsText}
                  placeholder="dev, finance (max 5)"
                  placeholderTextColor={palette.muted}
                  autoCapitalize="none"
                  autoCorrect={false}
                  maxLength={120}
                  style={styles.modalInput}
                />
              </View>
            </ScrollView>

            <View style={styles.modalFooter}>
              <Pressable
                accessibilityRole="button"
                onPress={vault.closeEditorModal}
                style={styles.secondaryBtn}
              >
                <Text style={styles.secondaryBtnText}>Cancel</Text>
              </Pressable>
              <Pressable
                accessibilityRole="button"
                disabled={
                  vault.busy || !vault.title.trim() || !vault.secret.trim()
                }
                onPress={() => {
                  void vault.saveCredential();
                }}
                style={({ pressed }) => [
                  styles.primaryBtn,
                  pressed && styles.pressed,
                  (vault.busy ||
                    !vault.title.trim() ||
                    !vault.secret.trim()) &&
                    styles.disabled,
                ]}
              >
                <Text style={styles.primaryBtnText}>
                  {vault.busy
                    ? 'Saving…'
                    : vault.editingId
                      ? 'Save changes'
                      : 'Save credential'}
                </Text>
              </Pressable>
            </View>
          </View>
        </KeyboardAvoidingView>
      </Modal>

      {/* POP-UP MODAL 2: Credential Preview */}
      <Modal
        visible={Boolean(vault.previewItem)}
        transparent
        animationType="fade"
        onRequestClose={() => {
          vault.cancelReveal();
          vault.setPreviewItemId(null);
        }}
      >
        <View style={styles.modalOverlay}>
          {vault.previewItem ? (
            <View style={styles.modalCard}>
              <View style={styles.modalHeader}>
                <View style={styles.modalTitleWrap}>
                  <Text style={styles.modalTitle} numberOfLines={1}>
                    {vault.previewItem.title}
                  </Text>
                </View>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Close preview"
                  onPress={() => {
                    vault.cancelReveal();
                    vault.setPreviewItemId(null);
                  }}
                  style={styles.smallActionBtn}
                >
                  <AppIcon name="x" color={palette.muted} size={18} />
                </Pressable>
              </View>

              <ScrollView contentContainerStyle={styles.modalBody}>
                <View style={styles.previewProfileRow}>
                  <View style={styles.avatarTile}>
                    <Text style={styles.avatarLetter}>
                      {getInitial(vault.previewItem.title)}
                    </Text>
                  </View>
                  <Text style={styles.cardSubtitle} numberOfLines={1}>
                    {vault.previewItem.username || 'Encrypted record'}
                  </Text>
                </View>

                <View style={styles.previewGrid}>
                  <View style={styles.previewCell}>
                    <Text style={styles.fieldEyebrow}>USERNAME / EMAIL</Text>
                    <Text selectable style={styles.previewValue}>
                      {vault.previewItem.username || '—'}
                    </Text>
                  </View>

                  <View style={styles.previewCell}>
                    <Text style={styles.fieldEyebrow}>WEBSITE</Text>
                    <Text selectable style={styles.previewValue}>
                      {vault.previewItem.url || '—'}
                    </Text>
                  </View>

                  <View style={styles.previewCell}>
                    <Text style={styles.fieldEyebrow}>PASSWORD</Text>
                    <Text selectable style={styles.previewValue}>
                      {isPreviewRevealed
                        ? vault.revealed?.payload.secret
                        : '••••••••••'}
                    </Text>
                  </View>

                  <View style={styles.previewCell}>
                    <Text style={styles.fieldEyebrow}>TAGS</Text>
                    <Text style={styles.previewValue}>
                      {vault.previewItem.tags.length > 0
                        ? vault.previewItem.tags.map((t) => `#${t}`).join(', ')
                        : '—'}
                    </Text>
                  </View>

                  <View style={styles.previewCell}>
                    <Text style={styles.fieldEyebrow}>FOLDER</Text>
                    <Text style={styles.previewValue}>
                      {vault.getFolderName(vault.previewItem.folderId)}
                    </Text>
                  </View>
                </View>

                {vault.previewItem.notes ? (
                  <View style={styles.fieldGroup}>
                    <Text style={styles.fieldEyebrow}>NOTES</Text>
                    <View style={styles.previewNotesBox}>
                      <Text selectable style={styles.previewNotesText}>
                        {vault.previewItem.notes}
                      </Text>
                    </View>
                  </View>
                ) : null}

                {isPreviewVerifying ? (
                  <View style={styles.reauthBox}>
                    <Text style={styles.fieldEyebrow}>
                      VERIFY MASTER PASSWORD TO REVEAL
                    </Text>
                    <TextInput
                      accessibilityLabel="Master password"
                      value={vault.reauthPassword}
                      onChangeText={vault.setReauthPassword}
                      placeholder="Enter master password"
                      placeholderTextColor={palette.muted}
                      secureTextEntry
                      autoCapitalize="none"
                      autoCorrect={false}
                      style={styles.modalInput}
                    />
                    <View style={{ flexDirection: 'row', gap: 8 }}>
                      <Pressable
                        accessibilityRole="button"
                        onPress={vault.cancelReveal}
                        style={styles.secondaryBtn}
                      >
                        <Text style={styles.secondaryBtnText}>Cancel</Text>
                      </Pressable>
                      <Pressable
                        accessibilityRole="button"
                        disabled={vault.busy || !vault.reauthPassword}
                        onPress={() => {
                          void vault.confirmReveal();
                        }}
                        style={styles.primaryBtn}
                      >
                        <Text style={styles.primaryBtnText}>Verify</Text>
                      </Pressable>
                    </View>
                  </View>
                ) : null}
              </ScrollView>

              <View style={styles.modalFooter}>
                <Pressable
                  accessibilityRole="button"
                  onPress={() => {
                    if (vault.previewItem) confirmDelete(vault.previewItem);
                  }}
                  style={styles.dangerTextBtn}
                >
                  <Text style={styles.dangerTextLabel}>Delete</Text>
                </Pressable>

                <Pressable
                  accessibilityRole="button"
                  onPress={() => {
                    if (!vault.previewItem) return;
                    if (isPreviewRevealed) {
                      vault.cancelReveal();
                    } else {
                      vault.startReveal(vault.previewItem.id);
                    }
                  }}
                  style={styles.secondaryBtn}
                >
                  <Text style={styles.secondaryBtnText}>
                    {isPreviewRevealed ? 'Hide' : 'Reveal'}
                  </Text>
                </Pressable>

                <Pressable
                  accessibilityRole="button"
                  onPress={() => {
                    if (!vault.previewItem) return;
                    setShowEditorPassword(false);
                    void vault.openEditModal(vault.previewItem);
                  }}
                  style={styles.primaryBtn}
                >
                  <Text style={styles.primaryBtnText}>Edit</Text>
                </Pressable>
              </View>
            </View>
          ) : null}
        </View>
      </Modal>

      {/* POP-UP MODAL 3: Move to Folder */}
      <Modal
        visible={Boolean(vault.moveFolderItem)}
        transparent
        animationType="fade"
        onRequestClose={() => vault.setMoveFolderItemId(null)}
      >
        <View style={styles.modalOverlay}>
          {vault.moveFolderItem ? (
            <View style={styles.modalCard}>
              <View style={styles.modalHeader}>
                <View style={styles.modalTitleWrap}>
                  <Text style={styles.modalTitle}>Move to folder</Text>
                  <Text style={styles.modalSubtitle} numberOfLines={1}>
                    {vault.moveFolderItem.title}
                  </Text>
                </View>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Close move to folder"
                  onPress={() => vault.setMoveFolderItemId(null)}
                  style={styles.smallActionBtn}
                >
                  <AppIcon name="x" color={palette.muted} size={18} />
                </Pressable>
              </View>

              <ScrollView contentContainerStyle={styles.modalBody}>
                <Pressable
                  accessibilityRole="button"
                  onPress={() => {
                    void vault.handleMoveToFolder(null);
                  }}
                  style={[
                    styles.folderOptionRow,
                    vault.moveFolderItem.folderId === null &&
                      styles.folderOptionRowActive,
                  ]}
                >
                  <View style={styles.folderOptionLeft}>
                    <AppIcon
                      name="folders"
                      color={
                        vault.moveFolderItem.folderId === null
                          ? palette.primary
                          : palette.muted
                      }
                      size={18}
                    />
                    <Text
                      style={[
                        styles.folderOptionLabel,
                        vault.moveFolderItem.folderId === null &&
                          styles.folderOptionLabelActive,
                      ]}
                    >
                      No folder
                    </Text>
                  </View>
                  {vault.moveFolderItem.folderId === null ? (
                    <AppIcon name="check" color={palette.primary} size={18} />
                  ) : null}
                </Pressable>

                {vault.folders.map((folder) => {
                  const selected = vault.moveFolderItem?.folderId === folder.id;
                  return (
                    <Pressable
                      key={folder.id}
                      accessibilityRole="button"
                      onPress={() => {
                        void vault.handleMoveToFolder(folder.id);
                      }}
                      style={[
                        styles.folderOptionRow,
                        selected && styles.folderOptionRowActive,
                      ]}
                    >
                      <View style={styles.folderOptionLeft}>
                        <AppIcon
                          name="folders"
                          color={selected ? palette.primary : palette.muted}
                          size={18}
                        />
                        <Text
                          style={[
                            styles.folderOptionLabel,
                            selected && styles.folderOptionLabelActive,
                          ]}
                        >
                          {folder.name}
                        </Text>
                      </View>
                      {selected ? (
                        <AppIcon
                          name="check"
                          color={palette.primary}
                          size={18}
                        />
                      ) : null}
                    </Pressable>
                  );
                })}
              </ScrollView>
            </View>
          ) : null}
        </View>
      </Modal>
    </SafeAreaView>
  );
}
