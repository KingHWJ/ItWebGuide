import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import App from '../App';
import { APP_STORAGE_KEY } from '../utils/storage';

describe('App', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('supports keyword search and category filtering', async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.type(
      screen.getByPlaceholderText('例如：Flink、Java、官方文档、算法'),
      'MDN',
    );

    expect(
      screen.getByRole('link', { name: /MDN Web Docs/i }),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole('link', { name: /PDAI/i }),
    ).not.toBeInTheDocument();

    await user.clear(
      screen.getByPlaceholderText('例如：Flink、Java、官方文档、算法'),
    );
    await user.click(screen.getByRole('button', { name: /Java 学习/ }));

    expect(
      screen.getByRole('link', { name: /Java 官方文档/i }),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole('link', { name: /Apache Flink Docs/i }),
    ).not.toBeInTheDocument();
  });

  it('supports adding a custom site and persisting it to local storage', async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.click(screen.getByRole('button', { name: '站点管理' }));
    await user.click(screen.getByRole('button', { name: '手工维护' }));
    await user.type(screen.getByLabelText('站点标题'), '自定义 React 文档');
    await user.type(
      screen.getByLabelText('站点网址'),
      'https://reactrouter.com/',
    );
    await user.type(screen.getByLabelText('分类'), '前端与文档');
    await user.type(screen.getByLabelText('标签'), 'React, 路由');
    await user.type(screen.getByLabelText('简介'), 'React Router 官方文档');
    await user.click(screen.getByRole('button', { name: '新增站点' }));

    expect(
      screen.getByRole('link', { name: /自定义 React 文档/i }),
    ).toBeInTheDocument();

    const storedValue = JSON.parse(
      window.localStorage.getItem(APP_STORAGE_KEY) ?? '{}',
    );
    expect(storedValue.customSites).toHaveLength(1);
    expect(storedValue.customSites[0].title).toBe('自定义 React 文档');
  });

  it('supports editing a default site and saving a local override', async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.click(screen.getByRole('button', { name: '站点管理' }));
    await user.click(screen.getByRole('button', { name: '编辑站点 PDAI' }));
    await user.clear(screen.getByLabelText('站点标题'));
    await user.type(screen.getByLabelText('站点标题'), 'PDAI 精选');
    await user.clear(screen.getByLabelText('简介'));
    await user.type(screen.getByLabelText('简介'), '本地覆盖后的 PDAI 入口');
    await user.click(screen.getByRole('button', { name: '保存修改' }));

    expect(
      screen.getByRole('link', { name: /PDAI 精选/i }),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole('link', { name: /^PDAI$/i }),
    ).not.toBeInTheDocument();

    const storedValue = JSON.parse(
      window.localStorage.getItem(APP_STORAGE_KEY) ?? '{}',
    );
    expect(storedValue.hiddenSeedSiteIds).toContain('pdai-tech');
    expect(storedValue.customSites[0].source).toBe('edited-seed');
  });

  it('supports selecting multiple custom sites and deleting them in bulk', async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.click(screen.getByRole('button', { name: '站点管理' }));
    await user.click(screen.getByRole('button', { name: '手工维护' }));

    await user.type(screen.getByLabelText('站点标题'), '站点一');
    await user.type(
      screen.getByLabelText('站点网址'),
      'https://example.com/one',
    );
    await user.type(screen.getByLabelText('分类'), '前端与文档');
    await user.type(screen.getByLabelText('标签'), '示例');
    await user.type(screen.getByLabelText('简介'), '第一个示例站点');
    await user.click(screen.getByRole('button', { name: '新增站点' }));

    await user.click(screen.getByRole('button', { name: '手工维护' }));
    await user.type(screen.getByLabelText('站点标题'), '站点二');
    await user.type(
      screen.getByLabelText('站点网址'),
      'https://example.com/two',
    );
    await user.type(screen.getByLabelText('分类'), '前端与文档');
    await user.type(screen.getByLabelText('标签'), '示例');
    await user.type(screen.getByLabelText('简介'), '第二个示例站点');
    await user.click(screen.getByRole('button', { name: '新增站点' }));

    await user.click(screen.getByRole('checkbox', { name: '选择站点 站点一' }));
    await user.click(screen.getByRole('checkbox', { name: '选择站点 站点二' }));
    await user.click(screen.getByRole('button', { name: '批量删除' }));

    expect(
      screen.queryByRole('link', { name: /站点一/i }),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByRole('link', { name: /站点二/i }),
    ).not.toBeInTheDocument();

    const storedValue = JSON.parse(
      window.localStorage.getItem(APP_STORAGE_KEY) ?? '{}',
    );
    expect(storedValue.customSites).toHaveLength(0);
  });
});
