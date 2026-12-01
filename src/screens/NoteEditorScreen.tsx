import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AppButton } from '../components/AppButton';
import { RelatedRecordsSection } from '../components/RelatedRecordsSection';
import { useNoteEditor } from '../logic/notes/useNoteEditor';
import { notesStyles as styles } from '../styles/notes.styles';
import { colors } from '../styles/theme';

export type NoteEditorScreenProps = {
  noteId?: string;
};

export function NoteEditorScreen({ noteId }: NoteEditorScreenProps) {
  const {
    noteId: activeNoteId,
    title,
    setTitle,
    body,
    setBody,
    isPinned,
    isLoading,
    notFound,
    hasSavedOnce,
    saveStatusLabel,
    errorMessage,
    handleBack,
    handleTogglePin,
    handleDelete,
    goBackToList,
  } = useNoteEditor(noteId);

  if (isLoading) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.centerState}>
          <ActivityIndicator color={colors.primary} size="large" />
        </View>
      </SafeAreaView>
    );
  }

  if (notFound) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.centerState}>
          <Text style={styles.emptyTitle}>Note not found</Text>
          <Text style={styles.emptyMessage}>
            This note may have been deleted.
          </Text>
          <View style={styles.headerRow}>
            <AppButton title="Back to Notes" onPress={goBackToList} />
          </View>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView
        style={styles.editorKeyboardWrap}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <View style={styles.editorTopBar}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Save and go back"
            onPress={handleBack}
            style={styles.topBarButton}
          >
            <Text style={styles.topBarBackLabel}>← Back</Text>
          </Pressable>

          <Text accessibilityLiveRegion="polite" style={styles.saveStatusText}>
            {saveStatusLabel}
          </Text>

          <View style={styles.topBarActionGroup}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={isPinned ? 'Unpin note' : 'Pin note'}
              onPress={handleTogglePin}
              style={[
                styles.topBarButton,
                isPinned && styles.topBarButtonActive,
              ]}
            >
              <Text style={styles.pinActionText}>
                {isPinned ? 'Pinned' : 'Pin'}
              </Text>
            </Pressable>

            {hasSavedOnce ? (
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Delete note"
                onPress={handleDelete}
                style={styles.topBarButton}
              >
                <Text style={styles.deleteActionText}>Delete</Text>
              </Pressable>
            ) : null}
          </View>
        </View>

        <ScrollView
          contentContainerStyle={styles.editorScrollContent}
          keyboardShouldPersistTaps="handled"
        >
          {errorMessage ? (
            <View style={styles.errorBanner} accessibilityRole="alert">
              <Text style={styles.errorBannerText}>{errorMessage}</Text>
            </View>
          ) : null}

          <TextInput
            accessibilityLabel="Note title"
            onChangeText={setTitle}
            placeholder="Note title"
            placeholderTextColor={colors.muted}
            returnKeyType="next"
            style={styles.editorTitleInput}
            value={title}
          />

          <TextInput
            accessibilityLabel="Note body"
            multiline
            onChangeText={setBody}
            placeholder="Write your note in plain text or Markdown..."
            placeholderTextColor={colors.muted}
            style={styles.editorBodyInput}
            value={body}
          />

          <RelatedRecordsSection
            recordType="note"
            recordId={activeNoteId}
            enabled={hasSavedOnce}
          />
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
