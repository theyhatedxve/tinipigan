import { Pressable, Text, View } from 'react-native';
import type { NoteRecord } from '../logic/notes/noteRepository';
import { formatShortDate } from '../logic/utils/id';
import { notesStyles as styles } from '../styles/notes.styles';

export type NoteCardProps = {
  note: NoteRecord;
  onOpen: (id: string) => void;
  onTogglePin: (note: NoteRecord) => void;
  onDelete: (note: NoteRecord) => void;
};

export function NoteCard({
  note,
  onOpen,
  onTogglePin,
  onDelete,
}: NoteCardProps) {
  const displayTitle = note.title.trim() || 'Untitled note';
  const displayPreview = note.body.trim() || 'No content yet.';

  return (
    <View style={styles.card}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`Open note ${displayTitle}`}
        onPress={() => onOpen(note.id)}
        style={({ pressed }) => [
          styles.cardMainArea,
          pressed && styles.cardPressed,
        ]}
      >
        <View style={styles.cardTopRow}>
          {note.isPinned ? (
            <View style={styles.pinnedBadge}>
              <Text style={styles.pinnedBadgeText}>Pinned</Text>
            </View>
          ) : null}

          <Text style={styles.cardTitle} numberOfLines={1}>
            {displayTitle}
          </Text>
        </View>

        <Text style={styles.cardPreview} numberOfLines={2}>
          {displayPreview}
        </Text>

        <Text style={styles.cardDate}>
          Edited {formatShortDate(note.lastEditedAt)}
        </Text>
      </Pressable>

      <View style={styles.cardActionsColumn}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={
            note.isPinned ? `Unpin ${displayTitle}` : `Pin ${displayTitle}`
          }
          onPress={() => onTogglePin(note)}
          style={styles.iconActionButton}
        >
          <Text style={styles.pinActionText}>
            {note.isPinned ? 'Unpin' : 'Pin'}
          </Text>
        </Pressable>

        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Delete ${displayTitle}`}
          onPress={() => onDelete(note)}
          style={styles.iconActionButton}
        >
          <Text style={styles.deleteActionText}>✕</Text>
        </Pressable>
      </View>
    </View>
  );
}
