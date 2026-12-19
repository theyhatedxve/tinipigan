import type { ReactNode } from 'react';
import { Plus } from 'lucide-react';

export function RecordList<T extends { id: string }>({ title, records, selected, disabled, onNew, onSelect, label }: {
  title: string;
  records: T[];
  selected: string;
  disabled: boolean;
  onNew: () => void;
  onSelect: (record: T) => void;
  label: (record: T) => ReactNode;
}) {
  return (
    <aside className="records">
      <h2>{title}</h2>
      <button type="button" onClick={onNew} disabled={disabled}><Plus size={16} aria-hidden /> New</button>
      {records.length === 0 && <p className="muted">No saved records yet.</p>}
      {records.map((record) => (
        <button type="button" className="record" key={record.id} aria-pressed={record.id === selected}
          onClick={() => onSelect(record)} disabled={disabled}>{label(record)}</button>
      ))}
    </aside>
  );
}
