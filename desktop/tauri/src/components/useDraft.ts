import { useEffect, useState } from 'react';
import type { Workspace } from '../data/workspace';

export type EditorProps = {
  selection: string;
  busy: boolean;
  error: string;
  onDirty: (dirty: boolean) => void;
  run: (operation: () => Promise<Workspace>, applied?: (next: Workspace) => void) => void;
};

export function useDraft<T extends { id: string }>(blank: T, records: T[], selection: string, onDirty: (dirty: boolean) => void) {
  const initial = records.find((record) => record.id === selection) ?? blank;
  const [original, setOriginal] = useState(initial);
  const [draft, setDraft] = useState(initial);
  const dirty = Object.keys(draft).some((key) => draft[key as keyof T] !== original[key as keyof T]);

  useEffect(() => {
    onDirty(dirty);
    return () => onDirty(false);
  }, [dirty, onDirty]);

  function select(value: T) {
    setOriginal(value);
    setDraft(value);
  }

  return { draft, dirty, select, setDraft, discard: () => setDraft(original) };
}
