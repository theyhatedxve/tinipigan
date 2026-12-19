import { useState, type FormEvent } from 'react';
import { Star } from 'lucide-react';
import { DesignIcon, Empty, PageBar, StudioDialog, ThemeIcon } from '../components/StudioUI';
import type { EditorProps } from '../components/useDraft';
import { changeStudio } from '../data/studio';
import { workspace, type Folder, type ItemType, type Workspace } from '../data/workspace';

const colors = ['#f2693a','#387ded','#1ac968','#7829d9','#f273b3','#f39b10','#0f7661','#ac171f','#222126',
  '#783e34','#185e52','#33489c','#c44c16','#cc2582','#747080','#9b621d','#546e26','#7d4a97','#375970','#9b3039','#2c5b46','#374048','#5d4b44','#546087'];
const blank: Folder = { id: '', name: '', color: 3 };

export function Folders({ data, selection, busy, error, run, openItem }: EditorProps & {
  data: Workspace; openItem: (type: ItemType, id: string) => void;
}) {
  const [tab, setTab] = useState<'All' | 'Passwords' | 'Notes' | 'Pinned'>('All');
  const [color, setColor] = useState(3);
  const [editing, setEditing] = useState<Folder>();
  const [selected, setSelected] = useState(selection);
  const pins = data.studio.pins;
  const folder = data.folders.find((item) => item.id === selected);
  const items = [
    ...data.notes.map(({ id, title }) => ({ id, title, type: 'note' as const })),
    ...data.tasks.map(({ id, title }) => ({ id, title, type: 'task' as const })),
    ...data.vault.map(({ id, title }) => ({ id, title, type: 'vault' as const })),
  ];
  const folders = data.folders.filter((record) => {
    if (tab === 'Pinned') return pins.includes(record.id);
    if (tab === 'All') return true;
    return data.memberships.some((member) => member.folderId === record.id && member.type === (tab === 'Passwords' ? 'vault' : 'note'));
  });

  function save(event: FormEvent) {
    event.preventDefault();
    if (!editing || !editing.name.trim()) return;
    run(() => workspace.saveFolder(editing), (next) => { setSelected(next.folders[0].id); setTab('All'); setEditing(undefined); });
  }

  return <section className="studio">
    <PageBar title="Folders & Favorites">
      <div className="segments">{(['All', 'Passwords', 'Notes', 'Pinned'] as const).map((item) =>
        <button key={item} aria-pressed={tab === item} onClick={() => setTab(item)}>{item}</button>)}</div>
      <button className="primary" onClick={() => setEditing({ ...blank, color })}><DesignIcon name="light-plus" /> New Folder</button>
    </PageBar>
    <div className="studio-main">
      <div className="folder-grid">{folders.map((item) => <article className="folder-card" key={item.id}>
        <button className="folder-open" aria-pressed={item.id === selected} onClick={() => setSelected(item.id)}>
          <span className="folder-icon" style={{ background: colors[item.color ?? 3] }}><ThemeIcon name="folder" /></span>
          <strong>{item.name}</strong><small>{data.memberships.filter((member) => member.folderId === item.id).length} items</small>
        </button>
        <button className="star" aria-label={'Favorite ' + item.name} aria-pressed={pins.includes(item.id)}
          onClick={() => run(() => changeStudio({ type: 'pin', value: item.id }))}><Star size={14} fill={pins.includes(item.id) ? 'currentColor' : 'none'} /></button>
      </article>)}</div>
      {folders.length === 0 && <Empty>No folders match this view.</Empty>}
      <section className="zone"><p className="muted">Quick Folder Swatch Picker</p><div className="swatches">
        {colors.map((tone, index) => <button key={tone} aria-label={'Folder color ' + (index + 1)} aria-pressed={index === color}
          className="swatch" style={{ background: tone }} onClick={() => setColor(index)} />)}
      </div></section>
      {folder && <section className="zone"><div className="section-head"><h2>{folder.name}</h2>
        <button onClick={() => { setColor(folder.color ?? 3); setEditing(folder); }}>Edit Folder</button></div>
        {items.length === 0 && <Empty>Create a note, task, or Vault login to organize it here.</Empty>}
        {items.map((item) => {
          const assigned = data.memberships.find((member) => member.itemId === item.id && member.type === item.type);
          return <div className="data-row" key={item.id}><button className="link" onClick={() => openItem(item.type, item.id)}>
            {item.title} <small>{item.type}</small></button>
            <select aria-label={'Folder for ' + item.title} value={assigned?.folderId ?? ''} disabled={busy}
              onChange={(event) => { const id = event.target.value; run(() => workspace.moveItem(item.type, item.id, id || null)); }}>
              <option value="">No folder</option>{data.folders.map((record) => <option key={record.id} value={record.id}>{record.name}</option>)}
            </select></div>;
        })}
      </section>}
    </div>
    {editing && <StudioDialog title={editing.id ? 'Edit Folder' : 'New Folder'} busy={busy} onClose={() => setEditing(undefined)}>
      <form className="fields" onSubmit={save}>
        {error && <p role="alert" className="error">{error}</p>}
        <label>Folder name<input value={editing.name} maxLength={120} required onChange={(event) => setEditing({ ...editing, name: event.target.value })} /></label>
        <div className="swatches">{colors.map((tone, index) => <button type="button" key={tone} aria-label={'Folder color ' + (index + 1)}
          aria-pressed={index === editing.color} className="swatch" style={{ background: tone }} onClick={() => setEditing({ ...editing, color: index })} />)}</div>
        <button className="primary" disabled={busy || !editing.name.trim()}>Save Folder</button>
      </form>
    </StudioDialog>}
  </section>;
}
