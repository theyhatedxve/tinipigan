import { Pressable, Text, View } from 'react-native';
import type { FolderSummary } from '../logic/folders/folderLogic';
import { foldersStyles as styles } from '../styles/folders.styles';

export type FolderCardProps = {
  folder: FolderSummary;
  onOpen: (id: string) => void;
  onDelete: (folder: FolderSummary) => void;
};

export function FolderCard({ folder, onOpen, onDelete }: FolderCardProps) {
  const itemText =
    folder.itemCount === 1 ? '1 item' : `${folder.itemCount} items`;
  const childText =
    folder.childFolderCount > 0
      ? ` · ${folder.childFolderCount} subfolder${folder.childFolderCount === 1 ? '' : 's'}`
      : '';
  const parentText = folder.parentFolderName
    ? `In ${folder.parentFolderName} · `
    : '';

  return (
    <View style={styles.card}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`Open folder ${folder.name}. ${parentText}${itemText}${childText}`}
        onPress={() => onOpen(folder.id)}
        style={({ pressed }) => [
          styles.cardMainArea,
          pressed && styles.cardPressed,
        ]}
      >
        <View style={styles.folderIconBox}>
          <Text style={styles.folderIconText}>▤</Text>
        </View>

        <View style={styles.cardTextWrap}>
          <Text style={styles.cardTitle} numberOfLines={1}>
            {folder.name}
          </Text>
          <Text style={styles.cardMetaText} numberOfLines={1}>
            {parentText}
            {itemText}
            {childText}
          </Text>
        </View>
      </Pressable>

      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`Delete folder ${folder.name}`}
        onPress={() => onDelete(folder)}
        style={styles.deleteButton}
      >
        <Text style={styles.deleteText}>✕</Text>
      </Pressable>
    </View>
  );
}
