import { getInitial } from '../logic/vault/useVault';
import type { VaultItemSummary } from '../logic/vault/vaultRepository';
import { Alert, Modal, Pressable, ScrollView, Text, TextInput, View } from 'react-native';

import type { VaultProps } from '../screens/VaultScreen';
import { AppIcon } from './AppIcon';

export function VaultPreview({ vault, styles, palette }: VaultProps) {
  function confirmDelete(item: VaultItemSummary) {
    Alert.alert(
      `Delete ${item.title}?`,
      'This removes the credential from your local vault.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => {
            void vault.removeItem(item.id);
          },
        },
      ]
    );
  }

  const isPreviewRevealed =
    Boolean(vault.previewItem) &&
    vault.revealed?.id === vault.previewItem?.id;

  return (
    <Modal
      visible={Boolean(vault.previewItem)}
      transparent
      animationType="fade"
      onRequestClose={vault.closePreview}
    >
      <View style={styles.modalOverlay}>
        {vault.previewItem ? (
          <View style={styles.modalCard}>
            <View style={styles.modalHeader}>
              <View style={styles.modalTitleWrap}>
                <Text style={styles.modalTitle} numberOfLines={1}>
                  {vault.previewItem.title}
                </Text>
              </View>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Close preview"
                onPress={vault.closePreview}
                style={styles.smallActionBtn}
              >
                <AppIcon name="x" color={palette.muted} size={18} />
              </Pressable>
            </View>

            <ScrollView contentContainerStyle={styles.modalBody} keyboardShouldPersistTaps="handled">
              {vault.pendingAction ? (
                <View style={styles.reauthBox}>
                  <Text style={styles.fieldEyebrow}>
                    {vault.pendingAction === 'edit'
                      ? 'VERIFY MASTER PASSWORD TO EDIT'
                      : 'VERIFY MASTER PASSWORD TO REVEAL'}
                  </Text>
                  <TextInput
                    editable={!vault.verifying}
                    accessibilityLabel="Master password"
                    value={vault.reauthPassword}
                    onChangeText={vault.setReauthPassword}
                    placeholder="Enter master password"
                    placeholderTextColor={palette.muted}
                    secureTextEntry
                    autoCapitalize="none"
                    autoCorrect={false}
                    style={styles.modalInput}
                  />
                  {vault.authError ? (
                    <Text accessibilityRole="alert" style={styles.error}>
                      {vault.authError}
                    </Text>
                  ) : null}
                  <View style={{ flexDirection: 'row', gap: 8 }}>
                    <Pressable
                      accessibilityRole="button"
                      onPress={vault.resetAccess}
                      style={styles.secondaryBtn}
                    >
                      <Text style={styles.secondaryBtnText}>Cancel</Text>
                    </Pressable>
                    <Pressable
                      accessibilityRole="button"
                      disabled={vault.verifying || vault.busy || !vault.reauthPassword}
                      onPress={() => {
                        void vault.confirmAccess();
                      }}
                      style={styles.primaryBtn}
                    >
                      <Text style={styles.primaryBtnText}>Verify</Text>
                    </Pressable>
                  </View>
                </View>
              ) : (
                <>
                  <View style={styles.previewProfileRow}>
                    <View style={styles.avatarTile}>
                      <Text style={styles.avatarLetter}>
                        {getInitial(vault.previewItem.title)}
                      </Text>
                    </View>
                    <Text style={styles.cardSubtitle} numberOfLines={1}>
                      {vault.previewItem.username || 'Encrypted record'}
                    </Text>
                  </View>

                  <View style={styles.previewGrid}>
                    <View style={styles.previewCell}>
                      <Text style={styles.fieldEyebrow}>USERNAME / EMAIL</Text>
                      <Text selectable style={styles.previewValue}>
                        {vault.previewItem.username || '—'}
                      </Text>
                    </View>

                    <View style={styles.previewCell}>
                      <Text style={styles.fieldEyebrow}>WEBSITE</Text>
                      <Text selectable style={styles.previewValue}>
                        {vault.previewItem.url || '—'}
                      </Text>
                    </View>

                    <View style={styles.previewCell}>
                      <Text style={styles.fieldEyebrow}>PASSWORD</Text>
                      <Text selectable style={styles.previewValue}>
                        {isPreviewRevealed
                          ? vault.revealed?.payload.secret
                          : '••••••••••'}
                      </Text>
                    </View>

                    <View style={styles.previewCell}>
                      <Text style={styles.fieldEyebrow}>TAGS</Text>
                      <Text style={styles.previewValue}>
                        {vault.previewItem.tags.length > 0
                          ? vault.previewItem.tags.map((t) => `#${t}`).join(', ')
                          : '—'}
                      </Text>
                    </View>

                    <View style={styles.previewCell}>
                      <Text style={styles.fieldEyebrow}>FOLDER</Text>
                      <Text style={styles.previewValue}>
                        {vault.getFolderName(vault.previewItem.folderId)}
                      </Text>
                    </View>
                  </View>

                  {vault.previewItem.notes ? (
                    <View style={styles.fieldGroup}>
                      <Text style={styles.fieldEyebrow}>NOTES</Text>
                      <View style={styles.previewNotesBox}>
                        <Text selectable style={styles.previewNotesText}>
                          {vault.previewItem.notes}
                        </Text>
                      </View>
                    </View>
                  ) : null}
                </>
              )}
            </ScrollView>

            {!vault.pendingAction ? (
              <View style={styles.modalFooter}>
                <Pressable
                  accessibilityRole="button"
                  onPress={() => {
                    if (vault.previewItem) confirmDelete(vault.previewItem);
                  }}
                  style={styles.dangerTextBtn}
                >
                  <Text style={styles.dangerTextLabel}>Delete</Text>
                </Pressable>

                <Pressable
                  accessibilityRole="button"
                  onPress={() => {
                    if (!vault.previewItem) return;
                    if (isPreviewRevealed) {
                      vault.resetAccess();
                    } else {
                      vault.openPreview(vault.previewItem.id, 'reveal');
                    }
                  }}
                  style={styles.secondaryBtn}
                >
                  <Text style={styles.secondaryBtnText}>
                    {isPreviewRevealed ? 'Hide' : 'Reveal'}
                  </Text>
                </Pressable>

                <Pressable
                  accessibilityRole="button"
                  onPress={() => {
                    if (!vault.previewItem) return;
                    vault.openPreview(vault.previewItem.id, 'edit');
                  }}
                  style={styles.primaryBtn}
                >
                  <Text style={styles.primaryBtnText}>Edit</Text>
                </Pressable>
              </View>
            ) : null}
          </View>
        ) : null}
      </View>
    </Modal>
  );
}
