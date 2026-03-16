import { defaultCategories, defaultSites } from '../data/defaultSites';
import {
  createCategoryList,
  normalizeUrl,
  siteMatchesKeyword,
} from '../utils/site';

describe('site utils', () => {
  it('can normalize url for deduplication', () => {
    expect(normalizeUrl('https://React.dev/docs/')).toBe(
      'https://react.dev/docs',
    );
    expect(normalizeUrl('https://react.dev/docs')).toBe(
      'https://react.dev/docs',
    );
  });

  it('can match keyword across multiple fields', () => {
    expect(siteMatchesKeyword(defaultSites[4], 'flink')).toBe(true);
    expect(siteMatchesKeyword(defaultSites[10], 'javascript')).toBe(true);
    expect(siteMatchesKeyword(defaultSites[0], 'kafka')).toBe(false);
  });

  it('can append custom categories to sidebar options', () => {
    const categories = createCategoryList(defaultCategories, [
      ...defaultSites,
      {
        id: 'custom-react-router',
        title: 'React Router',
        url: 'https://reactrouter.com/',
        category: '前端框架',
        tags: ['React', '路由'],
        description: 'React 路由文档',
        source: 'manual',
        createdAt: '2026-03-16T00:00:00.000Z',
        updatedAt: '2026-03-16T00:00:00.000Z',
      },
    ]);

    expect(categories.some((category) => category.name === '前端框架')).toBe(
      true,
    );
  });
});
