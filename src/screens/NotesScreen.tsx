import { useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppIcon } from '../components/AppIcon';
import { NoteActionModals } from '../components/NoteActionModals';
import { NoteCard } from '../components/NoteCard';
import { usePreferences } from '../context/PreferencesContext';
import type { NoteRecord } from '../logic/notes/noteRepository';
import { useNotesList } from '../logic/notes/useNotesList';
import { getNotesStyles } from '../styles/notes.styles';

export function NotesScreen() {
  const { palette, isDark, preferences } = usePreferences();
  const insets = useSafeAreaInsets();
  const styles = getNotesStyles(palette, isDark, preferences.largeText);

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
  const stats = [
    { label: 'Notes', value: notes.length },
    { label: 'Favorites', value: favCount },
    { label: 'Folders', value: folders.length },
  ];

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
          <View style={styles.headerRow}>
            <View style={styles.headerTextGroup}>
              <Text accessibilityRole="header" style={styles.headerTitle}>
                Notes
              </Text>
              <Text style={styles.headerSubtitle}>
                Markdown notes · Encrypted locally.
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
              <AppIcon name="plus" color={palette.primaryText} size={20} />
            </Pressable>
          </View>

          <View style={styles.heroStatsStrip}>
            {stats.map((stat, idx) => (
              <View
                key={stat.label}
                style={[
                  styles.heroStatCell,
                  idx > 0 && styles.heroStatCellBorder,
                ]}
              >
                <Text style={styles.heroStatValue}>{stat.value}</Text>
                <Text style={styles.heroStatLabel}>{stat.label}</Text>
              </View>
            ))}
          </View>
        </View>

        {/* Search */}
        <View style={styles.searchToolbarRow}>
          <View style={styles.searchRow}>
            <AppIcon name="search" color={palette.muted} size={16} />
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
                onPress={clearSearch}
                style={styles.clearButton}
              >
                <AppIcon name="x" color={palette.muted} size={16} />
              </Pressable>
            ) : null}
          </View>
        </View>

        {/* Folder & Favorite filter chips */}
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
            <Text style={styles.emptyTitle}>
              {isSearching ? 'No matching notes' : 'No notes yet'}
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
                {isSearching ? 'Clear search' : 'Create note'}
              </Text>
            </Pressable>
          </View>
        ) : (
          <ScrollView
            contentContainerStyle={styles.listContent}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            <View style={styles.listSurface}>
              {notes.map((item, idx) => (
                <NoteCard
                  key={item.id}
                  note={item}
                  showDivider={idx > 0}
                  onOpen={openNote}
                  onOpenMenu={setMenuNote}
                />
              ))}
            </View>
          </ScrollView>
        )}
      </View>

      <NoteActionModals
        menuNote={menuNote}
        moveNote={moveNote}
        folders={folders}
        styles={styles}
        onCloseMenu={() => setMenuNote(null)}
        onStartMove={setMoveNote}
        onToggleFavorite={(note) => {
          void handleToggleFavorite(note);
        }}
        onDuplicate={(note) => {
          void handleDuplicateNote(note);
        }}
        onRequestDelete={handleRequestDelete}
        onCloseMove={() => setMoveNote(null)}
        onMoveToFolder={(noteId, folderId) => {
          void handleMoveToFolder(noteId, folderId);
        }}
      />
    </View>
  );
}
