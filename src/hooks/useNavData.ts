import { useEffect, useState } from 'react';
import type { NavSite, SiteFormInput } from '../types/nav';
import { readAppStorage, writeAppStorage } from '../utils/storage';
import { createSiteFromFormInput, sortSitesByTitle } from '../utils/site';

export function useNavData(seedSites: NavSite[]) {
  const [storage, setStorage] = useState(readAppStorage);

  useEffect(() => {
    writeAppStorage(storage);
  }, [storage]);

  const visibleSeedSites = seedSites.filter((site) => !storage.hiddenSeedSiteIds.includes(site.id));
  const hiddenSeedSites = seedSites.filter((site) => storage.hiddenSeedSiteIds.includes(site.id));
  const allSites = sortSitesByTitle([...visibleSeedSites, ...storage.customSites]);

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

  function deleteCustomSite(siteId: string) {
    setStorage((currentStorage) => ({
      ...currentStorage,
      customSites: currentStorage.customSites.filter((site) => site.id !== siteId),
    }));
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
      hiddenSeedSiteIds: currentStorage.hiddenSeedSiteIds.filter((id) => id !== siteId),
    }));
  }

  return {
    allSites,
    customSites: sortSitesByTitle(storage.customSites),
    hiddenSeedSites: sortSitesByTitle(hiddenSeedSites),
    createManualSite,
    updateCustomSite,
    deleteCustomSite,
    hideSeedSite,
    restoreSeedSite,
  };
}
