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
      <Text style={styles.actionLabel}>{title}</Text>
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
  const { palette, preferences } = usePreferences();
  const styles = getVaultStyles(palette, preferences.largeText);

  function goBack() {
    if (router.canGoBack()) router.back();
    else router.replace('/(tabs)');
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.header}>
        <Button
          styles={styles}
          title="Back"
          onPress={goBack}
          disabled={vault.busy}
        />
        <Text accessibilityRole="header" style={styles.title}>
          Vault
        </Text>
      </View>

      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
      >
        <Text style={styles.muted}>
          Secrets are encrypted per record with AES-256-GCM and stay masked until you re-authenticate.
        </Text>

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

        {vault.pendingRevealId ? (
          <View style={styles.secretBox}>
            <Text style={styles.sectionHeading}>Confirm master password</Text>
            <Field
              styles={styles}
              label="Master password"
              value={vault.reauthPassword}
              onChangeText={vault.setReauthPassword}
              secureTextEntry
              autoCapitalize="none"
              autoCorrect={false}
              editable={!vault.busy}
            />
            <View style={styles.choices}>
              <Button
                styles={styles}
                title="Reveal secret"
                primary
                disabled={vault.busy}
                onPress={() => {
                  void vault.confirmReveal();
                }}
              />
              <Button
                styles={styles}
                title="Cancel"
                disabled={vault.busy}
                onPress={vault.cancelReveal}
              />
            </View>
          </View>
        ) : null}

        {vault.revealed ? (
          <View style={styles.secretBox}>
            <Text style={styles.sectionHeading}>{vault.revealed.title}</Text>
            {vault.revealed.payload.username ? (
              <Text style={styles.muted}>
                Account: {vault.revealed.payload.username}
              </Text>
            ) : null}
            <Text selectable style={styles.secretValue}>
              {vault.revealed.payload.secret}
            </Text>
            {vault.revealed.payload.notes ? (
              <Text style={styles.muted}>{vault.revealed.payload.notes}</Text>
            ) : null}
            <Text style={styles.muted}>Auto-hides after 30 seconds.</Text>
            <Button
              styles={styles}
              title="Hide now"
              onPress={vault.cancelReveal}
            />
          </View>
        ) : null}

        <View style={styles.section}>
          <Text accessibilityRole="header" style={styles.sectionHeading}>
            Stored records ({vault.items.length})
          </Text>
          {vault.items.length === 0 ? (
            <Text style={styles.muted}>No vault records yet.</Text>
          ) : (
            <View style={styles.group}>
              {vault.items.map((item, index) => (
                <View
                  key={item.id}
                  style={[styles.row, index > 0 && styles.dividedRow]}
                >
                  <View style={styles.rowTop}>
                    <Text style={styles.rowTitle}>{item.title}</Text>
                    <Text style={styles.muted}>{item.itemType}</Text>
                  </View>
                  <Text style={styles.muted}>••••••••••••</Text>
                  <View style={styles.choices}>
                    <Button
                      styles={styles}
                      title="Reveal"
                      primary
                      disabled={vault.busy}
                      onPress={() => vault.startReveal(item.id)}
                    />
                    <Button
                      styles={styles}
                      title={item.isFavorite ? 'Unfavorite' : 'Favorite'}
                      disabled={vault.busy}
                      onPress={() => {
                        void vault.toggleVaultFavorite(item.id);
                      }}
                    />
                    <Button
                      styles={styles}
                      title="Delete"
                      disabled={vault.busy}
                      onPress={() => {
                        Alert.alert(
                          `Delete ${item.title}?`,
                          'This removes the record from your active vault list.',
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
                      }}
                    />
                  </View>
                </View>
              ))}
            </View>
          )}
        </View>

        <View style={styles.form}>
          <Text accessibilityRole="header" style={styles.sectionHeading}>
            Password generator
          </Text>
          <Text style={styles.muted}>
            Generated passwords are kept in memory only until you explicitly save a Vault record.
          </Text>
          <View style={styles.field}>
            <Text style={styles.label}>Length ({vault.genLength})</Text>
            <View style={styles.choices}>
              {LENGTH_CHOICES.map((len) => (
                <Pressable
                  key={len}
                  accessibilityRole="radio"
                  accessibilityState={{ checked: vault.genLength === len }}
                  onPress={() => vault.setGenLength(len)}
                  style={[styles.choice, vault.genLength === len && styles.selected]}
                >
                  <Text style={styles.actionLabel}>{len}</Text>
                </Pressable>
              ))}
            </View>
          </View>
          <View style={styles.field}>
            <Text style={styles.label}>Characters</Text>
            <View style={styles.choices}>
              <Pressable
                accessibilityRole="checkbox"
                accessibilityState={{ checked: vault.genUpper }}
                onPress={() => vault.setGenUpper(!vault.genUpper)}
                style={[styles.choice, vault.genUpper && styles.selected]}
              >
                <Text style={styles.actionLabel}>A-Z</Text>
              </Pressable>
              <Pressable
                accessibilityRole="checkbox"
                accessibilityState={{ checked: vault.genLower }}
                onPress={() => vault.setGenLower(!vault.genLower)}
                style={[styles.choice, vault.genLower && styles.selected]}
              >
                <Text style={styles.actionLabel}>a-z</Text>
              </Pressable>
              <Pressable
                accessibilityRole="checkbox"
                accessibilityState={{ checked: vault.genDigits }}
                onPress={() => vault.setGenDigits(!vault.genDigits)}
                style={[styles.choice, vault.genDigits && styles.selected]}
              >
                <Text style={styles.actionLabel}>0-9</Text>
              </Pressable>
              <Pressable
                accessibilityRole="checkbox"
                accessibilityState={{ checked: vault.genSymbols }}
                onPress={() => vault.setGenSymbols(!vault.genSymbols)}
                style={[styles.choice, vault.genSymbols && styles.selected]}
              >
                <Text style={styles.actionLabel}>!@#$</Text>
              </Pressable>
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
                  onPress={vault.applyGeneratedToForm}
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

        <View style={styles.form}>
          <Text accessibilityRole="header" style={styles.sectionHeading}>
            New vault record
          </Text>
          <View style={styles.field}>
            <Text style={styles.label}>Type</Text>
            <View style={styles.choices}>
              {ITEM_TYPES.map((type) => (
                <Pressable
                  key={type.id}
                  accessibilityRole="radio"
                  accessibilityState={{ checked: vault.itemType === type.id }}
                  disabled={vault.busy}
                  onPress={() => vault.setItemType(type.id)}
                  style={[
                    styles.choice,
                    vault.itemType === type.id && styles.selected,
                    vault.busy && styles.disabled,
                  ]}
                >
                  <Text style={styles.actionLabel}>{type.name}</Text>
                </Pressable>
              ))}
            </View>
          </View>
          <Field
            styles={styles}
            label="Title"
            value={vault.title}
            onChangeText={vault.setTitle}
            maxLength={120}
            editable={!vault.busy}
          />
          <Field
            styles={styles}
            label="Username / label (optional)"
            value={vault.username}
            onChangeText={vault.setUsername}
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
            disabled={vault.busy || !vault.title.trim() || !vault.secret}
            onPress={() => {
              void vault.saveNewItem();
            }}
          />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
