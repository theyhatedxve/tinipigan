import { Pressable, Text, View } from 'react-native';

import { AppIcon } from './AppIcon';
import { usePreferences } from '../context/PreferencesContext';
import type { NoteRecord } from '../logic/notes/noteRepository';
import { formatEditedLabel } from '../logic/notes/useNoteEditor';
import { getNotesStyles } from '../styles/notes.styles';

export type NoteCardProps = {
  note: NoteRecord;
  onOpen: (id: string) => void;
  onTogglePin?: (note: NoteRecord) => void;
  onDelete?: (note: NoteRecord) => void;
};

export function NoteCard({ note, onOpen }: NoteCardProps) {
  const { palette, isDark, preferences } = usePreferences();
  const styles = getNotesStyles(palette, isDark, preferences.largeText);

  const displayTitle = note.title.trim() || 'Untitled note';
  const editedLabel = formatEditedLabel(note.lastEditedAt);

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`Open note ${displayTitle}. ${editedLabel}`}
      onPress={() => onOpen(note.id)}
      style={({ pressed }) => [styles.card, pressed && styles.cardPressed]}
    >
      <View style={styles.cardIconTile}>
        <AppIcon
          name={note.isPinned ? 'pin' : 'notes'}
          color={palette.primary}
          size={20}
        />
      </View>

      <View style={styles.cardTextWrap}>
        <Text style={styles.cardTitle} numberOfLines={1}>
          {displayTitle}
        </Text>
        <Text style={styles.cardMeta} numberOfLines={1}>
          {editedLabel}
        </Text>
      </View>

      <AppIcon name="chevron-right" color={palette.muted} size={18} />
    </Pressable>
  );
}
