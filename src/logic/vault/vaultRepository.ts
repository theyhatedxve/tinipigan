import { runSessionWrite } from '../auth/authService';
import { getActiveDatabase } from '../database/connection';
import { createRecordId } from '../utils/id';
import { fail, ok, type ActionResult } from '../utils/result';
import {
  decryptVaultPayload,
  decryptVaultTitle,
  encryptVaultRecord,
  type VaultItemType,
  type VaultSecretPayload,
} from './vaultCrypto';

export type VaultItemSummary = {
  id: string;
  itemType: VaultItemType;
  title: string;
  isFavorite: boolean;
  updatedAt: number;
};

export type VaultItemDetail = VaultItemSummary & {
  payload: VaultSecretPayload;
};

type VaultRow = {
  id: string;
  itemType: VaultItemType;
  titleCiphertext: Uint8Array;
  payloadCiphertext: Uint8Array;
  nonce: Uint8Array;
  isFavorite: number;
  updatedAt: number;
};

export async function listVaultItems(): Promise<ActionResult<VaultItemSummary[]>> {
  const db = getActiveDatabase();
  if (!db) return fail('Unlock Tinipigan first.');

  try {
    const rows = await db.getAllAsync<VaultRow>(`
      SELECT id, item_type AS itemType,
             title_ciphertext AS titleCiphertext,
             payload_ciphertext AS payloadCiphertext,
             nonce, is_favorite AS isFavorite, updated_at AS updatedAt
      FROM vault_items
      WHERE deleted_at IS NULL
      ORDER BY is_favorite DESC, updated_at DESC, id DESC;
    `);

    const items: VaultItemSummary[] = [];
    for (const row of rows) {
      const title = decryptVaultTitle({
        id: row.id,
        itemType: row.itemType,
        titleCiphertext: row.titleCiphertext,
        combinedNonce: row.nonce,
      });
      items.push({
        id: row.id,
        itemType: row.itemType,
        title: title.ok ? title.data : 'Encrypted item',
        isFavorite: row.isFavorite === 1,
        updatedAt: row.updatedAt,
      });
    }

    return ok(items);
  } catch {
    return fail('Could not load vault items.');
  }
}

type VaultItemInput = {
  itemType: VaultItemType;
  title: string;
  username?: string;
  secret: string;
  url?: string;
  notes?: string;
};

export function createVaultItem(input: VaultItemInput) {
  return saveVaultItem(input);
}

export function updateVaultItem(id: string, input: VaultItemInput) {
  return saveVaultItem(input, id);
}

async function saveVaultItem(input: VaultItemInput, existingId?: string): Promise<ActionResult<string>> {
  const title = input.title.trim();
  if (!title || title.length > 120) {
    return fail('Enter a title of 1 to 120 characters.');
  }
  if (!input.secret) {
    return fail('Enter a secret value to store.');
  }

  return runSessionWrite(async (db) => {
    const id = existingId ?? createRecordId();
    const encrypted = await encryptVaultRecord({
      id,
      itemType: input.itemType,
      title,
      payload: {
        username: input.username?.trim() || undefined,
        secret: input.secret,
        url: input.url?.trim() || undefined,
        notes: input.notes?.trim() || undefined,
      },
    });
    if (!encrypted.ok) return encrypted;

    const now = Date.now();
    if (existingId !== undefined) {
      const updated = await db.runAsync(
        `UPDATE vault_items SET updated_at = ?, item_type = ?, title_ciphertext = ?,
           payload_ciphertext = ?, nonce = ?, key_version = 1 WHERE id = ? AND deleted_at IS NULL`,
        now, input.itemType, encrypted.data.titleCiphertext, encrypted.data.payloadCiphertext,
        encrypted.data.combinedNonce, id
      );
      return updated.changes === 1 ? ok(id) : fail('Vault item no longer exists.');
    }
    await db.runAsync(
      `INSERT INTO vault_items (
         id, created_at, updated_at, item_type,
         title_ciphertext, payload_ciphertext, nonce, key_version, is_favorite
       ) VALUES (?, ?, ?, ?, ?, ?, ?, 1, 0);`,
      id,
      now,
      now,
      input.itemType,
      encrypted.data.titleCiphertext,
      encrypted.data.payloadCiphertext,
      encrypted.data.combinedNonce
    );
    return ok(id);
  });
}

export async function revealVaultItemSecret(
  id: string
): Promise<ActionResult<VaultItemDetail>> {
  const db = getActiveDatabase();
  if (!db) return fail('Unlock Tinipigan first.');

  try {
    const row = await db.getFirstAsync<VaultRow>(
      `SELECT id, item_type AS itemType,
              title_ciphertext AS titleCiphertext,
              payload_ciphertext AS payloadCiphertext,
              nonce, is_favorite AS isFavorite, updated_at AS updatedAt
       FROM vault_items
       WHERE id = ? AND deleted_at IS NULL;`,
      id
    );
    if (!row) return fail('Vault item not found.');

    const title = decryptVaultTitle({
      id: row.id,
      itemType: row.itemType,
      titleCiphertext: row.titleCiphertext,
      combinedNonce: row.nonce,
    });
    if (!title.ok) return title;

    const payload = decryptVaultPayload({
      id: row.id,
      itemType: row.itemType,
      payloadCiphertext: row.payloadCiphertext,
      combinedNonce: row.nonce,
    });
    if (!payload.ok) return payload;

    return ok({
      id: row.id,
      itemType: row.itemType,
      title: title.data,
      isFavorite: row.isFavorite === 1,
      updatedAt: row.updatedAt,
      payload: payload.data,
    });
  } catch {
    return fail('Could not decrypt vault item.');
  }
}

export async function deleteVaultItem(id: string): Promise<ActionResult<string>> {
  return runSessionWrite(async (db) => {
    const now = Date.now();
    const result = await db.runAsync(
      'UPDATE vault_items SET deleted_at = ?, updated_at = ? WHERE id = ? AND deleted_at IS NULL;',
      now,
      now,
      id
    );
    return result.changes === 1 ? ok(id) : fail('Vault item not found.');
  });
}
