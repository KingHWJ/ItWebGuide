import type {
  NavCategory,
  NavSite,
  NavSiteSource,
  SiteFormInput,
} from '../types/nav';

export function buildCategoryMap(
  categories: NavCategory[],
): Map<string, NavCategory> {
  return new Map(categories.map((category) => [category.name, category]));
}

export function groupSitesByCategory(sites: NavSite[]): Map<string, NavSite[]> {
  const groupedSites = new Map<string, NavSite[]>();

  sites.forEach((site) => {
    const currentSites = groupedSites.get(site.category) ?? [];
    currentSites.push(site);
    groupedSites.set(site.category, currentSites);
  });

  return groupedSites;
}

export function sortSitesByTitle(sites: NavSite[]): NavSite[] {
  return [...sites].sort((left, right) =>
    left.title.localeCompare(right.title, 'zh-CN'),
  );
}

export function createCategoryCountMap(sites: NavSite[]): Map<string, number> {
  return sites.reduce((categoryCountMap, site) => {
    categoryCountMap.set(
      site.category,
      (categoryCountMap.get(site.category) ?? 0) + 1,
    );
    return categoryCountMap;
  }, new Map<string, number>());
}

/**
 * 搜索时同时覆盖标题、域名、标签、简介和分类，保证入口查找足够直接。
 */
export function siteMatchesKeyword(site: NavSite, keyword: string): boolean {
  const normalizedKeyword = keyword.trim().toLowerCase();

  if (!normalizedKeyword) {
    return true;
  }

  const searchableParts = [
    site.title,
    site.url,
    site.category,
    site.description,
    ...site.tags,
  ].map((item) => item.toLowerCase());

  return searchableParts.some((item) => item.includes(normalizedKeyword));
}

export function createSiteFromFormInput(
  siteFormInput: SiteFormInput,
  options: {
    source: NavSiteSource;
    id?: string;
    createdAt?: string;
  },
): NavSite {
  const now = new Date().toISOString();

  return {
    id: options.id ?? createSiteId(siteFormInput.title),
    title: siteFormInput.title.trim(),
    url: siteFormInput.url.trim(),
    category: siteFormInput.category.trim(),
    tags: siteFormInput.tags.map((tag) => tag.trim()).filter(Boolean),
    description: siteFormInput.description.trim(),
    source: options.source,
    createdAt: options.createdAt ?? now,
    updatedAt: now,
  };
}

export function normalizeUrl(url: string): string {
  const parsedUrl = new URL(url);
  const normalizedPath = parsedUrl.pathname.replace(/\/+$/, '') || '/';

  parsedUrl.hash = '';
  parsedUrl.protocol = parsedUrl.protocol.toLowerCase();
  parsedUrl.hostname = parsedUrl.hostname.toLowerCase();
  parsedUrl.pathname = normalizedPath;

  if (
    (parsedUrl.protocol === 'https:' && parsedUrl.port === '443') ||
    (parsedUrl.protocol === 'http:' && parsedUrl.port === '80')
  ) {
    parsedUrl.port = '';
  }

  return parsedUrl.toString().replace(/\/$/, '');
}

export function createCategoryList(
  defaultCategories: NavCategory[],
  sites: NavSite[],
): NavCategory[] {
  const categoryMap = new Map(
    defaultCategories.map((category) => [category.name, category]),
  );

  sites.forEach((site) => {
    if (!categoryMap.has(site.category)) {
      categoryMap.set(site.category, {
        id: createCategoryId(site.category),
        name: site.category,
        sortOrder: defaultCategories.length + categoryMap.size,
        description: '由个人手工维护或导入生成的自定义分类。',
      });
    }
  });

  return [...categoryMap.values()].sort(
    (left, right) => left.sortOrder - right.sortOrder,
  );
}

function createSiteId(title: string): string {
  return `${slugify(title)}-${createUniqueSuffix()}`;
}

function createCategoryId(categoryName: string): string {
  return slugify(categoryName);
}

function slugify(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9\u4e00-\u9fa5]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function createUniqueSuffix(): string {
  if (
    typeof crypto !== 'undefined' &&
    typeof crypto.randomUUID === 'function'
  ) {
    return crypto.randomUUID().slice(0, 8);
  }

  return `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}
