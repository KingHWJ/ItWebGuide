import type { ImportResult, NavSite } from '../types/nav';
import { createSiteFromFormInput, normalizeUrl } from './site';

export interface ParsedImportData {
  sourceLabel: string;
  sites: NavSite[];
  invalid: number;
  errors: string[];
}

export interface ImportPreviewData {
  sourceLabel: string;
  sites: NavSite[];
  result: ImportResult;
}

export function parseImportContent(
  fileName: string,
  content: string,
): ParsedImportData {
  const normalizedFileName = fileName.toLowerCase();

  if (normalizedFileName.endsWith('.json')) {
    return parseCustomJson(content);
  }

  if (normalizedFileName.endsWith('.html')) {
    return parseBookmarkHtml(content);
  }

  try {
    return parseCustomJson(content);
  } catch {
    return parseBookmarkHtml(content);
  }
}

export function createImportPreview(
  existingSites: NavSite[],
  parsedImportData: ParsedImportData,
): ImportPreviewData {
  const existingUrlSet = new Set(
    existingSites.map((site) => normalizeUrl(site.url)),
  );
  const importUrlSet = new Set<string>();
  const uniqueSites: NavSite[] = [];
  let duplicated = 0;

  parsedImportData.sites.forEach((site) => {
    const normalizedUrl = normalizeUrl(site.url);

    if (existingUrlSet.has(normalizedUrl) || importUrlSet.has(normalizedUrl)) {
      duplicated += 1;
      return;
    }

    importUrlSet.add(normalizedUrl);
    uniqueSites.push(site);
  });

  return {
    sourceLabel: parsedImportData.sourceLabel,
    sites: uniqueSites,
    result: {
      total: parsedImportData.sites.length + parsedImportData.invalid,
      imported: uniqueSites.length,
      duplicated,
      invalid: parsedImportData.invalid,
      errors: parsedImportData.errors,
    },
  };
}

export function parseBookmarkHtml(bookmarkHtml: string): ParsedImportData {
  const parser = new DOMParser();
  const document = parser.parseFromString(bookmarkHtml, 'text/html');
  const anchorElements = Array.from(document.querySelectorAll('a[href]'));
  const sites: NavSite[] = [];
  const errors: string[] = [];

  anchorElements.forEach((anchorElement, index) => {
    const title =
      anchorElement.textContent?.trim() ||
      anchorElement.getAttribute('title')?.trim();
    const url = anchorElement.getAttribute('href')?.trim();

    if (!title || !url) {
      errors.push(`书签第 ${index + 1} 项缺少标题或网址，已跳过。`);
      return;
    }

    try {
      normalizeUrl(url);
    } catch {
      errors.push(`书签 ${title} 的网址不合法，已跳过。`);
      return;
    }

    const category = inferBookmarkCategory(anchorElement);

    sites.push(
      createSiteFromFormInput(
        {
          title,
          url,
          category,
          tags: [category, '书签导入'],
          description: `从浏览器书签导入：${title}`,
        },
        {
          source: 'imported',
        },
      ),
    );
  });

  return {
    sourceLabel: '书签 HTML',
    sites,
    invalid: errors.length,
    errors,
  };
}

export function parseCustomJson(jsonContent: string): ParsedImportData {
  const parsedValue = JSON.parse(jsonContent) as unknown;
  const sourceArray = Array.isArray(parsedValue)
    ? parsedValue
    : isObject(parsedValue) && Array.isArray(parsedValue.sites)
      ? parsedValue.sites
      : null;

  if (!sourceArray) {
    throw new Error('JSON 内容必须是数组，或者包含 sites 数组。');
  }

  const sites: NavSite[] = [];
  const errors: string[] = [];

  sourceArray.forEach((item, index) => {
    if (!isObject(item)) {
      errors.push(`JSON 第 ${index + 1} 项不是对象，已跳过。`);
      return;
    }

    const title = typeof item.title === 'string' ? item.title.trim() : '';
    const url = typeof item.url === 'string' ? item.url.trim() : '';
    const category =
      typeof item.category === 'string' && item.category.trim()
        ? item.category.trim()
        : '未分类';
    const description =
      typeof item.description === 'string' && item.description.trim()
        ? item.description.trim()
        : `从 JSON 导入：${title || `第 ${index + 1} 项`}`;

    if (!title || !url) {
      errors.push(`JSON 第 ${index + 1} 项缺少 title 或 url，已跳过。`);
      return;
    }

    try {
      normalizeUrl(url);
    } catch {
      errors.push(`JSON 第 ${index + 1} 项的网址不合法，已跳过。`);
      return;
    }

    sites.push(
      createSiteFromFormInput(
        {
          title,
          url,
          category,
          tags: normalizeJsonTags(item.tags),
          description,
        },
        {
          source: 'imported',
        },
      ),
    );
  });

  return {
    sourceLabel: 'JSON 数据',
    sites,
    invalid: errors.length,
    errors,
  };
}

function inferBookmarkCategory(anchorElement: Element): string {
  let currentElement: Element | null = anchorElement.parentElement;

  while (currentElement) {
    const parentElement = currentElement.parentElement;

    if (parentElement?.tagName.toLowerCase() === 'dl') {
      const previousElement = parentElement.previousElementSibling;
      const titleElement =
        previousElement?.tagName.toLowerCase() === 'h3'
          ? previousElement
          : (previousElement?.querySelector('h3') ?? null);

      if (titleElement?.textContent?.trim()) {
        return titleElement.textContent.trim();
      }
    }

    currentElement = parentElement;
  }

  return '未分类';
}

function normalizeJsonTags(tags: unknown): string[] {
  if (Array.isArray(tags)) {
    return tags
      .filter((tag): tag is string => typeof tag === 'string')
      .map((tag) => tag.trim());
  }

  if (typeof tags === 'string') {
    return tags
      .split(',')
      .map((tag) => tag.trim())
      .filter(Boolean);
  }

  return [];
}

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}
