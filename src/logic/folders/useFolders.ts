import { router, useIsFocused } from 'expo-router';
import { useEffect, useState } from 'react';

import { confirmFolderDelete, type FolderSummary } from './folderLogic';
import { listFolders, softDeleteFolder } from './folderRepository';

export function useFolders() {
  const isFocused = useIsFocused();
  const [folders, setFolders] = useState<FolderSummary[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  async function refreshFolders() {
    const result = await listFolders();
    if (!result.ok) {
      setErrorMessage(result.error);
      setIsLoading(false);
      return;
    }

    setErrorMessage(null);
    setFolders(result.data);
    setIsLoading(false);
  }

  useEffect(() => {
    if (!isFocused) return;

    let isMounted = true;

    async function load() {
      const result = await listFolders();
      if (!isMounted) return;

      if (!result.ok) {
        setErrorMessage(result.error);
      } else {
        setErrorMessage(null);
        setFolders(result.data);
      }
      setIsLoading(false);
    }

    load();

    return () => {
      isMounted = false;
    };
  }, [isFocused]);

  function openNewFolder() {
    router.push('/folders/new');
  }

  function openFolder(folderId: string) {
    router.push(`/folders/${folderId}`);
  }

  function handleRequestDelete(folder: FolderSummary) {
    confirmFolderDelete(folder.name, async () => {
      const result = await softDeleteFolder(folder.id);
      if (!result.ok) {
        setErrorMessage(result.error);
        return;
      }
      await refreshFolders();
    });
  }

  return {
    folders,
    isLoading,
    errorMessage,
    openNewFolder,
    openFolder,
    handleRequestDelete,
  };
}
