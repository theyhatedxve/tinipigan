import { Pressable, Text, View } from 'react-native';

import { AppIcon } from './AppIcon';
import { usePreferences } from '../context/PreferencesContext';
import type { NoteRecord } from '../logic/notes/noteRepository';
import { formatNoteTimestamp } from '../logic/notes/useNoteEditor';
import { getNotesStyles } from '../styles/notes.styles';

export type NoteCardProps = {
  note: NoteRecord;
  onOpen: (id: string) => void;
  onOpenMenu?: (note: NoteRecord) => void;
};

export function NoteCard({ note, onOpen, onOpenMenu }: NoteCardProps) {
  const { palette, isDark, preferences } = usePreferences();
  const styles = getNotesStyles(palette, isDark, preferences.largeText);

  const displayTitle = note.title.trim() || 'Untitled note';
  const preview = note.body
    .replace(/[#*_~`>-]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
  const timestamp = formatNoteTimestamp(note.lastEditedAt);
  const metaText = note.folderName
    ? `${timestamp} · ${note.folderName}`
    : timestamp;

  return (
    <View style={styles.card}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`Open note ${displayTitle}. ${metaText}`}
        onPress={() => onOpen(note.id)}
        style={({ pressed }) => [
          styles.cardMain,
          pressed && styles.cardPressed,
        ]}
      >
        <View style={styles.cardTitleRow}>
          <Text style={styles.cardTitle} numberOfLines={1}>
            {displayTitle}
          </Text>
          {note.isFavorite ? (
            <AppIcon name="favorites" color={palette.primary} size={14} />
          ) : null}
        </View>

        {preview ? (
          <Text style={styles.cardPreview} numberOfLines={1}>
            {preview}
          </Text>
        ) : null}

        <Text style={styles.cardMeta} numberOfLines={1}>
          {metaText}
        </Text>
      </Pressable>

      {onOpenMenu ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Actions for ${displayTitle}`}
          onPress={() => onOpenMenu(note)}
          style={styles.moreIconBtn}
        >
          <AppIcon name="more-vertical" color={palette.muted} size={17} />
        </Pressable>
      ) : null}
    </View>
  );
}
