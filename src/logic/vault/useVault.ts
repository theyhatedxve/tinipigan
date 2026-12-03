import { router, useIsFocused, useLocalSearchParams } from 'expo-router';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

import { verifyMasterPasswordForReauth } from '../auth/authService';
import { toggleFavorite } from '../favorites/favoritesRepository';
import type { FolderSummary } from '../folders/folderLogic';
import { listFolders } from '../folders/folderRepository';
import { generateSecurePassword } from './passwordGenerator';
import type { VaultItemType } from './vaultCrypto';
import {
  createVaultItem,
  deleteVaultItem,
  listVaultItems,
  moveVaultItemToFolder,
  revealVaultItemSecret,
  updateVaultItem,
  type VaultItemDetail,
  type VaultItemSummary,
} from './vaultRepository';

const REVEAL_WINDOW_MS = 30_000;

export type VaultViewMode = 'list' | 'grid';

function parseTagsInput(raw: string): string[] {
  return raw
    .split(',')
    .map((t) => t.trim().replace(/^#/, '').toLowerCase())
    .filter(Boolean)
    .slice(0, 5);
}

export function useVault() {
  const focused = useIsFocused();
  const { generatedPassword } = useLocalSearchParams<{
    generatedPassword?: string;
  }>();
  const consumedGenRef = useRef<string | null>(null);
  const [items, setItems] = useState<VaultItemSummary[]>([]);
  const [folders, setFolders] = useState<FolderSummary[]>([]);
  const [viewMode, setViewMode] = useState<VaultViewMode>('list');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTag, setSelectedTag] = useState<string | null>(null);

  const [revealed, setRevealed] = useState<VaultItemDetail | null>(null);
  const [pendingRevealId, setPendingRevealId] = useState<string | null>(null);
  const [reauthPassword, setReauthPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  // Modal states
  const [editorOpen, setEditorOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [previewItemId, setPreviewItemId] = useState<string | null>(null);
  const [moveFolderItemId, setMoveFolderItemId] = useState<string | null>(null);

  // Add / Edit credential form state
  const [itemType, setItemType] = useState<VaultItemType>('login');
  const [title, setTitle] = useState('');
  const [username, setUsername] = useState('');
  const [secret, setSecret] = useState('');
  const [website, setWebsite] = useState('');
  const [folderId, setFolderId] = useState<string | null>(null);
  const [isFavorite, setIsFavorite] = useState(false);
  const [notes, setNotes] = useState('');
  const [tagsText, setTagsText] = useState('');

  const inFlight = useRef(false);

  const loadAll = useCallback(async () => {
    const [itemsRes, foldersRes] = await Promise.all([
      listVaultItems(),
      listFolders(),
    ]);
    if (!itemsRes.ok) {
      setError(itemsRes.error);
      return;
    }
    setItems(itemsRes.data);
    if (foldersRes.ok) {
      setFolders(foldersRes.data);
    }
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
    const t = setTimeout(() => {
      if (focused) {
        void reload();
      } else {
        setRevealed(null);
        setPendingRevealId(null);
        setReauthPassword('');
        setPreviewItemId(null);
        setEditorOpen(false);
        setMoveFolderItemId(null);
      }
    }, 0);
    return () => clearTimeout(t);
  }, [focused, reload]);

  useEffect(() => {
    if (!revealed) return;
    const timer = setTimeout(() => {
      setRevealed(null);
    }, REVEAL_WINDOW_MS);
    return () => clearTimeout(timer);
  }, [revealed]);

  const allTags = useMemo(() => {
    const set = new Set<string>();
    for (const item of items) {
      for (const tag of item.tags) set.add(tag);
    }
    return Array.from(set).sort();
  }, [items]);

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return items.filter((item) => {
      if (selectedTag && !item.tags.includes(selectedTag)) return false;
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        (item.username?.toLowerCase().includes(q) ?? false) ||
        (item.url?.toLowerCase().includes(q) ?? false) ||
        (item.notes?.toLowerCase().includes(q) ?? false) ||
        item.tags.some((t) => t.includes(q))
      );
    });
  }, [items, searchQuery, selectedTag]);

  const previewItem = useMemo(
    () => items.find((item) => item.id === previewItemId) ?? null,
    [items, previewItemId]
  );

  const moveFolderItem = useMemo(
    () => items.find((item) => item.id === moveFolderItemId) ?? null,
    [items, moveFolderItemId]
  );

  function getFolderName(id: string | null): string {
    if (!id) return 'No folder';
    return folders.find((f) => f.id === id)?.name ?? 'No folder';
  }

  function openNewModal() {
    setError('');
    setEditingId(null);
    setItemType('login');
    setTitle('');
    setUsername('');
    setSecret('');
    setWebsite('');
    setFolderId(null);
    setIsFavorite(false);
    setNotes('');
    setTagsText('');
    setEditorOpen(true);
  }

  async function openEditModal(item: VaultItemSummary) {
    setError('');
    setBusy(true);
    try {
      const detail = await revealVaultItemSecret(item.id);
      if (!detail.ok) {
        setError(detail.error);
        return;
      }
      setEditingId(item.id);
      setItemType(detail.data.itemType);
      setTitle(detail.data.title);
      setUsername(detail.data.payload.username ?? '');
      setSecret(detail.data.payload.secret);
      setWebsite(detail.data.payload.url ?? '');
      setFolderId(detail.data.folderId);
      setIsFavorite(detail.data.isFavorite);
      setNotes(detail.data.payload.notes ?? '');
      setTagsText(detail.data.tags.join(', '));
      setPreviewItemId(null);
      setEditorOpen(true);
    } finally {
      setBusy(false);
    }
  }

  function closeEditorModal() {
    setEditorOpen(false);
    setEditingId(null);
    setSecret('');
  }

  useEffect(() => {
    if (
      focused &&
      typeof generatedPassword === 'string' &&
      generatedPassword.length > 0 &&
      consumedGenRef.current !== generatedPassword
    ) {
      consumedGenRef.current = generatedPassword;
      setEditingId(null);
      setItemType('login');
      setTitle('');
      setUsername('');
      setSecret(generatedPassword);
      setWebsite('');
      setFolderId(null);
      setIsFavorite(false);
      setNotes('');
      setTagsText('');
      setError('');
      setEditorOpen(true);
      router.setParams({ generatedPassword: '' });
    }
  }, [focused, generatedPassword]);

  async function saveCredential() {
    if (inFlight.current) return;
    inFlight.current = true;
    setBusy(true);
    setError('');
    setMessage('');

    const input = {
      itemType,
      title,
      username,
      secret,
      url: website,
      notes,
      tags: parseTagsInput(tagsText),
      folderId,
      isFavorite,
    };

    try {
      const result = editingId
        ? await updateVaultItem(editingId, input)
        : await createVaultItem(input);

      if (!result.ok) {
        setError(result.error);
        return;
      }

      setEditorOpen(false);
      setEditingId(null);
      setSecret('');
      setMessage(editingId ? 'Credential updated.' : 'Credential saved.');
      await loadAll();
    } catch {
      setError('Could not save credential.');
    } finally {
      inFlight.current = false;
      setBusy(false);
    }
  }

  async function generateAndFillPassword() {
    setError('');
    const result = await generateSecurePassword({
      length: 20,
      uppercase: true,
      lowercase: true,
      digits: true,
      symbols: true,
    });
    if (!result.ok) {
      setError(result.error);
      return;
    }
    setSecret(result.data);
  }

  async function handleMoveToFolder(targetFolderId: string | null) {
    if (!moveFolderItemId || inFlight.current) return;
    inFlight.current = true;
    setBusy(true);
    setError('');
    setMessage('');
    try {
      const res = await moveVaultItemToFolder(moveFolderItemId, targetFolderId);
      if (!res.ok) {
        setError(res.error);
        return;
      }
      setMoveFolderItemId(null);
      setMessage(
        targetFolderId
          ? `Moved to ${getFolderName(targetFolderId)}.`
          : 'Removed from folder.'
      );
      await loadAll();
    } catch {
      setError('Could not move credential to folder.');
    } finally {
      inFlight.current = false;
      setBusy(false);
    }
  }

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
      if (previewItemId === id) setPreviewItemId(null);
      setMessage('Credential deleted.');
      await loadAll();
    } catch {
      setError('Could not delete credential.');
    } finally {
      inFlight.current = false;
      setBusy(false);
    }
  }

  return {
    items,
    filteredItems,
    folders,
    viewMode,
    setViewMode,
    searchQuery,
    setSearchQuery,
    selectedTag,
    setSelectedTag,
    allTags,
    revealed,
    pendingRevealId,
    reauthPassword,
    setReauthPassword,
    busy,
    error,
    message,
    // Modals
    editorOpen,
    editingId,
    previewItem,
    setPreviewItemId,
    moveFolderItem,
    setMoveFolderItemId,
    openNewModal,
    openEditModal,
    closeEditorModal,
    // Form fields
    itemType,
    setItemType,
    title,
    setTitle,
    username,
    setUsername,
    secret,
    setSecret,
    website,
    setWebsite,
    folderId,
    setFolderId,
    isFavorite,
    setIsFavorite,
    notes,
    setNotes,
    tagsText,
    setTagsText,
    getFolderName,
    saveCredential,
    generateAndFillPassword,
    handleMoveToFolder,
    startReveal,
    cancelReveal,
    confirmReveal,
    toggleVaultFavorite,
    removeItem,
  };
}
