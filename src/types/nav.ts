export type NavSiteSource = 'seed' | 'manual' | 'imported' | 'edited-seed';

/**
 * 单个导航站点的数据模型。
 * 这个类型会贯穿展示、搜索、导入导出和本地存储。
 */
export interface NavSite {
  id: string;
  title: string;
  url: string;
  category: string;
  tags: string[];
  description: string;
  source: NavSiteSource;
  createdAt: string;
  updatedAt: string;
}

/**
 * 分类只保留最必要的信息，后续如果要扩展图标或颜色，可以在这里继续补充。
 */
export interface NavCategory {
  id: string;
  name: string;
  sortOrder: number;
  description: string;
}

export interface ImportPayload {
  bookmarkHtml?: string;
  customJson?: string;
}

export interface ImportResult {
  total: number;
  imported: number;
  duplicated: number;
  invalid: number;
  errors: string[];
}

export interface AppStorageSchema {
  customSites: NavSite[];
  hiddenSeedSiteIds: string[];
}

export interface SiteFormInput {
  title: string;
  url: string;
  category: string;
  tags: string[];
  description: string;
}
