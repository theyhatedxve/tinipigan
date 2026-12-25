import { Pressable, StyleSheet, View } from 'react-native';

import { FOLDER_COLOR_PALETTE } from '../logic/folders/folderLogic';
import type { useFolders } from '../logic/folders/useFolders';
import type { getFoldersStyles } from '../styles/folders.styles';
import { AppDialog } from './AppDialog';
import { AppIcon } from './AppIcon';

type FoldersVM = ReturnType<typeof useFolders>;
type FoldersStyles = ReturnType<typeof getFoldersStyles>;

export function FolderColorModal({
  vm,
  styles,
}: {
  vm: FoldersVM;
  styles: FoldersStyles;
  mutedColor: string;
}) {
  return (
    <AppDialog
      visible={vm.colorTarget !== null}
      onClose={() => vm.setColorTarget(null)}
      variant="sheet"
      title="Folder color"
      subtitle={vm.colorTarget?.name}
    >
      <View style={[styles.colorGrid, local.grid]}>
        {FOLDER_COLOR_PALETTE.map((hex) => {
          const selected = vm.colorTarget?.colorHex === hex;
          return (
            <Pressable
              key={hex}
              accessibilityRole="button"
              accessibilityLabel={`Select color ${hex}`}
              onPress={() => void vm.handleSelectColor(hex)}
              style={[
                styles.colorCircle,
                { backgroundColor: hex },
                selected && styles.colorCircleSelected,
              ]}
            >
              {selected ? <AppIcon name="check" size={16} color="#FFFFFF" /> : null}
            </Pressable>
          );
        })}
      </View>
    </AppDialog>
  );
}

const local = StyleSheet.create({
  grid: { paddingHorizontal: 18, paddingBottom: 18, paddingTop: 4 },
});
