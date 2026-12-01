import {
  ActivityIndicator,
  FlatList,
  Pressable,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { NoteCard } from '../components/NoteCard';
import { useNotesList } from '../logic/notes/useNotesList';
import { notesStyles as styles } from '../styles/notes.styles';
import { colors } from '../styles/theme';

export function NotesScreen() {
  const {
    notes,
    searchQuery,
    setSearchQuery,
    clearSearch,
    isLoading,
    errorMessage,
    openNewNote,
    openNote,
    handleTogglePin,
    handleRequestDelete,
  } = useNotesList();

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.screenContainer}>
        <View style={styles.headerRow}>
          <View style={styles.headerTextGroup}>
            <Text accessibilityRole="header" style={styles.headerTitle}>
              Notes
            </Text>
            <Text style={styles.headerSubtitle}>
              Keep your thoughts together.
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
            <Text style={styles.primaryActionLabel}>+ New</Text>
          </Pressable>
        </View>

        <View style={styles.searchRow}>
          <TextInput
            accessibilityLabel="Search notes"
            autoCapitalize="none"
            autoCorrect={false}
            onChangeText={setSearchQuery}
            placeholder="Search title or body..."
            placeholderTextColor={colors.muted}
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
              <Text style={styles.clearButtonLabel}>Clear</Text>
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
            <ActivityIndicator color={colors.primary} size="large" />
          </View>
        ) : notes.length === 0 ? (
          <View style={styles.centerState}>
            <Text style={styles.emptyEmoji}>✎</Text>
            <Text style={styles.emptyTitle}>
              {searchQuery.trim() ? 'No matching notes' : 'No notes yet'}
            </Text>
            <Text style={styles.emptyMessage}>
              {searchQuery.trim()
                ? 'Try another keyword or clear the search box.'
                : 'Tap "+ New" to write your first private note.'}
            </Text>
          </View>
        ) : (
          <FlatList
            data={notes}
            keyExtractor={(item) => item.id}
            contentContainerStyle={styles.listContent}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
            renderItem={({ item }) => (
              <NoteCard
                note={item}
                onOpen={openNote}
                onTogglePin={handleTogglePin}
                onDelete={handleRequestDelete}
              />
            )}
          />
        )}
      </View>
    </SafeAreaView>
  );
}
