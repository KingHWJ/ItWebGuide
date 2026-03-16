import { defaultSites } from '../data/defaultSites';
import {
  createImportPreview,
  parseBookmarkHtml,
  parseCustomJson,
} from '../utils/importers';

describe('importers', () => {
  it('can parse bookmark html and infer category', () => {
    const bookmarkHtml = `
      <!DOCTYPE NETSCAPE-Bookmark-file-1>
      <DL>
        <DT><H3>前端与文档</H3></DT>
        <DL>
          <DT><A HREF="https://vite.dev/">Vite</A></DT>
          <DT><A HREF="https://react.dev/">React</A></DT>
        </DL>
      </DL>
    `;

    const parsedResult = parseBookmarkHtml(bookmarkHtml);

    expect(parsedResult.invalid).toBe(0);
    expect(parsedResult.sites).toHaveLength(2);
    expect(parsedResult.sites[0].category).toBe('前端与文档');
    expect(parsedResult.sites[0].source).toBe('imported');
  });

  it('can parse custom json and skip invalid rows', () => {
    const jsonContent = JSON.stringify([
      {
        title: 'React Router',
        url: 'https://reactrouter.com/',
        category: '前端框架',
        tags: ['React', '路由'],
      },
      {
        title: '非法数据',
      },
    ]);

    const parsedResult = parseCustomJson(jsonContent);

    expect(parsedResult.sites).toHaveLength(1);
    expect(parsedResult.invalid).toBe(1);
    expect(parsedResult.errors[0]).toContain('缺少 title 或 url');
  });

  it('can preview duplicates before import', () => {
    const parsedResult = parseCustomJson(
      JSON.stringify([
        {
          title: 'Flink Docs',
          url: 'https://nightlies.apache.org/flink/flink-docs-release-1.20/',
          category: '数据开发',
        },
        {
          title: 'Vite',
          url: 'https://vite.dev/',
          category: '前端与文档',
        },
        {
          title: 'Vite Again',
          url: 'https://vite.dev/',
          category: '前端与文档',
        },
      ]),
    );

    const preview = createImportPreview(defaultSites, parsedResult);

    expect(preview.result.imported).toBe(1);
    expect(preview.result.duplicated).toBe(2);
    expect(preview.sites[0].title).toBe('Vite');
  });
});
