import { useEffect, useState } from 'react';
import type { NavSite, SiteFormInput } from '../types/nav';
import { readAppStorage, writeAppStorage } from '../utils/storage';
import {
  createSiteFromFormInput,
  normalizeUrl,
  sortSitesByTitle,
} from '../utils/site';

export function useNavData(seedSites: NavSite[]) {
  const [storage, setStorage] = useState(readAppStorage);

  useEffect(() => {
    writeAppStorage(storage);
  }, [storage]);

  const visibleSeedSites = seedSites.filter(
    (site) => !storage.hiddenSeedSiteIds.includes(site.id),
  );
  const hiddenSeedSites = seedSites.filter((site) =>
    storage.hiddenSeedSiteIds.includes(site.id),
  );
  const allSites = sortSitesByTitle([
    ...visibleSeedSites,
    ...storage.customSites,
  ]);

  function createManualSite(siteFormInput: SiteFormInput) {
    setStorage((currentStorage) => ({
      ...currentStorage,
      customSites: [
        ...currentStorage.customSites,
        createSiteFromFormInput(siteFormInput, {
          source: 'manual',
        }),
      ],
    }));
  }

  function updateCustomSite(siteId: string, siteFormInput: SiteFormInput) {
    setStorage((currentStorage) => ({
      ...currentStorage,
      customSites: currentStorage.customSites.map((site) =>
        site.id === siteId
          ? createSiteFromFormInput(siteFormInput, {
              source: site.source,
              id: site.id,
              createdAt: site.createdAt,
            })
          : site,
      ),
    }));
  }

  /**
   * 编辑默认站点时，不直接修改仓库里的种子数据。
   * 这里会在本地生成一份覆盖版本，并把原始种子站点隐藏掉。
   */
  function editSeedSite(siteId: string, siteFormInput: SiteFormInput) {
    const targetSeedSite = seedSites.find((site) => site.id === siteId);

    if (!targetSeedSite) {
      return;
    }

    setStorage((currentStorage) => {
      const editedSeedSite = createSiteFromFormInput(siteFormInput, {
        source: 'edited-seed',
        id: targetSeedSite.id,
        createdAt: targetSeedSite.createdAt,
      });

      const hasEditedVersion = currentStorage.customSites.some(
        (site) => site.id === siteId,
      );

      return {
        ...currentStorage,
        customSites: hasEditedVersion
          ? currentStorage.customSites.map((site) =>
              site.id === siteId ? editedSeedSite : site,
            )
          : [...currentStorage.customSites, editedSeedSite],
        hiddenSeedSiteIds: currentStorage.hiddenSeedSiteIds.includes(siteId)
          ? currentStorage.hiddenSeedSiteIds
          : [...currentStorage.hiddenSeedSiteIds, siteId],
      };
    });
  }

  function deleteCustomSite(siteId: string) {
    setStorage((currentStorage) => {
      const targetSite = currentStorage.customSites.find(
        (site) => site.id === siteId,
      );

      return {
        ...currentStorage,
        customSites: currentStorage.customSites.filter(
          (site) => site.id !== siteId,
        ),
        hiddenSeedSiteIds:
          targetSite?.source === 'edited-seed'
            ? currentStorage.hiddenSeedSiteIds.filter((id) => id !== siteId)
            : currentStorage.hiddenSeedSiteIds,
      };
    });
  }

  /**
   * 批量删除只作用于个人站点存储层。
   * 如果删除的是默认站点覆盖项，需要顺带恢复原始种子站点的显示。
   */
  function bulkDeleteCustomSites(siteIds: string[]) {
    const siteIdSet = new Set(siteIds);

    setStorage((currentStorage) => {
      const deletedSites = currentStorage.customSites.filter((site) =>
        siteIdSet.has(site.id),
      );
      const editedSeedSiteIds = deletedSites
        .filter((site) => site.source === 'edited-seed')
        .map((site) => site.id);

      return {
        ...currentStorage,
        customSites: currentStorage.customSites.filter(
          (site) => !siteIdSet.has(site.id),
        ),
        hiddenSeedSiteIds: currentStorage.hiddenSeedSiteIds.filter(
          (id) => !editedSeedSiteIds.includes(id),
        ),
      };
    });
  }

  function hideSeedSite(siteId: string) {
    setStorage((currentStorage) => ({
      ...currentStorage,
      hiddenSeedSiteIds: currentStorage.hiddenSeedSiteIds.includes(siteId)
        ? currentStorage.hiddenSeedSiteIds
        : [...currentStorage.hiddenSeedSiteIds, siteId],
    }));
  }

  function restoreSeedSite(siteId: string) {
    setStorage((currentStorage) => ({
      ...currentStorage,
      hiddenSeedSiteIds: currentStorage.hiddenSeedSiteIds.filter(
        (id) => id !== siteId,
      ),
    }));
  }

  function importSites(importedSites: NavSite[]) {
    setStorage((currentStorage) => {
      const existingUrlSet = new Set(
        [...seedSites, ...currentStorage.customSites].map((site) =>
          normalizeUrl(site.url),
        ),
      );

      return {
        ...currentStorage,
        customSites: [
          ...currentStorage.customSites,
          ...importedSites.filter(
            (site) => !existingUrlSet.has(normalizeUrl(site.url)),
          ),
        ],
      };
    });
  }

  return {
    allSites,
    customSites: sortSitesByTitle(storage.customSites),
    visibleSeedSites: sortSitesByTitle(visibleSeedSites),
    hiddenSeedSites: sortSitesByTitle(hiddenSeedSites),
    createManualSite,
    updateCustomSite,
    editSeedSite,
    deleteCustomSite,
    bulkDeleteCustomSites,
    hideSeedSite,
    restoreSeedSite,
    importSites,
  };
}
