import { wrapDatabaseKey } from '../crypto/keyDerivation';
import { loadPasswordEnvelope, savePasswordEnvelope } from '../crypto/secureKeyStore';
import { createRecordId } from '../utils/id';
import { fail, ok, type ActionResult } from '../utils/result';
import { getSessionDbKeyHex, runSessionWrite } from './authService';
import { isValidPin } from './lockPolicy';
import { savedQuestions } from './passwordRecovery';

/**
 * Returns true when an existing user still uses a legacy text master password
 * and needs to create a 6-digit PIN (without clearing any local data).
 */
export async function needsPinMigration(): Promise<boolean> {
  const envelope = await loadPasswordEnvelope();
  if (!envelope) return false;
  return envelope.authKind !== 'pin6';
}

/**
 * Re-wraps the already-unlocked database key with a new 6-digit PIN.
 * Preserves 100% of existing vault, finance, notes, tasks, medicine, and recovery data.
 */
export async function migrateSessionToPin(
  newPin: string
): Promise<ActionResult<void>> {
  const dbKeyHex = getSessionDbKeyHex();
  if (!dbKeyHex) return fail('Unlock Tinipigan first.');
  if (!isValidPin(newPin)) return fail('Enter a 6-digit PIN code.');

  try {
    const previous = await loadPasswordEnvelope();
    if (!previous) return fail('Account setup is incomplete.');
    if (
      savedQuestions(previous.recovery).some((q) =>
        q.toLowerCase().includes(newPin)
      )
    ) {
      return fail('Choose a PIN that does not appear in your security questions.');
    }

    const wrapped = await wrapDatabaseKey(dbKeyHex, newPin);
    await savePasswordEnvelope({
      ...wrapped,
      authKind: 'pin6',
      recovery: previous.recovery,
    });

    await runSessionWrite(async (db) => {
      await db.runAsync(
        `INSERT INTO auth_security_events (id, event_type, occurred_at, result, metadata_json)
         VALUES (?, 'pin_migrated', ?, 'succeeded', NULL);`,
        createRecordId(),
        Date.now()
      );
      return ok();
    });

    return ok();
  } catch {
    return fail('Could not save your new 6-digit PIN. Please try again.');
  }
}
