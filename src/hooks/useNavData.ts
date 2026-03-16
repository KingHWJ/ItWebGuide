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

  function deleteCustomSite(siteId: string) {
    setStorage((currentStorage) => ({
      ...currentStorage,
      customSites: currentStorage.customSites.filter(
        (site) => site.id !== siteId,
      ),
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
    deleteCustomSite,
    hideSeedSite,
    restoreSeedSite,
    importSites,
  };
}
