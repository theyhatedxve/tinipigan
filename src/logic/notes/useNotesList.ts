import { router, useIsFocused } from 'expo-router';
import { useEffect, useState } from 'react';

import {
  confirmNoteDelete,
  listNotes,
  softDeleteNote,
  toggleNotePin,
  type NoteRecord,
} from './noteRepository';

export function useNotesList() {
  const isFocused = useIsFocused();
  const [notes, setNotes] = useState<NoteRecord[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  async function refreshNotes(query: string = searchQuery) {
    const result = await listNotes(query);
    if (!result.ok) {
      setErrorMessage(result.error);
      setIsLoading(false);
      return;
    }

    setErrorMessage(null);
    setNotes(result.data);
    setIsLoading(false);
  }

  useEffect(() => {
    if (!isFocused) return;

    let isMounted = true;

    async function load() {
      const result = await listNotes(searchQuery);
      if (!isMounted) return;

      if (!result.ok) {
        setErrorMessage(result.error);
      } else {
        setErrorMessage(null);
        setNotes(result.data);
      }
      setIsLoading(false);
    }

    load();

    return () => {
      isMounted = false;
    };
  }, [isFocused, searchQuery]);

  function openNewNote() {
    router.push('/notes/new');
  }

  function openNote(noteId: string) {
    router.push(`/notes/${noteId}`);
  }

  async function handleTogglePin(note: NoteRecord) {
    const result = await toggleNotePin(note.id, !note.isPinned);
    if (!result.ok) {
      setErrorMessage(result.error);
      return;
    }
    await refreshNotes();
  }

  function handleRequestDelete(note: NoteRecord) {
    confirmNoteDelete(note.title, async () => {
      const result = await softDeleteNote(note.id);
      if (!result.ok) {
        setErrorMessage(result.error);
        return;
      }
      await refreshNotes();
    });
  }

  return {
    notes,
    searchQuery,
    setSearchQuery,
    clearSearch: () => setSearchQuery(''),
    isLoading,
    errorMessage,
    openNewNote,
    openNote,
    handleTogglePin,
    handleRequestDelete,
  };
}
