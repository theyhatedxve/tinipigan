import { Copy, Eye, LayoutGrid, List, Plus, Search, Star } from 'lucide-react';
import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { MoveFolderDialog } from '../components/MoveFolderDialog';
import { Empty } from '../components/StudioUI';
import { VaultCardMenu } from '../components/VaultCardMenu';
import { VaultFormModal } from '../components/VaultFormModal';
import { avatarTones, VaultDetailModal } from '../components/VaultModals';
import { type EditorProps } from '../components/useDraft';
import { changeStudio } from '../data/studio';
import { errorMessage, workspace, type VaultEntry, type Workspace } from '../data/workspace';
import '../vault.css';

const blank: VaultEntry = { id: '', title: '', username: '', notes: '', tag: '', website: '' };

export function Vault({ data, selection, busy, onDirty, run, seed, clearSeed }: EditorProps & { data: Workspace; seed: string; clearSeed: () => void }) {
  const [viewMode, setViewMode] = useState<'grid' | 'list'>(() =>
    localStorage.getItem('tinipigan-vault-view') === 'list' ? 'list' : 'grid',
  );
  const [query, setQuery] = useState('');
  const [tagFilter, setTagFilter] = useState('');
  const [menuId, setMenuId] = useState('');
  const [detailEntry, setDetailEntry] = useState<VaultEntry>();
  const [editingEntry, setEditingEntry] = useState<VaultEntry | undefined>(() =>
    selection === 'new' ? blank : data.vault.find((item) => item.id === selection),
  );
  const [formFolderId, setFormFolderId] = useState('');
  const [secret, setSecret] = useState(selection === 'new' ? seed : '');
  const [moveEntry, setMoveEntry] = useState<VaultEntry>();
  const [revealed, setRevealed] = useState('');
  const [verifyAction, setVerifyAction] = useState<'reveal' | 'copy'>();
  const [verifyPassword, setVerifyPassword] = useState('');
  const [verifying, setVerifying] = useState(false);
  const [message, setMessage] = useState('');
  const [isNewFormOpen, setIsNewFormOpen] = useState(selection === 'new');

  useEffect(() => {
    localStorage.setItem('tinipigan-vault-view', viewMode);
  }, [viewMode]);

  useEffect(() => {
    onDirty(Boolean(isNewFormOpen && secret));
    return () => onDirty(false);
  }, [isNewFormOpen, onDirty, secret]);

  useEffect(() => {
    if (!revealed) return;
    const clear = () => setRevealed('');
    const timer = window.setTimeout(clear, 30000);
    window.addEventListener('blur', clear);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('blur', clear);
    };
  }, [revealed]);

  const folderByVaultId = useMemo(() => {
    const map = new Map<string, string>();
    for (const member of data.memberships) {
      if (member.type === 'vault') map.set(member.itemId, member.folderId);
    }
    return map;
  }, [data.memberships]);

  const tags = useMemo(
    () => [...new Set(data.vault.map((item) => item.tag).filter((item): item is string => Boolean(item)))],
    [data.vault],
  );

  const entries = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return data.vault.filter((item) => {
      if (tagFilter && item.tag !== tagFilter) return false;
      if (!needle) return true;
      return [item.title, item.username, item.tag ?? '', item.website ?? '', item.notes].some((val) =>
        val.toLowerCase().includes(needle),
      );
    });
  }, [data.vault, query, tagFilter]);

  function openDetail(entry: VaultEntry, pendingAction?: 'reveal' | 'copy') {
    setDetailEntry(entry);
    setRevealed('');
    setVerifyPassword('');
    setVerifyAction(pendingAction);
    setMessage('');
  }

  function openCreate() {
    setEditingEntry(blank);
    setSecret(seed);
    setFormFolderId('');
    setIsNewFormOpen(true);
    setDetailEntry(undefined);
    setMessage('');
  }

  function openEdit(entry: VaultEntry) {
    setEditingEntry(entry);
    setSecret('');
    setFormFolderId(folderByVaultId.get(entry.id) ?? '');
    setIsNewFormOpen(true);
    setDetailEntry(undefined);
    setMessage('');
  }

  function closeForm() {
    setIsNewFormOpen(false);
    setEditingEntry(undefined);
    setSecret('');
    clearSeed();
  }

  function submitForm(event: FormEvent) {
    event.preventDefault();
    if (!editingEntry || !editingEntry.title.trim()) return;
    if (!editingEntry.id && !secret.trim()) return;
    const targetFolder = formFolderId || null;
    const previousFolder = editingEntry.id ? folderByVaultId.get(editingEntry.id) ?? null : null;

    run(
      async () => {
        const saved = await workspace.saveVault(editingEntry, secret || null);
        const savedId = editingEntry.id || saved.vault[0]?.id;
        if (savedId && targetFolder !== previousFolder) {
          return workspace.moveItem('vault', savedId, targetFolder);
        }
        return saved;
      },
      () => closeForm(),
    );
  }

  async function confirmVerify(event: FormEvent) {
    event.preventDefault();
    if (!detailEntry || !verifyAction || !verifyPassword || verifying) return;
    setMessage('');
    setVerifying(true);
    try {
      if (verifyAction === 'copy') {
        await workspace.copy(detailEntry.id, verifyPassword);
        setMessage('Password copied. Clipboard clears after 30 seconds.');
      } else {
        const value = await workspace.reveal(detailEntry.id, verifyPassword);
        if (document.hasFocus()) setRevealed(value);
      }
      setVerifyAction(undefined);
    } catch (failure) {
      setMessage(errorMessage(failure));
    } finally {
      setVerifyPassword('');
      setVerifying(false);
    }
  }

  const canSaveForm = Boolean(
    editingEntry && editingEntry.title.trim() && (editingEntry.id || secret.trim()),
  );
  const detailIndex = detailEntry ? Math.max(0, data.vault.findIndex((i) => i.id === detailEntry.id)) : 0;

  return (
    <section className="vault-page">
      <header className="vault-head">
        <h1>Vault</h1>
        <p>
          You have {data.vault.length} {data.vault.length === 1 ? 'credential' : 'credentials'}.
          Saved logins stay encrypted and organized in this local vault.
        </p>
      </header>

      <div className="vault-controls">
        <div className="vault-view-toggle" role="group" aria-label="Vault layout">
          <button type="button" aria-label="Grid view" aria-pressed={viewMode === 'grid'} onClick={() => setViewMode('grid')}>
            <LayoutGrid size={15} aria-hidden="true" />
          </button>
          <button type="button" aria-label="List view" aria-pressed={viewMode === 'list'} onClick={() => setViewMode('list')}>
            <List size={15} aria-hidden="true" />
          </button>
        </div>

        <div className="vault-tools">
          <label className="vault-search">
            <Search size={14} aria-hidden="true" />
            <input type="search" aria-label="Search vault" placeholder="Search vault" value={query} onChange={(e) => setQuery(e.target.value)} />
          </label>

          <select className="vault-tag-select" aria-label="Filter by tag" value={tagFilter} onChange={(e) => setTagFilter(e.target.value)}>
            <option value="">All tags</option>
            {tags.map((name) => <option key={name} value={name}>#{name}</option>)}
          </select>

          <button type="button" className="primary vault-add-btn" aria-label="New credential" disabled={busy} onClick={openCreate}>
            <Plus size={16} aria-hidden="true" />
          </button>
        </div>
      </div>

      {entries.length === 0 && (
        <Empty>{data.vault.length ? 'No credentials match your filter.' : 'Add a login to your encrypted Vault.'}</Empty>
      )}

      {entries.length > 0 && viewMode === 'grid' && (
        <div className="vault-grid">
          {entries.map((entry, idx) => {
            const isFav = data.studio.pins.includes(entry.id);
            return (
              <article className="vault-card" key={entry.id}>
                <div className="vault-card-top">
                  <span className="vault-avatar" style={{ background: avatarTones[idx % avatarTones.length] }}>
                    {entry.title.slice(0, 2).toUpperCase()}
                  </span>
                  {entry.tag && <span className="vault-tag-label">#{entry.tag}</span>}
                </div>
                <button type="button" className="vault-card-body" onClick={() => openDetail(entry)}>
                  <strong>{entry.title}</strong>
                  <small>{entry.username || 'No username'}</small>
                  {entry.notes && <span className="vault-card-note">{entry.notes}</span>}
                </button>
                <div className="vault-card-actions">
                  <button type="button" className="vault-icon-btn" aria-label="Reveal password" onClick={() => openDetail(entry, 'reveal')}><Eye size={15} /></button>
                  <button type="button" className="vault-icon-btn" aria-label="Copy password" onClick={() => openDetail(entry, 'copy')}><Copy size={15} /></button>
                  <button type="button" className={'vault-icon-btn' + (isFav ? ' is-fav' : '')} aria-label="Toggle favorite" aria-pressed={isFav}
                    onClick={() => run(() => changeStudio({ type: 'pin', value: entry.id }))}>
                    <Star size={15} fill={isFav ? 'currentColor' : 'none'} />
                  </button>
                  <VaultCardMenu open={menuId === entry.id} isFavorite={isFav} busy={busy}
                    onToggle={() => setMenuId(menuId === entry.id ? '' : entry.id)} onClose={() => setMenuId('')}
                    onView={() => openDetail(entry)} onEdit={() => openEdit(entry)}
                    onMove={() => setMoveEntry(entry)} onToggleFavorite={() => run(() => changeStudio({ type: 'pin', value: entry.id }))} />
                </div>
              </article>
            );
          })}
        </div>
      )}

      {entries.length > 0 && viewMode === 'list' && (
        <div className="vault-list">
          {entries.map((entry, idx) => {
            const isFav = data.studio.pins.includes(entry.id);
            return (
              <div className="vault-list-row" key={entry.id}>
                <span className="vault-avatar" style={{ background: avatarTones[idx % avatarTones.length] }}>
                  {entry.title.slice(0, 2).toUpperCase()}
                </span>
                <button type="button" className="vault-list-main" onClick={() => openDetail(entry)}>
                  <strong>{entry.title}</strong>
                  <small>{entry.username || 'No username'}{entry.notes ? ' · ' + entry.notes : ''}</small>
                </button>
                <span className="vault-mask mono">••••••••••</span>
                <div className="vault-row-actions">
                  <button type="button" className="vault-icon-btn" aria-label="Reveal password" onClick={() => openDetail(entry, 'reveal')}><Eye size={15} /></button>
                  <button type="button" className="vault-icon-btn" aria-label="Copy password" onClick={() => openDetail(entry, 'copy')}><Copy size={15} /></button>
                  <button type="button" className={'vault-icon-btn' + (isFav ? ' is-fav' : '')} aria-label="Toggle favorite" aria-pressed={isFav}
                    onClick={() => run(() => changeStudio({ type: 'pin', value: entry.id }))}>
                    <Star size={15} fill={isFav ? 'currentColor' : 'none'} />
                  </button>
                  <VaultCardMenu open={menuId === entry.id} isFavorite={isFav} busy={busy}
                    onToggle={() => setMenuId(menuId === entry.id ? '' : entry.id)} onClose={() => setMenuId('')}
                    onView={() => openDetail(entry)} onEdit={() => openEdit(entry)}
                    onMove={() => setMoveEntry(entry)} onToggleFavorite={() => run(() => changeStudio({ type: 'pin', value: entry.id }))} />
                </div>
              </div>
            );
          })}
        </div>
      )}

      {detailEntry && (
        <VaultDetailModal entry={detailEntry} toneIndex={detailIndex}
          folder={data.folders.find((f) => f.id === folderByVaultId.get(detailEntry.id))}
          revealed={revealed} verifyAction={verifyAction} verifyPassword={verifyPassword} verifying={verifying} message={message}
          onVerifyPasswordChange={setVerifyPassword} onRequestAction={(act) => { setVerifyAction(act); setMessage(''); }}
          onCancelVerify={() => { setVerifyAction(undefined); setVerifyPassword(''); }}
          onConfirmVerify={(e) => void confirmVerify(e)} onHideSecret={() => setRevealed('')}
          onEdit={() => openEdit(detailEntry)} onClose={() => { setDetailEntry(undefined); setRevealed(''); setVerifyAction(undefined); setVerifyPassword(''); }} />
      )}

      {isNewFormOpen && editingEntry && (
        <VaultFormModal draft={editingEntry} secret={secret} folderId={formFolderId} folders={data.folders}
          isFavorite={Boolean(editingEntry.id && data.studio.pins.includes(editingEntry.id))}
          busy={busy} canSave={canSaveForm} onChange={setEditingEntry} onSecretChange={setSecret}
          onFolderChange={setFormFolderId} onToggleFavorite={() => run(() => changeStudio({ type: 'pin', value: editingEntry.id }))}
          onSubmit={submitForm} onClose={closeForm} />
      )}

      {moveEntry && (
        <MoveFolderDialog noteTitle={moveEntry.title} folders={data.folders}
          currentFolderId={folderByVaultId.get(moveEntry.id)} busy={busy}
          onSelect={(folderId) => run(() => workspace.moveItem('vault', moveEntry.id, folderId), () => setMoveEntry(undefined))}
          onClose={() => setMoveEntry(undefined)} />
      )}
    </section>
  );
}
