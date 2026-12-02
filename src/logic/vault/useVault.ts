import { useIsFocused } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';

import { verifyMasterPasswordForReauth } from '../auth/authService';
import { toggleFavorite } from '../favorites/favoritesRepository';
import { generateSecurePassword } from './passwordGenerator';
import type { VaultItemType } from './vaultCrypto';
import {
  createVaultItem,
  deleteVaultItem,
  listVaultItems,
  revealVaultItemSecret,
  type VaultItemDetail,
  type VaultItemSummary,
} from './vaultRepository';

const REVEAL_WINDOW_MS = 30_000;

export function useVault() {
  const focused = useIsFocused();
  const [items, setItems] = useState<VaultItemSummary[]>([]);
  const [revealed, setRevealed] = useState<VaultItemDetail | null>(null);
  const [pendingRevealId, setPendingRevealId] = useState<string | null>(null);
  const [reauthPassword, setReauthPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  // Create form state
  const [itemType, setItemType] = useState<VaultItemType>('login');
  const [title, setTitle] = useState('');
  const [username, setUsername] = useState('');
  const [secret, setSecret] = useState('');
  const [notes, setNotes] = useState('');

  // Ephemeral password generator state (never persisted until explicit Vault save).
  const [genLength, setGenLength] = useState(20);
  const [genUpper, setGenUpper] = useState(true);
  const [genLower, setGenLower] = useState(true);
  const [genDigits, setGenDigits] = useState(true);
  const [genSymbols, setGenSymbols] = useState(true);
  const [generatedPassword, setGeneratedPassword] = useState('');

  const inFlight = useRef(false);

  const loadAll = useCallback(async () => {
    const result = await listVaultItems();
    if (!result.ok) {
      setError(result.error);
      return;
    }
    setItems(result.data);
  }, []);

  const reload = useCallback(async () => {
    if (inFlight.current) return;
    inFlight.current = true;
    setBusy(true);
    setError('');
    try {
      await loadAll();
    } catch {
      setError('Could not load vault.');
    } finally {
      inFlight.current = false;
      setBusy(false);
    }
  }, [loadAll]);

  useEffect(() => {
    if (focused) {
      void reload();
    } else {
      // Immediately clear revealed secret whenever screen loses focus.
      setRevealed(null);
      setPendingRevealId(null);
      setReauthPassword('');
      setGeneratedPassword('');
    }
  }, [focused, reload]);

  // Auto-hide revealed secret after 30 seconds.
  useEffect(() => {
    if (!revealed) return;
    const timer = setTimeout(() => {
      setRevealed(null);
    }, REVEAL_WINDOW_MS);
    return () => clearTimeout(timer);
  }, [revealed]);

  function startReveal(id: string) {
    setError('');
    setRevealed(null);
    setPendingRevealId(id);
    setReauthPassword('');
  }

  function cancelReveal() {
    setPendingRevealId(null);
    setReauthPassword('');
    setRevealed(null);
  }

  async function confirmReveal() {
    if (!pendingRevealId || inFlight.current) return;
    if (!reauthPassword) {
      setError('Enter your master password to reveal this secret.');
      return;
    }

    inFlight.current = true;
    setBusy(true);
    setError('');

    try {
      const authCheck = await verifyMasterPasswordForReauth(reauthPassword);
      setReauthPassword('');
      if (!authCheck.ok) {
        setError(authCheck.error);
        return;
      }

      const decrypted = await revealVaultItemSecret(pendingRevealId);
      if (!decrypted.ok) {
        setError(decrypted.error);
        return;
      }

      setPendingRevealId(null);
      setRevealed(decrypted.data);
    } catch {
      setError('Could not reveal secret.');
    } finally {
      inFlight.current = false;
      setBusy(false);
    }
  }

  async function saveNewItem() {
    if (inFlight.current) return;
    inFlight.current = true;
    setBusy(true);
    setError('');
    setMessage('');

    try {
      const result = await createVaultItem({
        itemType,
        title,
        username,
        secret,
        notes,
      });
      if (!result.ok) {
        setError(result.error);
        return;
      }

      setTitle('');
      setUsername('');
      setSecret('');
      setNotes('');
      setMessage('Encrypted item saved to Vault.');
      await loadAll();
    } catch {
      setError('Could not save vault item.');
    } finally {
      inFlight.current = false;
      setBusy(false);
    }
  }

  async function toggleVaultFavorite(id: string) {
    if (inFlight.current) return;
    inFlight.current = true;
    setBusy(true);
    setError('');
    try {
      const result = await toggleFavorite('vault_item', id);
      if (!result.ok) {
        setError(result.error);
        return;
      }
      setMessage(result.data ? 'Added to Favorites.' : 'Removed from Favorites.');
      await loadAll();
    } catch {
      setError('Could not update favorite.');
    } finally {
      inFlight.current = false;
      setBusy(false);
    }
  }

  async function removeItem(id: string) {
    if (inFlight.current) return;
    inFlight.current = true;
    setBusy(true);
    setError('');
    setMessage('');

    try {
      const result = await deleteVaultItem(id);
      if (!result.ok) {
        setError(result.error);
        return;
      }
      if (revealed?.id === id) setRevealed(null);
      if (pendingRevealId === id) setPendingRevealId(null);
      setMessage('Vault item deleted.');
      await loadAll();
    } catch {
      setError('Could not delete vault item.');
    } finally {
      inFlight.current = false;
      setBusy(false);
    }
  }

  async function generatePassword() {
    setError('');
    const result = await generateSecurePassword({
      length: genLength,
      uppercase: genUpper,
      lowercase: genLower,
      digits: genDigits,
      symbols: genSymbols,
    });
    if (!result.ok) {
      setError(result.error);
      return;
    }
    setGeneratedPassword(result.data);
  }

  function applyGeneratedToForm() {
    if (!generatedPassword) return;
    setSecret(generatedPassword);
    setGeneratedPassword('');
    setMessage('Generated password placed in form. Tap Save to store in Vault.');
  }

  return {
    items,
    revealed,
    pendingRevealId,
    reauthPassword,
    setReauthPassword,
    busy,
    error,
    message,
    itemType,
    setItemType,
    title,
    setTitle,
    username,
    setUsername,
    secret,
    setSecret,
    notes,
    setNotes,
    genLength,
    setGenLength,
    genUpper,
    setGenUpper,
    genLower,
    setGenLower,
    genDigits,
    setGenDigits,
    genSymbols,
    setGenSymbols,
    generatedPassword,
    clearGenerated: () => setGeneratedPassword(''),
    generatePassword,
    applyGeneratedToForm,
    startReveal,
    cancelReveal,
    confirmReveal,
    saveNewItem,
    toggleVaultFavorite,
    removeItem,
  };
}
