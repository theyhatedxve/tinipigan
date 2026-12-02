import { Pressable, Text, View } from 'react-native';

import { AppIcon } from './AppIcon';
import { usePreferences } from '../context/PreferencesContext';
import type { FolderSummary } from '../logic/folders/folderLogic';
import { getFoldersStyles } from '../styles/folders.styles';

export type FolderCardProps = {
  folder: FolderSummary;
  onOpen: (id: string) => void;
  onDelete?: (folder: FolderSummary) => void;
};

export function FolderCard({ folder, onOpen }: FolderCardProps) {
  const { palette, isDark, preferences } = usePreferences();
  const styles = getFoldersStyles(palette, isDark, preferences.largeText);

  const itemText =
    folder.itemCount === 1 ? '1 item' : `${folder.itemCount} items`;
  const childText =
    folder.childFolderCount > 0
      ? ` · ${folder.childFolderCount} subfolder${folder.childFolderCount === 1 ? '' : 's'}`
      : '';
  const parentText = folder.parentFolderName
    ? `In ${folder.parentFolderName} · `
    : '';
  const metaLabel = `${parentText}${itemText}${childText}`;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`Open folder ${folder.name}. ${metaLabel}`}
      onPress={() => onOpen(folder.id)}
      style={({ pressed }) => [styles.card, pressed && styles.cardPressed]}
    >
      <View style={styles.folderIconBox}>
        <AppIcon name="folders" color={palette.primary} size={20} />
      </View>

      <View style={styles.cardTextWrap}>
        <Text style={styles.cardTitle} numberOfLines={1}>
          {folder.name}
        </Text>
        <Text style={styles.cardMetaText} numberOfLines={1}>
          {metaLabel}
        </Text>
      </View>

      <AppIcon name="chevron-right" color={palette.muted} size={18} />
    </Pressable>
  );
}
