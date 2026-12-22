import { useEffect, useId, useRef, type ReactNode } from 'react';
import { X } from 'lucide-react';

const designIcons = import.meta.glob<string>('../assets/figma/*.svg', { eager: true, query: '?url&no-inline', import: 'default' });
export function DesignIcon({ name }: { name: string }) {
  const src = designIcons['../assets/figma/' + name + '.svg'];
  return <img className="design-icon" src={src} alt="" aria-hidden="true" />;
}
export function ThemeIcon({ name }: { name: string }) {
  return <span className="theme-icon"><DesignIcon name={'light-' + name} /><DesignIcon name={'dark-' + name} /></span>;
}

export function PageBar({ title, children }: { title: ReactNode; children?: ReactNode }) {
  return <div className="page-bar"><h1>{title}</h1><div className="actions">{children}</div></div>;
}
export function Empty({ children }: { children: ReactNode }) {
  return <p className="empty muted">{children}</p>;
}
export function Meter({ value, label }: { value: number; label: string }) {
  return <progress className="meter" value={Math.max(0, Math.min(value || 0, 1))} max={1} aria-label={label} />;
}

export function StudioDialog({ title, busy, onClose, children }: {
  title: string; busy: boolean; onClose: () => void; children: ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const heading = useId();
  useEffect(() => { ref.current?.showModal(); }, []);
  return <dialog ref={ref} aria-labelledby={heading} onCancel={(event) => { event.preventDefault(); if (!busy) onClose(); }}>
    <div className="dialog-header"><h2 id={heading}>{title}</h2><button type="button" onClick={onClose} disabled={busy} aria-label="Close dialog"><X size={15} /></button></div>
    {children}
  </dialog>;
}
