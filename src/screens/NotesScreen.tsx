import { useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Modal,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AppIcon } from '../components/AppIcon';
import { NoteCard } from '../components/NoteCard';
import { usePreferences } from '../context/PreferencesContext';
import type { NoteRecord } from '../logic/notes/noteRepository';
import { useNotesList } from '../logic/notes/useNotesList';
import { getNotesStyles } from '../styles/notes.styles';

export function NotesScreen() {
  const { palette, isDark, preferences } = usePreferences();
  const styles = useMemo(
    () => getNotesStyles(palette, isDark, preferences.largeText),
    [palette, isDark, preferences.largeText]
  );

  const {
    notes,
    folders,
    folderFilter,
    setFolderFilter,
    searchQuery,
    setSearchQuery,
    clearSearch,
    isLoading,
    errorMessage,
    openNewNote,
    openNote,
    handleToggleFavorite,
    handleDuplicateNote,
    handleMoveToFolder,
    handleRequestDelete,
  } = useNotesList();

  const [menuNote, setMenuNote] = useState<NoteRecord | null>(null);
  const [moveNote, setMoveNote] = useState<NoteRecord | null>(null);

  const isSearching = searchQuery.trim().length > 0;
  const favCount = notes.filter((n) => n.isFavorite).length;

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.screenContainer}>
        {/* Deep Purple Notes Hero */}
        <View style={styles.heroCard}>
          <View style={styles.heroWaveOuter} />

          <View style={styles.headerRow}>
            <View style={styles.headerTextGroup}>
              <Text accessibilityRole="header" style={styles.headerTitle}>
                Notes
              </Text>
              <Text style={styles.headerSubtitle}>
                Markdown notes · Organized &amp; encrypted locally.
              </Text>
            </View>

            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Create new note"
              onPress={openNewNote}
              style={({ pressed }) => [
                styles.addIconButton,
                pressed && styles.primaryActionPressed,
              ]}
            >
              <AppIcon name="plus" color="#FFFFFF" size={20} />
            </Pressable>
          </View>

          <View style={styles.heroStatsRow}>
            <View style={styles.heroStatTile}>
              <Text style={styles.heroStatLabel}>Notes</Text>
              <Text style={styles.heroStatValue}>{notes.length}</Text>
            </View>
            <View style={styles.heroStatTile}>
              <Text style={styles.heroStatLabel}>Favorites</Text>
              <Text style={styles.heroStatValue}>{favCount}</Text>
            </View>
            <View style={styles.heroStatTile}>
              <Text style={styles.heroStatLabel}>Folders</Text>
              <Text style={styles.heroStatValue}>{folders.length}</Text>
            </View>
          </View>
        </View>

        {/* Full-width Search */}
        <View style={styles.searchToolbarRow}>
          <View style={styles.searchRow}>
            <AppIcon name="search" color={palette.muted} size={17} />
            <TextInput
              accessibilityLabel="Search notes"
              autoCapitalize="none"
              autoCorrect={false}
              onChangeText={setSearchQuery}
              placeholder="Search notes"
              placeholderTextColor={palette.muted}
              style={styles.searchInput}
              value={searchQuery}
            />
            {searchQuery ? (
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Clear search"
                hitSlop={10}
                onPress={clearSearch}
                style={styles.clearButton}
              >
                <AppIcon name="x" color={palette.muted} size={17} />
              </Pressable>
            ) : null}
          </View>
        </View>

        {/* Folder & Favorite filter bar */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.folderFilterScroll}
          style={{ flexGrow: 0 }}
        >
          <Pressable
            accessibilityRole="button"
            onPress={() => setFolderFilter('all')}
            style={[
              styles.filterChip,
              folderFilter === 'all' && styles.filterChipActive,
            ]}
          >
            <Text
              style={[
                styles.filterChipText,
                folderFilter === 'all' && styles.filterChipTextActive,
              ]}
            >
              All notes
            </Text>
          </Pressable>

          <Pressable
            accessibilityRole="button"
            onPress={() => setFolderFilter('favorites')}
            style={[
              styles.filterChip,
              folderFilter === 'favorites' && styles.filterChipActive,
            ]}
          >
            <Text
              style={[
                styles.filterChipText,
                folderFilter === 'favorites' && styles.filterChipTextActive,
              ]}
            >
              Favorites
            </Text>
          </Pressable>

          {folders.map((folder) => {
            const active = folderFilter === folder.id;
            return (
              <Pressable
                key={folder.id}
                accessibilityRole="button"
                onPress={() => setFolderFilter(folder.id)}
                style={[styles.filterChip, active && styles.filterChipActive]}
              >
                <Text
                  style={[
                    styles.filterChipText,
                    active && styles.filterChipTextActive,
                  ]}
                >
                  {folder.name}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>

        {errorMessage ? (
          <View style={styles.errorBanner} accessibilityRole="alert">
            <Text style={styles.errorBannerText}>{errorMessage}</Text>
          </View>
        ) : null}

        {isLoading ? (
          <View style={styles.centerState}>
            <ActivityIndicator color={palette.primary} size="large" />
          </View>
        ) : notes.length === 0 ? (
          <View style={styles.emptyCard}>
            <View style={styles.emptyIconTile}>
              <AppIcon name="notes" color={palette.primary} size={24} />
            </View>
            <Text style={styles.emptyTitle}>
              {isSearching ? 'No matching notes' : 'No notes in this view'}
            </Text>
            <Text style={styles.emptyMessage}>
              {isSearching
                ? 'Try another keyword or clear your search.'
                : 'Create a markdown note to get started.'}
            </Text>
            <Pressable
              accessibilityRole="button"
              onPress={isSearching ? clearSearch : openNewNote}
              style={({ pressed }) => [
                styles.emptyCtaButton,
                pressed && styles.primaryActionPressed,
              ]}
            >
              <Text style={styles.primaryActionLabel}>
                {isSearching ? 'Clear search' : '+ Create note'}
              </Text>
            </Pressable>
          </View>
        ) : (
          <ScrollView
            contentContainerStyle={styles.listContent}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            {notes.map((item) => (
              <NoteCard
                key={item.id}
                note={item}
                onOpen={openNote}
                onOpenMenu={setMenuNote}
              />
            ))}
          </ScrollView>
        )}
      </View>

      {/* Quick Actions Pop-up Menu */}
      <Modal
        visible={Boolean(menuNote)}
        transparent
        animationType="fade"
        onRequestClose={() => setMenuNote(null)}
      >
        <View style={styles.modalOverlay}>
          {menuNote ? (
            <View style={styles.modalCard}>
              <View style={styles.modalHeader}>
                <Text style={styles.modalTitle} numberOfLines={1}>
                  {menuNote.title.trim() || 'Untitled note'}
                </Text>
                <Pressable
                  accessibilityRole="button"
                  onPress={() => setMenuNote(null)}
                  style={styles.moreIconBtn}
                >
                  <AppIcon name="x" color={palette.muted} size={18} />
                </Pressable>
              </View>

              <View style={styles.modalBody}>
                <Pressable
                  accessibilityRole="button"
                  onPress={() => {
                    const target = menuNote;
                    setMenuNote(null);
                    setMoveNote(target);
                  }}
                  style={styles.menuActionRow}
                >
                  <AppIcon name="folders" color={palette.primary} size={18} />
                  <Text style={styles.menuActionText}>Move to folder</Text>
                </Pressable>

                <Pressable
                  accessibilityRole="button"
                  onPress={() => {
                    const target = menuNote;
                    setMenuNote(null);
                    void handleToggleFavorite(target);
                  }}
                  style={styles.menuActionRow}
                >
                  <AppIcon name="favorites" color={palette.primary} size={18} />
                  <Text style={styles.menuActionText}>
                    {menuNote.isFavorite
                      ? 'Remove from favorites'
                      : 'Add to favorites'}
                  </Text>
                </Pressable>

                <Pressable
                  accessibilityRole="button"
                  onPress={() => {
                    const target = menuNote;
                    setMenuNote(null);
                    void handleDuplicateNote(target);
                  }}
                  style={styles.menuActionRow}
                >
                  <AppIcon name="copy" color={palette.primary} size={18} />
                  <Text style={styles.menuActionText}>Duplicate</Text>
                </Pressable>

                <Pressable
                  accessibilityRole="button"
                  onPress={() => {
                    const target = menuNote;
                    setMenuNote(null);
                    handleRequestDelete(target);
                  }}
                  style={styles.menuActionRow}
                >
                  <AppIcon name="trash" color={palette.danger} size={18} />
                  <Text style={styles.menuActionTextDanger}>Delete note</Text>
                </Pressable>
              </View>
            </View>
          ) : null}
        </View>
      </Modal>

      {/* Move to Folder Modal */}
      <Modal
        visible={Boolean(moveNote)}
        transparent
        animationType="fade"
        onRequestClose={() => setMoveNote(null)}
      >
        <View style={styles.modalOverlay}>
          {moveNote ? (
            <View style={styles.modalCard}>
              <View style={styles.modalHeader}>
                <Text style={styles.modalTitle}>Move to folder</Text>
                <Pressable
                  accessibilityRole="button"
                  onPress={() => setMoveNote(null)}
                  style={styles.moreIconBtn}
                >
                  <AppIcon name="x" color={palette.muted} size={18} />
                </Pressable>
              </View>

              <ScrollView contentContainerStyle={styles.modalBody}>
                <Pressable
                  accessibilityRole="button"
                  onPress={() => {
                    const targetId = moveNote.id;
                    setMoveNote(null);
                    void handleMoveToFolder(targetId, null);
                  }}
                  style={[
                    styles.menuActionRow,
                    moveNote.folderId === null && styles.menuActionRowActive,
                  ]}
                >
                  <AppIcon name="folders" color={palette.muted} size={18} />
                  <Text style={styles.menuActionText}>No folder</Text>
                  {moveNote.folderId === null ? (
                    <AppIcon name="check" color={palette.primary} size={18} />
                  ) : null}
                </Pressable>

                {folders.map((folder) => {
                  const selected = moveNote.folderId === folder.id;
                  return (
                    <Pressable
                      key={folder.id}
                      accessibilityRole="button"
                      onPress={() => {
                        const targetId = moveNote.id;
                        setMoveNote(null);
                        void handleMoveToFolder(targetId, folder.id);
                      }}
                      style={[
                        styles.menuActionRow,
                        selected && styles.menuActionRowActive,
                      ]}
                    >
                      <AppIcon
                        name="folders"
                        color={selected ? palette.primary : palette.muted}
                        size={18}
                      />
                      <Text style={styles.menuActionText}>{folder.name}</Text>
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
