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
      <View
        style={[styles.cardIconTile, note.isFavorite && styles.cardIconTileFav]}
      >
        <AppIcon
          name={note.isFavorite ? 'favorites' : 'notes'}
          color={palette.primary}
          size={17}
        />
      </View>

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
        </View>

        {preview ? (
          <Text style={styles.cardPreview} numberOfLines={2}>
            {preview}
          </Text>
        ) : null}

        <View style={styles.cardMetaRow}>
          {note.folderName ? (
            <View style={styles.cardFolderPill}>
              <Text style={styles.cardFolderPillText} numberOfLines={1}>
                {note.folderName}
              </Text>
            </View>
          ) : null}
          <Text style={styles.cardMeta} numberOfLines={1}>
            {timestamp}
          </Text>
        </View>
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
