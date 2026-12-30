# 慢慢集 · 多项目入口

线上首页：**https://codefunny.github.io/keyboard-trainer/**

集中展示可访问的学习与效率项目。支持项目分类、关键词搜索、本地收藏、最近访问入口，以及手机布局。首页为真实项目提供入口，尚未完成的新点子只作非点击占位展示。

## 技术框架

- **界面**：原生 HTML5、CSS3 与 JavaScript（ES2015+），不依赖 React/Vue、UI 组件库或打包工具。
- **样式**：CSS Grid / Flexbox、CSS 自绘插图、媒体查询与 `prefers-reduced-motion`，无需外部字体、图片或 CDN。
- **项目数据**：`projects.js` 通过 UMD 风格导出配置，同时兼容浏览器和 Node.js 测试。
- **状态**：浏览器 `localStorage` 保存项目收藏和最近点击；存储不可用时仍可正常访问项目。
- **测试**：Node.js 内置测试运行器；交互验证复用英语项目的 JSDOM 开发依赖。
- **资源隔离**：首页 CSS/JS 发布在 `portal-assets/`，带版本参数，避免与旧键盘站同名缓存冲突；项目卡片在 HTML 中提供静态入口，脚本失败时仍可访问。根路径的兼容加载器识别缓存的旧首页或键盘页面，再加载正确的独立资源。
- **部署**：GitHub Actions + GitHub Pages，纯静态托管，无后端、数据库、API Key 或服务器进程。

## 目录

- `index.html`：页面结构与可访问性标签。
- `style.css`：布局、卡片、CSS 插图和响应式样式。
- `projects.js`：项目元数据与筛选函数。
- `app.js`：页面渲染、筛选、收藏与最近访问。
- `legacy.js`：发布为根路径 `app.js`，兼容仍引用旧地址的缓存页面。
- `tests/`：配置、链接及浏览器 DOM 交互检查。

## 添加项目

在 `projects.js` 的 `projects` 数组添加配置，`id` 保持唯一，`href` 使用**相对于发布根目录**的路径。项目卡片由配置自动生成。分类筛选按钮从配置自动生成。然后在 `.github/workflows/pages.yml` 将新项目的静态资源复制到相同路径，并添加路径触发条件。

当前入口：

- `english-path/`：Leaf 英语读写。
- `keyboard-trainer/`：KEYFLOW 键盘训练。

根目录由项目入口使用；原来根目录的键盘训练已迁至 `keyboard-trainer/`。键盘训练的浏览器记录按同源保存，因此迁移路径不会更换其原来的 localStorage 键。

## 运行、测试与部署

开发时从仓库根目录运行 `python3 -m http.server 8000`，访问 `http://localhost:8000/portal/` 可查看布局；相对项目链接按**发布根路径**配置，在本地完整验证跳转时应使用与 Actions 相同的静态目录结构。

```sh
npm --prefix english-path ci --ignore-scripts
node --test portal/tests/*.test.js
```

推送 `master` 后由仓库 GitHub Pages 工作流运行测试并发布。只发布网页与项目配置，不发布依赖或用户收藏数据。
