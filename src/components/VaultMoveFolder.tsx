import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import type { VaultProps } from '../screens/VaultScreen';
import { AppDialog } from './AppDialog';
import { AppIcon } from './AppIcon';

export function VaultMoveFolder({ vault, styles, palette }: VaultProps) {
  return (
    <AppDialog
      visible={Boolean(vault.moveFolderItem)}
      onClose={() => vault.setMoveFolderItemId(null)}
      variant="sheet"
      title="Move to folder"
      subtitle={vault.moveFolderItem?.title}
    >
      {vault.moveFolderItem ? (
        <ScrollView contentContainerStyle={local.body} showsVerticalScrollIndicator={false}>
          <View style={styles.detailGroup}>
            <Pressable
              accessibilityRole="button"
              onPress={() => { void vault.handleMoveToFolder(null); }}
              style={[
                styles.folderOptionRow,
                vault.moveFolderItem.folderId === null && styles.folderOptionRowActive,
              ]}
            >
              <View style={styles.folderOptionLeft}>
                <AppIcon
                  name="folders"
                  color={vault.moveFolderItem.folderId === null ? palette.primary : palette.muted}
                  size={18}
                />
                <Text
                  style={[
                    styles.folderOptionLabel,
                    vault.moveFolderItem.folderId === null && styles.folderOptionLabelActive,
                  ]}
                >
                  No folder
                </Text>
              </View>
              {vault.moveFolderItem.folderId === null ? (
                <AppIcon name="check" color={palette.primary} size={18} />
              ) : null}
            </Pressable>

            {vault.folders.map((folder) => {
              const selected = vault.moveFolderItem?.folderId === folder.id;
              return (
                <Pressable
                  key={folder.id}
                  accessibilityRole="button"
                  onPress={() => { void vault.handleMoveToFolder(folder.id); }}
                  style={[
                    styles.folderOptionRow,
                    styles.detailDivider,
                    selected && styles.folderOptionRowActive,
                  ]}
                >
                  <View style={styles.folderOptionLeft}>
                    <AppIcon name="folders" color={selected ? palette.primary : palette.muted} size={18} />
                    <Text style={[styles.folderOptionLabel, selected && styles.folderOptionLabelActive]}>
                      {folder.name}
                    </Text>
                  </View>
                  {selected ? <AppIcon name="check" color={palette.primary} size={18} /> : null}
                </Pressable>
              );
            })}
          </View>
        </ScrollView>
      ) : null}
    </AppDialog>
  );
}

const local = StyleSheet.create({
  body: { paddingHorizontal: 18, paddingBottom: 14 },
});
