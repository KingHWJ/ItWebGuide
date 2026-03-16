# IT Web Guide

`IT Web Guide` 是一个面向个人使用的技术导航站。第一版采用 `Vite + React + TypeScript` 构建，优先解决“把常用技术网站集中到一个页面里快速中转”的问题，同时保留良好的工程结构，方便持续学习前端和后续扩展。

## 当前能力

- 分类卡片导航
- 标题、域名、分类、标签、简介搜索
- 本地浏览器存储
- 手工新增、编辑、删除个人站点
- 默认种子站点隐藏与恢复
- 导入 Chrome/Edge 书签 HTML
- 导入与导出 JSON
- 导入前去重预览
- 中文业务文档与基础测试

## 启动项目

```bash
pnpm install
pnpm dev
```

本地开发启动后，浏览器访问终端提示的地址即可。

## 常用命令

```bash
pnpm dev
pnpm build
pnpm lint
pnpm test:run
pnpm format
```

## 目录说明

```text
src/
  components/    页面组件
  data/          默认种子数据
  hooks/         状态与数据管理
  styles/        全局样式
  types/         类型定义
  utils/         工具函数、导入导出解析
  __tests__/     单元测试与交互测试
docs/
  01-产品说明.md
  02-技术设计.md
  03-业务流程.md
  04-Git规范.md
  05-学习路线.md
```

## 数据策略

- 默认站点数据跟随仓库维护，适合沉淀你长期使用的技术入口。
- 个人手工新增和导入的数据保存在浏览器 `localStorage` 中。
- 导入时按规范化 URL 去重，避免重复站点污染导航列表。

## Git 维护约定

- 分支命名：`dev-具体功能-版本`
- 提交方式：按小模块拆分，小功能完成后立即提交
- 提交信息：中文

说明：如果由 Codex 代理在当前桌面环境里代为创建分支，实际分支名会使用兼容形式 `codex/dev-具体功能-版本`。
