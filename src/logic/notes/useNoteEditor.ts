import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { AppState, type AppStateStatus } from 'react-native';

import { createRecordId } from '../utils/id';
import {
  confirmNoteDelete,
  getNoteById,
  saveNote,
  softDeleteNote,
} from './noteRepository';

export type NoteSaveStatus = 'new' | 'saving' | 'saved' | 'error';

export function formatEditedLabel(timestampMs: number): string {
  const edited = new Date(timestampMs);
  const now = new Date();

  const startOfToday = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate()
  ).getTime();
  const startOfEdited = new Date(
    edited.getFullYear(),
    edited.getMonth(),
    edited.getDate()
  ).getTime();

  const dayDiff = Math.round(
    (startOfToday - startOfEdited) / (24 * 60 * 60 * 1000)
  );
  if (dayDiff === 0) return 'Edited today';
  if (dayDiff === 1) return 'Edited yesterday';

  const shortDate = edited.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
  });
  return `Edited ${shortDate}`;
}

const AUTOSAVE_DELAY_MS = 600;

function navigateBackToNotes() {
  if (router.canGoBack()) {
    router.back();
  } else {
    router.replace('/(tabs)/notes');
  }
}

export function useNoteEditor(routeNoteId?: string) {
  const isCreatingNew = !routeNoteId || routeNoteId === 'new';
  const [noteId] = useState<string>(() =>
    isCreatingNew ? createRecordId() : routeNoteId
  );

  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [isPinned, setIsPinned] = useState(false);
  const [lastEditedAt, setLastEditedAt] = useState<number>(() => Date.now());

  const [isLoading, setIsLoading] = useState(!isCreatingNew);
  const [notFound, setNotFound] = useState(false);
  const [hasSavedOnce, setHasSavedOnce] = useState(!isCreatingNew);
  const [saveStatus, setSaveStatus] = useState<NoteSaveStatus>(
    isCreatingNew ? 'new' : 'saved'
  );
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const [lastSavedSnapshot, setLastSavedSnapshot] = useState({
    title: '',
    body: '',
    isPinned: false,
  });

  // Load existing note from SQLite when editing a saved note.
  useEffect(() => {
    if (isCreatingNew) return;

    let isMounted = true;

    async function loadExistingNote() {
      const result = await getNoteById(noteId);
      if (!isMounted) return;

      if (!result.ok) {
        setErrorMessage(result.error);
        setIsLoading(false);
        return;
      }

      if (!result.data) {
        setNotFound(true);
        setIsLoading(false);
        return;
      }

      setTitle(result.data.title);
      setBody(result.data.body);
      setIsPinned(result.data.isPinned);
      setLastEditedAt(result.data.lastEditedAt);
      setLastSavedSnapshot({
        title: result.data.title,
        body: result.data.body,
        isPinned: result.data.isPinned,
      });
      setSaveStatus('saved');
      setIsLoading(false);
    }

    loadExistingNote();

    return () => {
      isMounted = false;
    };
  }, [isCreatingNew, noteId]);

  const isBlankUntouchedNewNote =
    !hasSavedOnce && !title.trim() && !body.trim();

  const hasUnsavedChanges =
    !isLoading &&
    !notFound &&
    !isBlankUntouchedNewNote &&
    (title !== lastSavedSnapshot.title ||
      body !== lastSavedSnapshot.body ||
      isPinned !== lastSavedSnapshot.isPinned);

  async function persistCurrentDraft(): Promise<boolean> {
    if (isLoading || notFound || isBlankUntouchedNewNote) return true;

    setSaveStatus('saving');
    const result = await saveNote({
      id: noteId,
      title,
      body,
      isPinned,
    });

    if (!result.ok) {
      setSaveStatus('error');
      setErrorMessage(result.error);
      return false;
    }

    setErrorMessage(null);
    setHasSavedOnce(true);
    setLastEditedAt(Date.now());
    setLastSavedSnapshot({ title, body, isPinned });
    setSaveStatus('saved');
    return true;
  }

  // Debounced autosave while typing.
  useEffect(() => {
    if (!hasUnsavedChanges) return;

    setSaveStatus('saving');
    const timer = setTimeout(() => {
      persistCurrentDraft();
    }, AUTOSAVE_DELAY_MS);

    return () => clearTimeout(timer);
  }, [title, body, isPinned, hasUnsavedChanges]);

  // Flush unsaved edits immediately if the app moves to background or recents.
  useEffect(() => {
    if (!hasUnsavedChanges) return;

    const handleAppState = (nextState: AppStateStatus) => {
      if (nextState === 'background' || nextState === 'inactive') {
        persistCurrentDraft();
      }
    };

    const subscription = AppState.addEventListener('change', handleAppState);
    return () => subscription.remove();
  }, [title, body, isPinned, hasUnsavedChanges]);

  async function handleBack() {
    if (hasUnsavedChanges) {
      await persistCurrentDraft();
    }
    navigateBackToNotes();
  }

  function handleTogglePin() {
    setIsPinned((current) => !current);
  }

  function handleDelete() {
    if (!hasSavedOnce) {
      navigateBackToNotes();
      return;
    }

    confirmNoteDelete(title, async () => {
      const result = await softDeleteNote(noteId);
      if (!result.ok) {
        setErrorMessage(result.error);
        return;
      }
      navigateBackToNotes();
    });
  }

  const saveStatusLabel =
    saveStatus === 'saving'
      ? 'Saving...'
      : saveStatus === 'saved'
        ? 'Saved'
        : saveStatus === 'error'
          ? 'Save failed'
          : 'Draft';

  return {
    noteId,
    isCreatingNew,
    title,
    setTitle,
    body,
    setBody,
    isPinned,
    lastEditedAt,
    isLoading,
    notFound,
    hasSavedOnce,
    saveStatusLabel,
    errorMessage,
    handleBack,
    handleTogglePin,
    handleDelete,
    goBackToList: navigateBackToNotes,
  };
}
