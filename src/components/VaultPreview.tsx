import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';

import { getInitial } from '../logic/vault/useVault';
import type { VaultItemSummary } from '../logic/vault/vaultRepository';
import type { VaultProps } from '../screens/VaultScreen';
import { AppDialog } from './AppDialog';
import { AppIcon } from './AppIcon';
import { VaultDeleteDialog } from './VaultDeleteDialog';

export function VaultPreview({ vault, styles, palette }: VaultProps) {
  const [deleteTarget, setDeleteTarget] = useState<VaultItemSummary | null>(null);
  const item = vault.previewItem;
  const isPreviewRevealed = Boolean(item) && vault.revealed?.id === item?.id;

  return (
    <>
      <AppDialog
        visible={Boolean(item)}
        onClose={vault.closePreview}
        variant="sheet"
        title={item?.title}
        subtitle={item?.username || 'Encrypted login'}
        badge={
          item ? (
            <View style={[styles.avatarTile, item.isFavorite && styles.avatarTileFav]}>
              <Text style={[styles.avatarLetter, item.isFavorite && styles.avatarLetterFav]}>
                {getInitial(item.title)}
              </Text>
            </View>
          ) : null
        }
        footer={
          item && !vault.pendingAction ? (
            <>
              <Pressable
                accessibilityRole="button"
                onPress={() => vault.setMoveFolderItemId(item.id)}
                style={({ pressed }) => [styles.secondaryBtn, pressed && styles.pressed]}
              >
                <Text style={styles.secondaryBtnText}>Move</Text>
              </Pressable>
              <Pressable
                accessibilityRole="button"
                onPress={() => vault.openPreview(item.id, 'edit')}
                style={({ pressed }) => [styles.primaryBtn, pressed && styles.pressed]}
              >
                <Text style={styles.primaryBtnText}>Edit credential</Text>
              </Pressable>
            </>
          ) : null
        }
      >
        {item ? (
          <ScrollView contentContainerStyle={local.body} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
            {vault.pendingAction ? (
              <View style={styles.reauthWrap}>
                <View style={styles.reauthIconCircle}>
                  <AppIcon name="lock" color={palette.primary} size={20} />
                </View>
                <Text style={styles.reauthTitle}>Verify master password</Text>
                <Text style={styles.reauthSubtitle}>
                  {vault.pendingAction === 'edit'
                    ? 'Enter your master password to edit this login.'
                    : 'Enter your master password to reveal this secret.'}
                </Text>

                <TextInput
                  editable={!vault.verifying}
                  accessibilityLabel="Master password"
                  value={vault.reauthPassword}
                  onChangeText={vault.setReauthPassword}
                  placeholder="Master password"
                  placeholderTextColor={palette.muted}
                  secureTextEntry
                  autoCapitalize="none"
                  autoCorrect={false}
                  autoFocus
                  style={[styles.modalInput, local.fullWidth]}
                />

                {vault.authError ? (
                  <Text accessibilityRole="alert" style={styles.error}>{vault.authError}</Text>
                ) : null}

                <View style={local.reauthActions}>
                  <Pressable accessibilityRole="button" onPress={vault.resetAccess} style={styles.secondaryBtn}>
                    <Text style={styles.secondaryBtnText}>Cancel</Text>
                  </Pressable>
                  <Pressable
                    accessibilityRole="button"
                    disabled={vault.verifying || vault.busy || !vault.reauthPassword}
                    onPress={() => { void vault.confirmAccess(); }}
                    style={({ pressed }) => [
                      styles.primaryBtn,
                      pressed && styles.pressed,
                      (vault.verifying || vault.busy || !vault.reauthPassword) && styles.disabled,
                    ]}
                  >
                    <Text style={styles.primaryBtnText}>Verify</Text>
                  </Pressable>
                </View>
              </View>
            ) : (
              <>
                <View style={styles.detailGroup}>
                  <View style={styles.detailRow}>
                    <Text style={styles.detailLabel}>Username or email</Text>
                    <Text selectable style={styles.detailValue}>{item.username || '—'}</Text>
                  </View>

                  <View style={[styles.detailRow, styles.detailDivider]}>
                    <View style={styles.detailRowInline}>
                      <View style={local.secretCol}>
                        <Text style={styles.detailLabel}>Password</Text>
                        <Text selectable style={styles.secretValue}>
                          {isPreviewRevealed ? vault.revealed?.payload.secret : '••••••••••'}
                        </Text>
                      </View>
                      <Pressable
                        accessibilityRole="button"
                        onPress={() => isPreviewRevealed ? vault.resetAccess() : vault.openPreview(item.id, 'reveal')}
                        style={({ pressed }) => [styles.inlineRevealBtn, pressed && styles.pressed]}
                      >
                        <Text style={styles.inlineRevealText}>{isPreviewRevealed ? 'Hide' : 'Reveal'}</Text>
                      </Pressable>
                    </View>
                  </View>

                  {item.url ? (
                    <View style={[styles.detailRow, styles.detailDivider]}>
                      <Text style={styles.detailLabel}>Website</Text>
                      <Text selectable style={styles.detailValue}>{item.url}</Text>
                    </View>
                  ) : null}

                  <View style={[styles.detailRow, styles.detailDivider]}>
                    <Text style={styles.detailLabel}>Folder</Text>
                    <Text style={styles.detailValue}>{vault.getFolderName(item.folderId)}</Text>
                  </View>

                  {item.tags.length > 0 ? (
                    <View style={[styles.detailRow, styles.detailDivider]}>
                      <Text style={styles.detailLabel}>Tags</Text>
                      <Text style={styles.detailValue}>{item.tags.map((t) => `#${t}`).join('  ')}</Text>
                    </View>
                  ) : null}
                </View>

                {item.notes ? (
                  <View style={styles.fieldGroup}>
                    <Text style={styles.fieldLabel}>Notes</Text>
                    <View style={styles.previewNotesBox}>
                      <Text selectable style={styles.previewNotesText}>{item.notes}</Text>
                    </View>
                  </View>
                ) : null}

                <Pressable
                  accessibilityRole="button"
                  onPress={() => setDeleteTarget(item)}
                  style={({ pressed }) => [styles.dangerRowBtn, pressed && styles.pressed]}
                >
                  <Text style={styles.dangerTextLabel}>Delete credential</Text>
                </Pressable>
              </>
            )}
          </ScrollView>
        ) : null}
      </AppDialog>

      <VaultDeleteDialog
        item={deleteTarget}
        styles={styles}
        dangerColor={palette.danger}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={(id) => {
          setDeleteTarget(null);
          void vault.removeItem(id);
        }}
      />
    </>
  );
}

const local = StyleSheet.create({
  body: { paddingHorizontal: 18, paddingBottom: 16, gap: 14 },
  fullWidth: { width: '100%' },
  secretCol: { flex: 1, gap: 3 },
  reauthActions: { flexDirection: 'row', gap: 10, width: '100%', marginTop: 4 },
});
