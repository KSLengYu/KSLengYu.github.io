# KSLengYu.github.io

个人网站源码（Astro 5 + GitHub Pages），线上地址：[kslengyu.github.io](https://kslengyu.github.io)。包含罗小黑主题切换（`LxhThemeSwitcher.astro`、32 张动态贴纸与翠绿 OG 分享图）及浅/深色模式，支持中英双语切换与 GitHub 仓库自动同步。

## 特性

- **自动跟随 GitHub 仓库更新**：通过 `scripts/sync-github.mjs` 拉取 `KSLengYu` 全部活跃公开仓库、Stars、License、最新 Release 与 GitHub 渲染版 README。
- **站内项目文档与 Releases 页**：每个项目自动生成 `/projects/<repo>/` 与 `/projects/<repo>/releases/`，以及专属 1200×630 OG 分享图（`public/og/<repo>.png`）。
- **每 6 小时自动重建**：GitHub Actions 通过 `cron: '0 */6 * * *'` 定时同步新仓库与新 Release，并运行 `scripts/check-links.mjs` 检查站内死链。

## 本地开发与同步

```bash
npm install
npm run sync     # 同步最新 GitHub 仓库、README、Releases 并生成专属 OG 图
npm run dev      # 启动本地开发服务器 (http://localhost:4321)
npm run build    # 构建 dist/ 并运行站内死链检查
npm run preview  # 本地预览构建产物
```

## 仓库过滤与自定义文案

- 编辑 `src/data/repo-overrides.json`：
  - `hiddenRepos`：默认隐藏不展示的旧 Fork / 站内源码仓库，删除名字即可自动上站。
  - `overrides`：为重点项目设置排序、精选标识、中英摘要及上游 PR 归属；未在 `overrides` 里的新仓库会自动同步并显示。
- **新增博客文章**：在 `src/content/posts/` 下新建 `.md` 文件即可。

## 许可与素材声明

- 站点源码按 [MIT License](LICENSE) 开源（Copyright (c) 2026 KSLengYu），仅覆盖源码本身。
- 罗小黑 / 嘿咻贴纸素材（`public/lxh/`、`public/heixiu.png`）版权归原权利人（MTJJ / 罗小黑战记）所有，仅作个人非商业展示，不适用任何代码开源许可协议。
