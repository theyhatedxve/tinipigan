import { Modal, Pressable, ScrollView, Text, View } from 'react-native';

import { usePreferences } from '../context/PreferencesContext';
import type { NoteRecord } from '../logic/notes/noteRepository';
import type { getNotesStyles } from '../styles/notes.styles';
import { AppIcon } from './AppIcon';

type NotesStyles = ReturnType<typeof getNotesStyles>;
type FolderItem = { id: string; name: string };

export type NoteActionModalsProps = {
  menuNote: NoteRecord | null;
  moveNote: NoteRecord | null;
  folders: FolderItem[];
  styles: NotesStyles;
  onCloseMenu: () => void;
  onStartMove: (note: NoteRecord) => void;
  onToggleFavorite: (note: NoteRecord) => void;
  onDuplicate: (note: NoteRecord) => void;
  onRequestDelete: (note: NoteRecord) => void;
  onCloseMove: () => void;
  onMoveToFolder: (noteId: string, folderId: string | null) => void;
};

export function NoteActionModals({
  menuNote,
  moveNote,
  folders,
  styles,
  onCloseMenu,
  onStartMove,
  onToggleFavorite,
  onDuplicate,
  onRequestDelete,
  onCloseMove,
  onMoveToFolder,
}: NoteActionModalsProps) {
  const { palette } = usePreferences();

  return (
    <>
      <Modal
        visible={Boolean(menuNote)}
        transparent
        animationType="fade"
        onRequestClose={onCloseMenu}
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
                  onPress={onCloseMenu}
                  style={styles.moreIconBtn}
                >
                  <AppIcon name="x" color={palette.muted} size={18} />
                </Pressable>
              </View>

              <View style={styles.modalBody}>
                <Pressable
                  accessibilityRole="button"
                  onPress={() => {
                    onCloseMenu();
                    onStartMove(menuNote);
                  }}
                  style={styles.menuActionRow}
                >
                  <AppIcon name="folders" color={palette.primary} size={18} />
                  <Text style={styles.menuActionText}>Move to folder</Text>
                </Pressable>

                <Pressable
                  accessibilityRole="button"
                  onPress={() => {
                    onCloseMenu();
                    onToggleFavorite(menuNote);
                  }}
                  style={[styles.menuActionRow, styles.cardDivider]}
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
                    onCloseMenu();
                    onDuplicate(menuNote);
                  }}
                  style={[styles.menuActionRow, styles.cardDivider]}
                >
                  <AppIcon name="copy" color={palette.primary} size={18} />
                  <Text style={styles.menuActionText}>Duplicate</Text>
                </Pressable>

                <Pressable
                  accessibilityRole="button"
                  onPress={() => {
                    onCloseMenu();
                    onRequestDelete(menuNote);
                  }}
                  style={[styles.menuActionRow, styles.cardDivider]}
                >
                  <AppIcon name="trash" color={palette.danger} size={18} />
                  <Text style={styles.menuActionTextDanger}>Delete note</Text>
                </Pressable>
              </View>
            </View>
          ) : null}
        </View>
      </Modal>

      <Modal
        visible={Boolean(moveNote)}
        transparent
        animationType="fade"
        onRequestClose={onCloseMove}
      >
        <View style={styles.modalOverlay}>
          {moveNote ? (
            <View style={styles.modalCard}>
              <View style={styles.modalHeader}>
                <Text style={styles.modalTitle}>Move to folder</Text>
                <Pressable
                  accessibilityRole="button"
                  onPress={onCloseMove}
                  style={styles.moreIconBtn}
                >
                  <AppIcon name="x" color={palette.muted} size={18} />
                </Pressable>
              </View>

              <ScrollView contentContainerStyle={styles.modalBody}>
                <Pressable
                  accessibilityRole="button"
                  onPress={() => {
                    onCloseMove();
                    onMoveToFolder(moveNote.id, null);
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
                        onCloseMove();
                        onMoveToFolder(moveNote.id, folder.id);
                      }}
                      style={[
                        styles.menuActionRow,
                        styles.cardDivider,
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
    </>
  );
}
