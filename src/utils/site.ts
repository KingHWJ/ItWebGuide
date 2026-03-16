import type { NavCategory, NavSite } from '../types/nav';

export function buildCategoryMap(categories: NavCategory[]): Map<string, NavCategory> {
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
  return [...sites].sort((left, right) => left.title.localeCompare(right.title, 'zh-CN'));
}

export function createCategoryCountMap(sites: NavSite[]): Map<string, number> {
  return sites.reduce((categoryCountMap, site) => {
    categoryCountMap.set(site.category, (categoryCountMap.get(site.category) ?? 0) + 1);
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
