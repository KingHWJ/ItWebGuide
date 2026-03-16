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

    await user.click(screen.getByRole('button', { name: '打开管理面板' }));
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
});
