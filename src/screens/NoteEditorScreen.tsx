import { useState } from 'react';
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
import { AppIcon } from '../components/AppIcon';
import { RelatedRecordsSection } from '../components/RelatedRecordsSection';
import { usePreferences } from '../context/PreferencesContext';
import {
  formatEditedLabel,
  useNoteEditor,
} from '../logic/notes/useNoteEditor';
import { getNotesStyles } from '../styles/notes.styles';

export type NoteEditorScreenProps = {
  noteId?: string;
};

export function NoteEditorScreen({ noteId }: NoteEditorScreenProps) {
  const { palette, isDark, preferences } = usePreferences();
  const styles = getNotesStyles(palette, isDark, preferences.largeText);

  const {
    noteId: activeNoteId,
    isCreatingNew,
    title,
    setTitle,
    body,
    setBody,
    isPinned,
    lastEditedAt,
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

  const [isEditing, setIsEditing] = useState(isCreatingNew);

  if (isLoading) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.centerState}>
          <ActivityIndicator color={palette.primary} size="large" />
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

  const breadcrumbLabel = isCreatingNew
    ? 'New note'
    : isPinned
      ? 'Pinned note'
      : 'Note';

  const editedText = formatEditedLabel(lastEditedAt);
  const paragraphs = body
    .split(/\n\s*\n/)
    .map((block) => block.trim())
    .filter(Boolean);

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView
        style={styles.editorKeyboardWrap}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <View style={styles.editorTopBar}>
          <View style={styles.editorHeaderLeft}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Back to Notes"
              onPress={handleBack}
              style={styles.backIconButton}
            >
              <AppIcon name="arrow-left" color={palette.primary} size={20} />
            </Pressable>

            <View style={styles.breadcrumbRow}>
              <Text style={styles.breadcrumbParent}>Notes</Text>
              <AppIcon name="chevron-right" color={palette.muted} size={14} />
              <Text style={styles.breadcrumbCurrent} numberOfLines={1}>
                {breadcrumbLabel}
              </Text>
            </View>
          </View>

          <View style={styles.topBarActionGroup}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={isPinned ? 'Unpin note' : 'Pin note'}
              onPress={handleTogglePin}
              style={[
                styles.topBarIconBtn,
                isPinned && styles.topBarIconBtnActive,
              ]}
            >
              <AppIcon
                name="pin"
                color={isPinned ? palette.primary : palette.muted}
                size={18}
              />
            </Pressable>

            {isEditing ? (
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Finish editing note"
                onPress={() => setIsEditing(false)}
                style={styles.donePillButton}
              >
                <Text style={styles.donePillLabel}>Done</Text>
              </Pressable>
            ) : (
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Edit note"
                onPress={() => setIsEditing(true)}
                style={styles.topBarIconBtn}
              >
                <AppIcon name="pencil" color={palette.primary} size={18} />
              </Pressable>
            )}

            {hasSavedOnce ? (
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Delete note"
                onPress={handleDelete}
                style={styles.topBarIconBtn}
              >
                <AppIcon name="trash" color={palette.danger} size={18} />
              </Pressable>
            ) : null}
          </View>
        </View>

        <ScrollView
          contentContainerStyle={styles.editorScrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {errorMessage ? (
            <View style={styles.errorBanner} accessibilityRole="alert">
              <Text style={styles.errorBannerText}>{errorMessage}</Text>
            </View>
          ) : null}

          <View style={styles.readingCard}>
            {isEditing ? (
              <>
                <TextInput
                  accessibilityLabel="Note title"
                  onChangeText={setTitle}
                  placeholder="Note title"
                  placeholderTextColor={palette.muted}
                  returnKeyType="next"
                  style={styles.editorTitleInput}
                  value={title}
                />

                <View style={styles.readingMetaRow}>
                  <Text style={styles.readingMetaText}>
                    {isPinned ? `Pinned · ${editedText}` : editedText}
                  </Text>
                  <Text
                    accessibilityLiveRegion="polite"
                    style={styles.readingMetaText}
                  >
                    {saveStatusLabel}
                  </Text>
                </View>

                <View style={styles.readingDivider} />

                <TextInput
                  accessibilityLabel="Note body"
                  multiline
                  onChangeText={setBody}
                  placeholder="Write your note..."
                  placeholderTextColor={palette.muted}
                  style={styles.editorBodyInput}
                  value={body}
                />
              </>
            ) : (
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Tap to edit note"
                onPress={() => setIsEditing(true)}
              >
                <Text style={styles.readingTitle}>
                  {title.trim() || 'Untitled note'}
                </Text>

                <View style={styles.readingMetaRow}>
                  <Text style={styles.readingMetaText}>
                    {isPinned ? `Pinned · ${editedText}` : editedText}
                  </Text>
                </View>

                <View style={styles.readingDivider} />

                {paragraphs.length === 0 ? (
                  <Text style={styles.readingEmptyBody}>
                    Tap here to start writing...
                  </Text>
                ) : (
                  paragraphs.map((paragraph, index) => (
                    <Text
                      key={`${index}-${paragraph.slice(0, 12)}`}
                      style={
                        index === 0
                          ? styles.readingLeadParagraph
                          : styles.readingBodyParagraph
                      }
                    >
                      {paragraph}
                    </Text>
                  ))
                )}
              </Pressable>
            )}
          </View>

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
