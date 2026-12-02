import { router, useIsFocused } from 'expo-router';
import { useEffect, useState } from 'react';

import {
  confirmFolderDelete,
  getRecordRoute,
  type FolderSummary,
  type PickableRecord,
} from './folderLogic';
import {
  listFolders,
  listTopLevelUnfiledItems,
  softDeleteFolder,
} from './folderRepository';

export function useFolders() {
  const isFocused = useIsFocused();
  const [folders, setFolders] = useState<FolderSummary[]>([]);
  const [topLevelItems, setTopLevelItems] = useState<PickableRecord[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  async function refreshFolders() {
    const [foldersRes, unfiledRes] = await Promise.all([
      listFolders(),
      listTopLevelUnfiledItems(),
    ]);

    if (!foldersRes.ok) {
      setErrorMessage(foldersRes.error);
      setIsLoading(false);
      return;
    }

    setErrorMessage(null);
    setFolders(foldersRes.data);
    setTopLevelItems(unfiledRes.ok ? unfiledRes.data : []);
    setIsLoading(false);
  }

  useEffect(() => {
    if (!isFocused) return;

    let isMounted = true;

    async function load() {
      const [foldersRes, unfiledRes] = await Promise.all([
        listFolders(),
        listTopLevelUnfiledItems(),
      ]);
      if (!isMounted) return;

      if (!foldersRes.ok) {
        setErrorMessage(foldersRes.error);
      } else {
        setErrorMessage(null);
        setFolders(foldersRes.data);
        setTopLevelItems(unfiledRes.ok ? unfiledRes.data : []);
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

  function openTopLevelItem(item: PickableRecord) {
    router.push(getRecordRoute(item.targetType, item.targetId));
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
    topLevelItems,
    isLoading,
    errorMessage,
    openNewFolder,
    openFolder,
    openTopLevelItem,
    handleRequestDelete,
  };
}
