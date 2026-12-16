import { getInitial } from '../logic/vault/useVault';
import { Pressable, Text, View } from 'react-native';

import type { VaultProps } from '../screens/VaultScreen';
import { AppIcon } from './AppIcon';

export function VaultCredentials({ vault, styles, palette }: VaultProps) {
  return (
    <>
      {vault.filteredItems.length === 0 ? (
        <View style={styles.emptyCard}>
          <AppIcon name="key-round" color={palette.primary} size={28} />
          <Text style={styles.emptyTitle}>
            {vault.items.length === 0
              ? 'No credentials yet'
              : 'No matching credentials'}
          </Text>
          <Text style={styles.emptyBody}>
            {vault.items.length === 0
              ? 'Tap the + button to save your first encrypted login.'
              : 'Try another search term or clear your tag filter.'}
          </Text>
          {vault.items.length === 0 ? (
            <Pressable
              accessibilityRole="button"
              onPress={vault.openNewModal}
              style={({ pressed }) => [
                styles.primaryBtn,
                pressed && styles.pressed,
              ]}
            >
              <Text style={styles.primaryBtnText}>+ New credential</Text>
            </Pressable>
          ) : null}
        </View>
      ) : vault.viewMode === 'list' ? (
        vault.filteredItems.map((item) => (
          <View key={item.id} style={styles.listCard}>
            <Pressable
              accessibilityRole="button"
              onPress={() => vault.openPreview(item.id)}
              style={({ pressed }) => [
                styles.listCardTop,
                pressed && styles.pressed,
              ]}
            >
              <View style={styles.avatarTile}>
                <Text style={styles.avatarLetter}>
                  {getInitial(item.title)}
                </Text>
              </View>

              <View style={styles.cardTextWrap}>
                <Text style={styles.cardTitle} numberOfLines={1}>
                  {item.title}
                </Text>
                {item.username ? (
                  <Text style={styles.cardSubtitle} numberOfLines={1}>
                    {item.username}
                  </Text>
                ) : null}
                {item.notes ? (
                  <Text style={styles.cardNotesPreview} numberOfLines={1}>
                    {item.notes}
                  </Text>
                ) : null}
              </View>
            </Pressable>

            <View style={styles.cardBottomBar}>
              <Text style={styles.maskedDots}>••••••••••</Text>

              <View style={styles.iconActionsRow}>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={`Preview ${item.title}`}
                  onPress={() => vault.openPreview(item.id)}
                  style={styles.smallActionBtn}
                >
                  <AppIcon name="eye" color={palette.muted} size={17} />
                </Pressable>

                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={`Move ${item.title} to folder`}
                  onPress={() => vault.setMoveFolderItemId(item.id)}
                  style={styles.smallActionBtn}
                >
                  <AppIcon
                    name="folder-input"
                    color={item.folderId ? palette.primary : palette.muted}
                    size={17}
                  />
                </Pressable>

                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={
                    item.isFavorite ? 'Remove favorite' : 'Add favorite'
                  }
                  onPress={() => {
                    void vault.toggleVaultFavorite(item.id);
                  }}
                  style={[
                    styles.smallActionBtn,
                    item.isFavorite && styles.smallActionBtnActive,
                  ]}
                >
                  <AppIcon
                    name="favorites"
                    color={item.isFavorite ? palette.primary : palette.muted}
                    size={17}
                  />
                </Pressable>

                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={`Edit ${item.title}`}
                  onPress={() => vault.openPreview(item.id, 'edit')}
                  style={styles.smallActionBtn}
                >
                  <AppIcon name="pencil" color={palette.muted} size={16} />
                </Pressable>
              </View>
            </View>
          </View>
        ))
      ) : (
        <View style={styles.gridWrap}>
          {vault.filteredItems.map((item) => (
            <View key={item.id} style={styles.gridCard}>
              <Pressable
                accessibilityRole="button"
                onPress={() => vault.openPreview(item.id)}
                style={({ pressed }) => [
                  { gap: 8 },
                  pressed && styles.pressed,
                ]}
              >
                <View style={styles.gridTopRow}>
                  <View style={styles.avatarTile}>
                    <Text style={styles.avatarLetter}>
                      {getInitial(item.title)}
                    </Text>
                  </View>
                  {item.tags.length > 0 ? (
                    <Text style={styles.gridTagText} numberOfLines={2}>
                      {item.tags
                        .slice(0, 2)
                        .map((t) => `#${t}`)
                        .join(' ')}
                    </Text>
                  ) : null}
                </View>

                <View style={{ gap: 2 }}>
                  <Text style={styles.cardTitle} numberOfLines={1}>
                    {item.title}
                  </Text>
                  {item.username ? (
                    <Text style={styles.cardSubtitle} numberOfLines={1}>
                      {item.username}
                    </Text>
                  ) : null}
                  {item.notes ? (
                    <Text style={styles.cardNotesPreview} numberOfLines={2}>
                      {item.notes}
                    </Text>
                  ) : null}
                </View>
              </Pressable>

              <View style={styles.gridActionsRow}>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={`Preview ${item.title}`}
                  onPress={() => vault.openPreview(item.id)}
                  style={styles.smallActionBtn}
                >
                  <AppIcon name="eye" color={palette.muted} size={16} />
                </Pressable>

                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={`Move ${item.title} to folder`}
                  onPress={() => vault.setMoveFolderItemId(item.id)}
                  style={styles.smallActionBtn}
                >
                  <AppIcon
                    name="folder-input"
                    color={item.folderId ? palette.primary : palette.muted}
                    size={16}
                  />
                </Pressable>

                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Favorite"
                  onPress={() => {
                    void vault.toggleVaultFavorite(item.id);
                  }}
                  style={[
                    styles.smallActionBtn,
                    item.isFavorite && styles.smallActionBtnActive,
                  ]}
                >
                  <AppIcon
                    name="favorites"
                    color={item.isFavorite ? palette.primary : palette.muted}
                    size={16}
                  />
                </Pressable>

                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={`Edit ${item.title}`}
                  onPress={() => vault.openPreview(item.id, 'edit')}
                  style={styles.smallActionBtn}
                >
                  <AppIcon name="pencil" color={palette.muted} size={15} />
                </Pressable>
              </View>
            </View>
          ))}
        </View>
      )}
    </>
  );
}
