import { Alert } from 'react-native';
import { getActiveDatabase } from '../database/connection';
import { fail, ok, type ActionResult } from '../utils/result';

export const MAX_NOTE_TITLE_LENGTH = 300;
export const MAX_NOTE_BODY_LENGTH = 200_000;

export type NoteFormat = 'markdown' | 'plain';

export type NoteRecord = {
  id: string;
  title: string;
  body: string;
  format: NoteFormat;
  isPinned: boolean;
  createdAt: number;
  updatedAt: number;
  lastEditedAt: number;
};

type NoteRow = {
  id: string;
  created_at: number;
  updated_at: number;
  deleted_at: number | null;
  title: string;
  body: string;
  format: NoteFormat;
  is_pinned: number;
  last_edited_at: number;
};

export type SaveNoteInput = {
  id: string;
  title: string;
  body: string;
  isPinned: boolean;
};

function mapRowToNote(row: NoteRow): NoteRecord {
  return {
    id: row.id,
    title: row.title,
    body: row.body,
    format: row.format === 'plain' ? 'plain' : 'markdown',
    isPinned: row.is_pinned === 1,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    lastEditedAt: row.last_edited_at,
  };
}

function escapeLikePattern(query: string): string {
  return query.replace(/[\\%_]/g, '\\$&');
}

export async function listNotes(
  searchQuery: string = ''
): Promise<ActionResult<NoteRecord[]>> {
  const db = getActiveDatabase();
  if (!db) return fail('Database is locked.');

  const cleanQuery = searchQuery.trim();

  try {
    if (!cleanQuery) {
      const rows = await db.getAllAsync<NoteRow>(
        `SELECT * FROM notes
         WHERE deleted_at IS NULL
         ORDER BY is_pinned DESC, last_edited_at DESC;`
      );
      return ok(rows.map(mapRowToNote));
    }

    const pattern = `%${escapeLikePattern(cleanQuery)}%`;
    const rows = await db.getAllAsync<NoteRow>(
      `SELECT * FROM notes
       WHERE deleted_at IS NULL
         AND (title LIKE ? ESCAPE '\\' OR body LIKE ? ESCAPE '\\')
       ORDER BY is_pinned DESC, last_edited_at DESC;`,
      pattern,
      pattern
    );
    return ok(rows.map(mapRowToNote));
  } catch {
    return fail('Could not load notes.');
  }
}

export async function getNoteById(
  id: string
): Promise<ActionResult<NoteRecord | null>> {
  const db = getActiveDatabase();
  if (!db) return fail('Database is locked.');

  try {
    const row = await db.getFirstAsync<NoteRow>(
      'SELECT * FROM notes WHERE id = ? AND deleted_at IS NULL LIMIT 1;',
      id
    );
    return ok(row ? mapRowToNote(row) : null);
  } catch {
    return fail('Could not load note.');
  }
}

export async function saveNote(
  input: SaveNoteInput
): Promise<ActionResult<NoteRecord>> {
  const db = getActiveDatabase();
  if (!db) return fail('Database is locked.');

  const safeTitle = input.title.slice(0, MAX_NOTE_TITLE_LENGTH);
  const safeBody = input.body.slice(0, MAX_NOTE_BODY_LENGTH);
  const pinnedInt = input.isPinned ? 1 : 0;
  const now = Date.now();

  try {
    await db.runAsync(
      `INSERT INTO notes (
         id, created_at, updated_at, deleted_at, title, body, format, is_pinned, last_edited_at
       ) VALUES (?, ?, ?, NULL, ?, ?, 'markdown', ?, ?)
       ON CONFLICT(id) DO UPDATE SET
         updated_at = excluded.updated_at,
         deleted_at = NULL,
         title = excluded.title,
         body = excluded.body,
         is_pinned = excluded.is_pinned,
         last_edited_at = excluded.last_edited_at;`,
      input.id,
      now,
      now,
      safeTitle,
      safeBody,
      pinnedInt,
      now
    );

    const saved = await getNoteById(input.id);
    if (!saved.ok || !saved.data) {
      return fail('Could not read saved note.');
    }
    return ok(saved.data);
  } catch {
    return fail('Could not save note.');
  }
}

export async function toggleNotePin(
  id: string,
  nextPinned: boolean
): Promise<ActionResult<void>> {
  const db = getActiveDatabase();
  if (!db) return fail('Database is locked.');

  try {
    await db.runAsync(
      'UPDATE notes SET is_pinned = ?, updated_at = ? WHERE id = ? AND deleted_at IS NULL;',
      nextPinned ? 1 : 0,
      Date.now(),
      id
    );
    return ok();
  } catch {
    return fail('Could not update pin state.');
  }
}

export async function softDeleteNote(id: string): Promise<ActionResult<void>> {
  const db = getActiveDatabase();
  if (!db) return fail('Database is locked.');

  const now = Date.now();
  try {
    await db.runAsync(
      'UPDATE notes SET deleted_at = ?, updated_at = ? WHERE id = ? AND deleted_at IS NULL;',
      now,
      now,
      id
    );
    return ok();
  } catch {
    return fail('Could not delete note.');
  }
}

export function confirmNoteDelete(noteTitle: string, onConfirm: () => void) {
  const label = noteTitle.trim() || 'Untitled note';
  Alert.alert('Delete note?', `Move "${label}" to trash?`, [
    { text: 'Cancel', style: 'cancel' },
    { text: 'Delete', style: 'destructive', onPress: onConfirm },
  ]);
}
