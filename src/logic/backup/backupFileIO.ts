import * as FileSystem from 'expo-file-system/legacy';
import { Platform, Share } from 'react-native';

import { fail, ok, type ActionResult } from '../utils/result';

export type PickedBackupFile = {
  fileName: string;
  content: string;
};

function ensureJsonFilename(name: string): string {
  const clean = name.trim() || `tinipigan-backup-${new Date().toISOString().slice(0, 10)}.json`;
  return clean.toLowerCase().endsWith('.json') ? clean : `${clean}.json`;
}

/**
 * Saves the encrypted backup archive as a real `.json` file on Android, iOS, or Web.
 */
export async function saveEncryptedJsonFile(
  displayName: string,
  archiveJson: string
): Promise<ActionResult<{ fileName: string; savedPath: string }>> {
  const fileName = ensureJsonFilename(displayName);

  if (Platform.OS === 'web') {
    try {
      const blob = new Blob([archiveJson], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = fileName;
      a.click();
      URL.revokeObjectURL(url);
      return ok({ fileName, savedPath: fileName });
    } catch {
      return fail('Could not download the encrypted .json file.');
    }
  }

  if (Platform.OS === 'android') {
    try {
      const perms = await FileSystem.StorageAccessFramework.requestDirectoryPermissionsAsync();
      if (!perms.granted) {
        return fail('Folder permission cancelled. Choose a folder to save your .json backup.');
      }
      const fileUri = await FileSystem.StorageAccessFramework.createFileAsync(
        perms.directoryUri,
        fileName,
        'application/json'
      );
      await FileSystem.writeAsStringAsync(fileUri, archiveJson, {
        encoding: FileSystem.EncodingType.UTF8,
      });
      return ok({ fileName, savedPath: fileUri });
    } catch {
      return fail('Could not save the encrypted .json file to the selected folder.');
    }
  }

  try {
    const dir = FileSystem.documentDirectory ?? FileSystem.cacheDirectory;
    if (!dir) return fail('Local storage directory is unavailable.');
    const fileUri = `${dir}${fileName}`;
    await FileSystem.writeAsStringAsync(fileUri, archiveJson, {
      encoding: FileSystem.EncodingType.UTF8,
    });
    await Share.share({ title: fileName, url: fileUri });
    return ok({ fileName, savedPath: fileUri });
  } catch {
    return fail('Could not export the encrypted .json file.');
  }
}

/**
 * Opens the device file picker to choose an encrypted `.json` backup file.
 * Does NOT decrypt or import automatically — the user must enter the export password.
 */
export async function pickEncryptedJsonFile(): Promise<ActionResult<PickedBackupFile>> {
  try {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const DocumentPicker = require('expo-document-picker') as {
      getDocumentAsync: (opts: {
        type?: string | string[];
        copyToCacheDirectory?: boolean;
        multiple?: boolean;
      }) => Promise<{
        canceled: boolean;
        assets?: { uri: string; name?: string; file?: { text?: () => Promise<string> } }[];
      }>;
    };

    const res = await DocumentPicker.getDocumentAsync({
      type: ['application/json', 'text/plain', '*/*'],
      copyToCacheDirectory: true,
      multiple: false,
    });

    if (res.canceled || !res.assets?.[0]) {
      return fail('File selection cancelled.');
    }

    const asset = res.assets[0];
    const fileName = asset.name ?? 'backup.json';
    if (!fileName.toLowerCase().endsWith('.json')) {
      return fail('Please choose an encrypted Tinipigan .json backup file.');
    }

    let content = '';
    if (Platform.OS === 'web' && asset.file?.text) {
      content = await asset.file.text();
    } else {
      content = await FileSystem.readAsStringAsync(asset.uri, {
        encoding: FileSystem.EncodingType.UTF8,
      });
    }

    if (!content.trim()) {
      return fail('The selected .json file is empty.');
    }

    return ok({ fileName, content });
  } catch (err) {
    if (Platform.OS === 'android') {
      const safResult = await pickJsonViaAndroidFolder();
      if (safResult.ok) return safResult;
      if (safResult.error.toLowerCase().includes('cancelled')) return safResult;
      const reason = err instanceof Error ? err.message : '';
      if (reason.toLowerCase().includes('expodocumentpicker')) {
        return fail('Document picker requires a dev rebuild. Use the folder prompt or paste the JSON below.');
      }
      return safResult;
    }
    return fail('Could not open the file picker. You can still paste the encrypted JSON below.');
  }
}

async function pickJsonViaAndroidFolder(): Promise<ActionResult<PickedBackupFile>> {
  try {
    const perms = await FileSystem.StorageAccessFramework.requestDirectoryPermissionsAsync();
    if (!perms.granted) {
      return fail('Folder selection cancelled.');
    }
    const entries = await FileSystem.StorageAccessFramework.readDirectoryAsync(perms.directoryUri);
    const jsonUris = entries.filter((uri) => decodeURIComponent(uri).toLowerCase().endsWith('.json'));
    if (jsonUris.length === 0) {
      return fail('No .json file found in the selected folder.');
    }
    // Prefer a Tinipigan recovery/backup file when multiple .json files exist.
    const sorted = [...jsonUris].sort().reverse();
    const preferred =
      sorted.find((u) => decodeURIComponent(u).toLowerCase().includes('tinipigan-recovery-key')) ??
      sorted.find((u) => decodeURIComponent(u).toLowerCase().includes('tinipigan')) ??
      sorted[0];
    const decoded = decodeURIComponent(preferred);
    const fileName = decoded.split('/').pop() ?? 'recovery-key.json';
    const content = await FileSystem.readAsStringAsync(preferred, {
      encoding: FileSystem.EncodingType.UTF8,
    });
    if (!content.trim()) {
      return fail('The selected .json file is empty.');
    }
    return ok({ fileName, content });
  } catch {
    return fail('Could not read a .json file from that folder. You can paste the encrypted JSON below.');
  }
}
