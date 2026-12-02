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
import { NoteCard } from '../components/NoteCard';
import { usePreferences } from '../context/PreferencesContext';
import type { NoteRecord } from '../logic/notes/noteRepository';
import { useNotesList } from '../logic/notes/useNotesList';
import { getNotesStyles } from '../styles/notes.styles';

function formatNoteCount(count: number): string {
  return count === 1 ? '1 note' : `${count} notes`;
}

function NotesSection({
  title,
  items,
  styles,
  onOpen,
}: {
  title: string;
  items: NoteRecord[];
  styles: ReturnType<typeof getNotesStyles>;
  onOpen: (id: string) => void;
}) {
  if (items.length === 0) return null;

  return (
    <View style={styles.sectionBlock}>
      <View style={styles.sectionHeaderRow}>
        <Text accessibilityRole="header" style={styles.sectionHeading}>
          {title}
        </Text>
        <Text style={styles.sectionCount}>{formatNoteCount(items.length)}</Text>
      </View>
      {items.map((item) => (
        <NoteCard key={item.id} note={item} onOpen={onOpen} />
      ))}
    </View>
  );
}

export function NotesScreen() {
  const { palette, isDark, preferences } = usePreferences();
  const styles = getNotesStyles(palette, isDark, preferences.largeText);

  const {
    notes,
    searchQuery,
    setSearchQuery,
    clearSearch,
    isLoading,
    errorMessage,
    openNewNote,
    openNote,
  } = useNotesList();

  const pinnedNotes = notes.filter((note) => note.isPinned);
  const recentNotes = notes.filter((note) => !note.isPinned);
  const isSearching = searchQuery.trim().length > 0;

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.screenContainer}>
        <View style={styles.headerRow}>
          <View style={styles.headerTextGroup}>
            <Text accessibilityRole="header" style={styles.headerTitle}>
              Notes
            </Text>
            <Text style={styles.headerSubtitle}>
              {formatNoteCount(notes.length)}
            </Text>
          </View>

          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Create new note"
            onPress={openNewNote}
            style={({ pressed }) => [
              styles.primaryAction,
              pressed && styles.primaryActionPressed,
            ]}
          >
            <Text style={styles.primaryActionLabel}>+ New note</Text>
          </Pressable>
        </View>

        <View style={styles.searchRow}>
          <AppIcon name="search" color={palette.muted} size={18} />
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
              <AppIcon name="x" color={palette.muted} size={18} />
            </Pressable>
          ) : null}
        </View>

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
              {isSearching ? 'No matching notes' : 'No notes yet'}
            </Text>
            <Text style={styles.emptyMessage}>
              {isSearching
                ? 'Try another keyword or clear your search.'
                : 'Add a note to keep your ideas and reminders private.'}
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
            <NotesSection
              title="Pinned"
              items={pinnedNotes}
              styles={styles}
              onOpen={openNote}
            />
            <NotesSection
              title="Recent"
              items={recentNotes}
              styles={styles}
              onOpen={openNote}
            />
          </ScrollView>
        )}
      </View>
    </SafeAreaView>
  );
}
