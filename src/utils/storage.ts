import type { AppStorageSchema } from '../types/nav';

export const APP_STORAGE_KEY = 'it-web-guide.storage.v1';

export const emptyStorage: AppStorageSchema = {
  customSites: [],
  hiddenSeedSiteIds: [],
};

/**
 * 本地存储读取要对异常和旧数据格式保持宽容，避免用户一次坏数据导致整个页面不可用。
 */
export function readAppStorage(): AppStorageSchema {
  if (typeof window === 'undefined') {
    return emptyStorage;
  }

  try {
    const rawValue = window.localStorage.getItem(APP_STORAGE_KEY);

    if (!rawValue) {
      return emptyStorage;
    }

    const parsedValue = JSON.parse(rawValue) as Partial<AppStorageSchema>;

    return {
      customSites: Array.isArray(parsedValue.customSites)
        ? parsedValue.customSites
        : [],
      hiddenSeedSiteIds: Array.isArray(parsedValue.hiddenSeedSiteIds)
        ? parsedValue.hiddenSeedSiteIds
        : [],
    };
  } catch {
    return emptyStorage;
  }
}

export function writeAppStorage(storage: AppStorageSchema): void {
  if (typeof window === 'undefined') {
    return;
  }

  window.localStorage.setItem(APP_STORAGE_KEY, JSON.stringify(storage));
}
