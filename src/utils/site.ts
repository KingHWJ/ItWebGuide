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
