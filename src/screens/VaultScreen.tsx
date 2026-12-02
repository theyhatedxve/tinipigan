import { useState } from 'react';
import { router } from 'expo-router';
import {
  ActivityIndicator,
  Alert,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
  type TextInputProps,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AppIcon } from '../components/AppIcon';
import { useAuth } from '../context/AuthContext';
import { usePreferences } from '../context/PreferencesContext';
import { useVault } from '../logic/vault/useVault';
import type { VaultItemType } from '../logic/vault/vaultCrypto';
import { getVaultStyles } from '../styles/vault.styles';

type Styles = ReturnType<typeof getVaultStyles>;

const ITEM_TYPES: { id: VaultItemType; name: string }[] = [
  { id: 'login', name: 'Login' },
  { id: 'secure_note', name: 'Secure note' },
  { id: 'card', name: 'Card' },
  { id: 'other', name: 'Other' },
];

const LENGTH_CHOICES = [12, 16, 20, 24, 32] as const;

function getTypeLabel(type: VaultItemType): string {
  return ITEM_TYPES.find((item) => item.id === type)?.name ?? 'Record';
}

function getHiddenStatusLabel(type: VaultItemType): string {
  if (type === 'secure_note') return 'Contents hidden';
  return 'Password hidden';
}

function Button({
  styles,
  title,
  onPress,
  disabled = false,
  primary = false,
}: {
  styles: Styles;
  title: string;
  onPress: () => void;
  disabled?: boolean;
  primary?: boolean;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        primary ? styles.primary : styles.action,
        pressed && styles.pressed,
        disabled && styles.disabled,
      ]}
    >
      <Text style={primary ? styles.primaryLabel : styles.actionLabel}>
        {title}
      </Text>
    </Pressable>
  );
}

function Field({
  styles,
  label,
  ...props
}: TextInputProps & { styles: Styles; label: string }) {
  return (
    <View style={styles.field}>
      <Text style={styles.label}>{label}</Text>
      <TextInput accessibilityLabel={label} style={styles.input} {...props} />
    </View>
  );
}

export function VaultScreen() {
  const { status } = useAuth();
  return status === 'unlocked' ? <UnlockedVaultScreen /> : null;
}

function UnlockedVaultScreen() {
  const vault = useVault();
  const { palette, isDark, preferences } = usePreferences();
  const styles = getVaultStyles(palette, preferences.largeText, isDark);

  const [selectedItemId, setSelectedItemId] = useState<string | null>(null);
  const [showReauthPassword, setShowReauthPassword] = useState(false);
  const [showNewRecord, setShowNewRecord] = useState(false);
  const [showGenerator, setShowGenerator] = useState(false);

  const selectedItem = selectedItemId
    ? vault.items.find((item) => item.id === selectedItemId) ?? null
    : null;

  function goBack() {
    if (router.canGoBack()) router.back();
    else router.replace('/(tabs)');
  }

  // 1. Dedicated "Verify identity" screen (matching Verify identity.jpg)
  if (vault.pendingRevealId) {
    const target =
      vault.items.find((item) => item.id === vault.pendingRevealId) ??
      selectedItem;

    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.header}>
          <View style={styles.headerLeft}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Cancel verification"
              disabled={vault.busy}
              onPress={() => {
                setShowReauthPassword(false);
                vault.cancelReveal();
              }}
              style={styles.backIconButton}
            >
              <AppIcon name="arrow-left" color={palette.primary} size={20} />
            </Pressable>
            <Text accessibilityRole="header" style={styles.title}>
              Verify identity
            </Text>
          </View>
        </View>

        <ScrollView
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {target ? (
            <Text style={styles.subHeaderText}>{target.title}</Text>
          ) : null}

          <View style={styles.noticeCard}>
            <View style={styles.noticeHeaderRow}>
              <AppIcon name="lock" color={palette.primary} size={18} />
              <Text style={styles.noticeTitle}>Protected record</Text>
            </View>
            <Text style={styles.noticeBody}>
              Enter your master password to reveal this secret.
            </Text>
          </View>

          {vault.error ? (
            <Text accessibilityRole="alert" style={styles.error}>
              {vault.error}
            </Text>
          ) : null}

          <View style={styles.field}>
            <Text style={styles.label}>Master password</Text>
            <View style={styles.passwordInputWrap}>
              <TextInput
                accessibilityLabel="Master password"
                value={vault.reauthPassword}
                onChangeText={vault.setReauthPassword}
                placeholder="Enter master password"
                placeholderTextColor={palette.muted}
                secureTextEntry={!showReauthPassword}
                autoCapitalize="none"
                autoCorrect={false}
                editable={!vault.busy}
                onSubmitEditing={() => {
                  void vault.confirmReveal();
                }}
                returnKeyType="done"
                style={styles.passwordInputField}
              />
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={
                  showReauthPassword ? 'Hide password' : 'Show password'
                }
                onPress={() => setShowReauthPassword((visible) => !visible)}
                style={styles.eyeButton}
              >
                <AppIcon
                  name={showReauthPassword ? 'eye-off' : 'eye'}
                  color={palette.muted}
                  size={20}
                />
              </Pressable>
            </View>
          </View>
        </ScrollView>

        <View style={styles.footerBar}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Verify and reveal"
            disabled={vault.busy || !vault.reauthPassword}
            onPress={() => {
              setShowReauthPassword(false);
              void vault.confirmReveal();
            }}
            style={({ pressed }) => [
              styles.ctaButton,
              pressed && styles.pressed,
              (vault.busy || !vault.reauthPassword) && styles.disabled,
            ]}
          >
            <Text style={styles.ctaButtonLabel}>
              {vault.busy ? 'Verifying…' : 'Verify and reveal'}
            </Text>
          </Pressable>

          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Cancel"
            disabled={vault.busy}
            onPress={() => {
              setShowReauthPassword(false);
              vault.cancelReveal();
            }}
            style={({ pressed }) => [
              styles.secondaryFullButton,
              pressed && styles.pressed,
            ]}
          >
            <Text style={styles.secondaryFullLabel}>Cancel</Text>
          </Pressable>
        </View>
      </SafeAreaView>
    );
  }

  // 2. Dedicated "Record Revealed" screen (matching Example secret revealed.jpg)
  if (vault.revealed) {
    const revealedItem =
      vault.items.find((item) => item.id === vault.revealed?.id) ??
      selectedItem;
    const typeLabel = revealedItem ? getTypeLabel(revealedItem.itemType) : 'Record';

    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.header}>
          <View style={styles.headerLeft}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Hide secret and go back"
              onPress={() => {
                vault.cancelReveal();
              }}
              style={styles.backIconButton}
            >
              <AppIcon name="arrow-left" color={palette.primary} size={20} />
            </Pressable>
            <Text
              accessibilityRole="header"
              style={styles.title}
              numberOfLines={1}
            >
              {vault.revealed.title}
            </Text>
          </View>
        </View>

        <ScrollView
          contentContainerStyle={styles.content}
          showsVerticalScrollIndicator={false}
        >
          <Text style={styles.subHeaderText}>{typeLabel}</Text>

          <View style={styles.detailCard}>
            {vault.revealed.payload.username ? (
              <View style={styles.detailRow}>
                <Text style={styles.detailLabel}>Username</Text>
                <Text selectable style={styles.detailValue}>
                  {vault.revealed.payload.username}
                </Text>
              </View>
            ) : null}

            <View style={styles.secretBlock}>
              <Text style={styles.secretFieldLabel}>
                {revealedItem?.itemType === 'secure_note'
                  ? 'Contents'
                  : 'Password'}
              </Text>
              <Text selectable style={styles.secretValue}>
                {vault.revealed.payload.secret}
              </Text>
            </View>

            {vault.revealed.payload.notes ? (
              <View style={styles.secretBlock}>
                <Text style={styles.secretFieldLabel}>Notes</Text>
                <Text selectable style={styles.muted}>
                  {vault.revealed.payload.notes}
                </Text>
              </View>
            ) : null}
          </View>

          <View style={styles.noticeCard}>
            <View style={styles.noticeHeaderRow}>
              <AppIcon name="lock" color={palette.primary} size={18} />
              <Text style={styles.noticeTitle}>Password visible</Text>
            </View>
            <Text style={styles.noticeBody}>
              Hide it when you&apos;re finished. Locking Tinipigan hides it
              automatically.
            </Text>
          </View>
        </ScrollView>

        <View style={styles.footerBar}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Hide password"
            onPress={vault.cancelReveal}
            style={({ pressed }) => [
              styles.ctaButton,
              pressed && styles.pressed,
            ]}
          >
            <Text style={styles.ctaButtonLabel}>Hide password</Text>
          </Pressable>
        </View>
      </SafeAreaView>
    );
  }

  // 3. Dedicated "Record Hidden" detail screen (matching Record hidden.jpg)
  if (selectedItem) {
    const typeLabel = getTypeLabel(selectedItem.itemType);

    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.header}>
          <View style={styles.headerLeft}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Back to Vault"
              onPress={() => setSelectedItemId(null)}
              style={styles.backIconButton}
            >
              <AppIcon name="arrow-left" color={palette.primary} size={20} />
            </Pressable>
            <Text
              accessibilityRole="header"
              style={styles.title}
              numberOfLines={1}
            >
              {selectedItem.title}
            </Text>
          </View>

          <View style={styles.headerRight}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={
                selectedItem.isFavorite
                  ? 'Remove from favorites'
                  : 'Add to favorites'
              }
              disabled={vault.busy}
              onPress={() => {
                void vault.toggleVaultFavorite(selectedItem.id);
              }}
              style={[
                styles.topIconBtn,
                selectedItem.isFavorite && styles.topIconBtnActive,
              ]}
            >
              <AppIcon
                name="favorites"
                color={
                  selectedItem.isFavorite ? palette.primary : palette.muted
                }
                size={18}
              />
            </Pressable>

            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`Delete ${selectedItem.title}`}
              disabled={vault.busy}
              onPress={() => {
                Alert.alert(
                  `Delete ${selectedItem.title}?`,
                  'This removes the record from your active vault list.',
                  [
                    { text: 'Cancel', style: 'cancel' },
                    {
                      text: 'Delete',
                      style: 'destructive',
                      onPress: async () => {
                        await vault.removeItem(selectedItem.id);
                        setSelectedItemId(null);
                      },
                    },
                  ]
                );
              }}
              style={styles.topIconBtn}
            >
              <AppIcon name="trash" color={palette.danger} size={18} />
            </Pressable>
          </View>
        </View>

        <ScrollView
          contentContainerStyle={styles.content}
          showsVerticalScrollIndicator={false}
        >
          <Text style={styles.subHeaderText}>{typeLabel}</Text>

          <View style={styles.detailCard}>
            <View style={styles.secretBlock}>
              <Text style={styles.secretFieldLabel}>
                {selectedItem.itemType === 'secure_note'
                  ? 'Contents'
                  : 'Password'}
              </Text>
              <Text style={styles.secretValue}>••••••••••••</Text>
            </View>
          </View>

          <View style={styles.noticeCard}>
            <View style={styles.noticeHeaderRow}>
              <AppIcon name="lock" color={palette.primary} size={18} />
              <Text style={styles.noticeTitle}>
                {getHiddenStatusLabel(selectedItem.itemType)}
              </Text>
            </View>
            <Text style={styles.noticeBody}>
              Verify your identity before viewing this{' '}
              {selectedItem.itemType === 'secure_note' ? 'record' : 'password'}.
            </Text>
          </View>
        </ScrollView>

        <View style={styles.footerBar}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Reveal password"
            disabled={vault.busy}
            onPress={() => vault.startReveal(selectedItem.id)}
            style={({ pressed }) => [
              styles.ctaButton,
              pressed && styles.pressed,
              vault.busy && styles.disabled,
            ]}
          >
            <Text style={styles.ctaButtonLabel}>
              {selectedItem.itemType === 'secure_note'
                ? 'Reveal contents'
                : 'Reveal password'}
            </Text>
          </Pressable>
        </View>
      </SafeAreaView>
    );
  }

  // 4. Main Vault list screen (matching Vault.jpg)
  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Back to Home"
            disabled={vault.busy}
            onPress={goBack}
            style={styles.backIconButton}
          >
            <AppIcon name="arrow-left" color={palette.primary} size={20} />
          </Pressable>
          <Text accessibilityRole="header" style={styles.title}>
            Vault
          </Text>
        </View>
      </View>

      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.subHeaderText}>Passwords and private records</Text>

        <View style={styles.noticeCard}>
          <View style={styles.noticeHeaderRow}>
            <AppIcon name="lock" color={palette.primary} size={18} />
            <Text style={styles.noticeTitle}>Secrets are hidden</Text>
          </View>
          <Text style={styles.noticeBody}>
            Verify your identity to reveal a stored secret.
          </Text>
        </View>

        {vault.busy ? (
          <ActivityIndicator
            accessibilityLabel="Updating vault"
            color={palette.primary}
          />
        ) : null}

        {vault.error ? (
          <Text accessibilityRole="alert" style={styles.error}>
            {vault.error}
          </Text>
        ) : null}

        {vault.message ? (
          <Text accessibilityLiveRegion="polite" style={styles.muted}>
            {vault.message}
          </Text>
        ) : null}

        <View style={styles.section}>
          <Text accessibilityRole="header" style={styles.sectionHeading}>
            Saved records
          </Text>

          {vault.items.length === 0 ? (
            <View style={styles.detailCard}>
              <Text style={styles.muted}>
                No saved records yet. Add a private password or secure note
                below.
              </Text>
            </View>
          ) : (
            vault.items.map((item) => {
              const typeLabel = getTypeLabel(item.itemType);
              const hiddenLabel = getHiddenStatusLabel(item.itemType);

              return (
                <Pressable
                  key={item.id}
                  accessibilityRole="button"
                  accessibilityLabel={`Open ${item.title}. ${typeLabel}, ${hiddenLabel}`}
                  onPress={() => setSelectedItemId(item.id)}
                  style={({ pressed }) => [
                    styles.recordRowCard,
                    pressed && styles.pressed,
                  ]}
                >
                  <View style={styles.recordIconTile}>
                    <AppIcon name="lock" color={palette.primary} size={20} />
                  </View>

                  <View style={styles.recordTextWrap}>
                    <Text style={styles.rowTitle} numberOfLines={1}>
                      {item.title}
                    </Text>
                    <Text style={styles.muted} numberOfLines={1}>
                      {typeLabel} · {hiddenLabel}
                    </Text>
                  </View>

                  <AppIcon
                    name="chevron-right"
                    color={palette.muted}
                    size={18}
                  />
                </Pressable>
              );
            })
          )}
        </View>

        <View style={styles.collapsibleCard}>
          <Pressable
            accessibilityRole="button"
            onPress={() => setShowNewRecord((open) => !open)}
            style={styles.collapsibleHeader}
          >
            <Text style={styles.rowTitle}>New vault record</Text>
            <AppIcon
              name={showNewRecord ? 'chevron-down' : 'chevron-right'}
              color={palette.muted}
              size={18}
            />
          </Pressable>

          {showNewRecord ? (
            <View style={styles.collapsibleBody}>
              <View style={styles.field}>
                <Text style={styles.label}>Type</Text>
                <View style={styles.choices}>
                  {ITEM_TYPES.map((type) => {
                    const active = vault.itemType === type.id;
                    return (
                      <Pressable
                        key={type.id}
                        accessibilityRole="radio"
                        accessibilityState={{ checked: active }}
                        disabled={vault.busy}
                        onPress={() => vault.setItemType(type.id)}
                        style={[
                          styles.choice,
                          active && styles.selected,
                          vault.busy && styles.disabled,
                        ]}
                      >
                        <Text
                          style={
                            active ? styles.selectedLabel : styles.actionLabel
                          }
                        >
                          {type.name}
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>
              </View>

              <Field
                styles={styles}
                label="Title"
                value={vault.title}
                onChangeText={vault.setTitle}
                placeholder="e.g., Campus portal"
                placeholderTextColor={palette.muted}
                maxLength={120}
                editable={!vault.busy}
              />

              <Field
                styles={styles}
                label="Username / label (optional)"
                value={vault.username}
                onChangeText={vault.setUsername}
                placeholder="e.g., demo@example.com"
                placeholderTextColor={palette.muted}
                autoCapitalize="none"
                autoCorrect={false}
                maxLength={120}
                editable={!vault.busy}
              />

              <Field
                styles={styles}
                label="Secret value"
                value={vault.secret}
                onChangeText={vault.setSecret}
                placeholder="Enter password or secret"
                placeholderTextColor={palette.muted}
                secureTextEntry
                autoCapitalize="none"
                autoCorrect={false}
                maxLength={500}
                editable={!vault.busy}
              />

              <Field
                styles={styles}
                label="Notes (optional)"
                value={vault.notes}
                onChangeText={vault.setNotes}
                maxLength={400}
                editable={!vault.busy}
              />

              <Button
                styles={styles}
                title="Save encrypted record"
                primary
                disabled={
                  vault.busy || !vault.title.trim() || !vault.secret.trim()
                }
                onPress={() => {
                  void vault.saveNewItem();
                }}
              />
            </View>
          ) : null}
        </View>

        <View style={styles.collapsibleCard}>
          <Pressable
            accessibilityRole="button"
            onPress={() => setShowGenerator((open) => !open)}
            style={styles.collapsibleHeader}
          >
            <Text style={styles.rowTitle}>Password generator</Text>
            <AppIcon
              name={showGenerator ? 'chevron-down' : 'chevron-right'}
              color={palette.muted}
              size={18}
            />
          </Pressable>

          {showGenerator ? (
            <View style={styles.collapsibleBody}>
              <Text style={styles.muted}>
                Generated passwords stay in memory only until you explicitly
                save a Vault record.
              </Text>

              <View style={styles.field}>
                <Text style={styles.label}>Length ({vault.genLength})</Text>
                <View style={styles.choices}>
                  {LENGTH_CHOICES.map((len) => {
                    const active = vault.genLength === len;
                    return (
                      <Pressable
                        key={len}
                        accessibilityRole="radio"
                        accessibilityState={{ checked: active }}
                        onPress={() => vault.setGenLength(len)}
                        style={[styles.choice, active && styles.selected]}
                      >
                        <Text
                          style={
                            active ? styles.selectedLabel : styles.actionLabel
                          }
                        >
                          {len}
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>
              </View>

              <View style={styles.field}>
                <Text style={styles.label}>Characters</Text>
                <View style={styles.choices}>
                  {[
                    {
                      label: 'A-Z',
                      checked: vault.genUpper,
                      toggle: () => vault.setGenUpper(!vault.genUpper),
                    },
                    {
                      label: 'a-z',
                      checked: vault.genLower,
                      toggle: () => vault.setGenLower(!vault.genLower),
                    },
                    {
                      label: '0-9',
                      checked: vault.genDigits,
                      toggle: () => vault.setGenDigits(!vault.genDigits),
                    },
                    {
                      label: '!@#$',
                      checked: vault.genSymbols,
                      toggle: () => vault.setGenSymbols(!vault.genSymbols),
                    },
                  ].map((opt) => (
                    <Pressable
                      key={opt.label}
                      accessibilityRole="checkbox"
                      accessibilityState={{ checked: opt.checked }}
                      onPress={opt.toggle}
                      style={[styles.choice, opt.checked && styles.selected]}
                    >
                      <Text
                        style={
                          opt.checked
                            ? styles.selectedLabel
                            : styles.actionLabel
                        }
                      >
                        {opt.label}
                      </Text>
                    </Pressable>
                  ))}
                </View>
              </View>

              <Button
                styles={styles}
                title="Generate password"
                primary
                disabled={vault.busy}
                onPress={() => {
                  void vault.generatePassword();
                }}
              />

              {vault.generatedPassword ? (
                <View style={styles.secretBox}>
                  <Text selectable style={styles.secretValue}>
                    {vault.generatedPassword}
                  </Text>
                  <View style={styles.choices}>
                    <Button
                      styles={styles}
                      title="Use in new record"
                      primary
                      onPress={() => {
                        vault.applyGeneratedToForm();
                        setShowNewRecord(true);
                      }}
                    />
                    <Button
                      styles={styles}
                      title="Clear"
                      onPress={vault.clearGenerated}
                    />
                  </View>
                </View>
              ) : null}
            </View>
          ) : null}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
