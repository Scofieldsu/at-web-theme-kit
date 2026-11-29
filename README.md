<div align="center">

<h1>at-web-theme-kit</h1>

<p><b>能直接复刻的控制台前端设计系统</b>：四套主题、设计规则、可运行的起步工程</p>

<p><sub>Design system &amp; starter for dense admin consoles · 4 themes · tokens · patterns · runnable starter</sub></p>

<p>
  <img src="https://img.shields.io/badge/Vue-3.4-42b883?style=flat-square&logo=vuedotjs&logoColor=white" alt="Vue 3.4">
  <img src="https://img.shields.io/badge/Vite-5-646cff?style=flat-square&logo=vite&logoColor=white" alt="Vite 5">
  <img src="https://img.shields.io/badge/Ant%20Design%20Vue-4-1677ff?style=flat-square&logo=antdesign&logoColor=white" alt="Ant Design Vue 4">
  <img src="https://img.shields.io/badge/TypeScript-5.4-3178c6?style=flat-square&logo=typescript&logoColor=white" alt="TypeScript 5.4">
  <img src="https://img.shields.io/badge/Vben%20Admin-2.11.5-0960bd?style=flat-square" alt="Vben Admin 2.11.5">
  <img src="https://img.shields.io/badge/themes-4-6366f1?style=flat-square" alt="4 themes">
  <img src="https://img.shields.io/badge/styling-CSS%20variables-264de4?style=flat-square&logo=css&logoColor=white" alt="CSS variables">
</p>

<p>
  <a href="#快速开始">快速开始</a> ·
  <a href="#四套主题">四套主题</a> ·
  <a href="#组件与页面模式">组件与页面模式</a> ·
  <a href="#设计原则">设计原则</a> ·
  <a href="#文档">文档</a> ·
  <a href="https://github.com/Scofieldsu/at-web">实战项目 at-web</a>
</p>

</div>

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/images/hero-dark.webp">
  <img src="docs/images/hero-light.webp" alt="起步工程在晴空、曜石、水墨、绯红四套主题下的总览、流程设置、任务列表等页面" width="100%">
</picture>

这套风格从 [at-web](https://github.com/Scofieldsu/at-web) 中抽出来，面向运维、测试、配置管理这类内部控制台：信息密度高，每天长时间使用。仓库里有三样东西：讲清楚“为什么这样设计”的文档，写页面必须遵守的规则，以及一个装完依赖就能跑、和 at-web 外观一致的起步工程。新项目从这里开始，第一天就有完整的主题、导航、登录页和常用页面模式。

<table>
  <tr>
    <td width="33%" valign="top">
      <h3>设计文档</h3>
      设计思路、核心规则、令牌表、组件与页面模式、如何新增主题、素材清单，共 6 篇。<br><br>
      <a href="docs/">docs/</a>
    </td>
    <td width="33%" valign="top">
      <h3>起步工程</h3>
      Vben Admin 2.11.5，内置四套主题、示例页和本地 mock，不需要后端。<code>pnpm dev</code> 就能看到截图里的样子。<br><br>
      <a href="starter/">starter/</a>
    </td>
    <td width="33%" valign="top">
      <h3>可拷贝素材</h3>
      starter 里承载风格的 72 个文件，路径与 starter 一致，可以直接覆盖到已有的 Vben 项目。<br><br>
      <a href="assets/">assets/</a>
    </td>
  </tr>
</table>

## 快速开始

需要 Node.js 18.12+ 和 pnpm 9+。

**新项目从零开始（推荐）**：复制 `starter/` 作为新项目。

```bash
git clone https://github.com/Scofieldsu/at-web-theme-kit.git
cp -r at-web-theme-kit/starter my-console
cd my-console
pnpm i
pnpm dev          # http://localhost:5173，登录 admin / 123456
```

Windows PowerShell 下复制目录用 `Copy-Item -Recurse at-web-theme-kit\starter my-console`。然后按 [starter/README.md](starter/README.md) 改名、换菜单、接后端。

**已有的 Vben Admin 2.11.5 项目**：把 `assets/` 覆盖到项目根目录，再做 [docs/06-assets.md](docs/06-assets.md) 列出的几处手工改动。这条路径已在官方 v2.11.5 上验证过，可以构建和运行。

**其他技术栈**：只取令牌和规则。`assets/src/design/themes/*.less` 里是纯 CSS 变量，任何框架都能用；按 [docs/02-core-rules.md](docs/02-core-rules.md) 写页面，组件库的覆盖方式参考 `linear-components.css`。

## 四套主题

<p align="center">
  <img src="docs/images/themes.webp" alt="总览页在晴空、曜石、水墨、绯红四套主题间切换" width="100%">
</p>

四套主题定义的 CSS 变量名完全相同，挂在 `<html data-app-theme="...">` 上。页面只引用变量名，换主题时只换变量的值，再加少量框架层差异：菜单着色、标签形态、标题字体。

| | 晴空 Sky（默认） | 曜石 Obsidian | 水墨 Ink | 绯红 Crimson |
| --- | --- | --- | --- | --- |
| 气质 | 清爽，分区多彩 | 深色，低眩光 | 宣纸国画，素雅 | 企业控制台，利落 |
| 底色 | 白卡片、浅灰页面 | 冷调中性灰分三层 | 熟宣卡片、生宣页面，带纸纹与墨晕 | 白卡片、偏冷浅灰页面 |
| 强调色 | ![#6366f1](https://img.shields.io/badge/%236366f1-6366f1?style=flat-square) | ![#7c80f7](https://img.shields.io/badge/%237c80f7-7c80f7?style=flat-square) | ![#2f2b26](https://img.shields.io/badge/%232f2b26-2f2b26?style=flat-square) 朱砂作印 | ![#bb2838](https://img.shields.io/badge/%23bb2838-bb2838?style=flat-square) |
| 一级菜单 | 文字和图标按模块上色 | 只给图标上色，文字灰阶 | 不上色，选中项一笔朱砂 | 选中项绯红字加下划线 |
| 中心页标签 | 选中项模块色填充 | 同晴空 | 同晴空，色相换成矿物色 | 下划线式，不填色 |
| 标题字体 | 系统黑体 | 系统黑体 | 宋体 | 系统黑体 |

几条取舍：曜石不用纯黑纯白，越往上的层越亮；水墨不是给彩色界面盖一层灰，墨分五色做文字层级，全主题唯一醒目的颜色是朱砂；绯红的品牌色本身是红的，所以错误色换成更亮、偏橙的朱红，选中行用灰蓝而不是淡红底。完整推导见 [01 设计思路](docs/01-design-thinking.md)。

登录页也是主题的一部分。它按用户上次选的主题着色，背景字符雨、大字和玻璃卡片都取令牌，从登录到进入系统是同一套颜色：

<p align="center">
  <img src="docs/images/login.webp" alt="四套主题下的登录页" width="100%">
</p>

## 组件与页面模式

<table>
  <tr>
    <td width="50%" valign="top">
      <img src="docs/images/flow-dirty.webp" alt="未保存的修改与改动对比">
      <p align="center"><b>未保存的修改</b><br><sub><code>StickySaveBar</code> · <code>ConfigDiffView</code> · 标签未保存点 · <code>useUnsavedGuard</code></sub></p>
    </td>
    <td width="50%" valign="top">
      <img src="docs/images/task-hub.webp" alt="中心页与状态点">
      <p align="center"><b>中心页</b><br><sub><code>FlowTabs</code> 状态点 · 状态条 · 节点卡片 · 三条路由共用一个页面实例</sub></p>
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <img src="docs/images/task-drawer.webp" alt="详情抽屉与日志查看器">
      <p align="center"><b>详情抽屉</b><br><sub><code>LogViewer</code> 行号、搜索、只看错误、复制 · 重跑</sub></p>
    </td>
    <td width="50%" valign="top">
      <img src="docs/images/flow-notify-dark.webp" alt="步骤式设置页">
      <p align="center"><b>步骤式设置页</b><br><sub>带箭头的步骤标签 · 卡片式渠道列表 · 浅色按钮</sub></p>
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <img src="docs/images/task-list.webp" alt="筛选栏与表格">
      <p align="center"><b>列表页</b><br><sub>筛选卡片 · <code>SegTabs</code> 分段切换 · 状态徽标 · 分页</sub></p>
    </td>
    <td width="50%" valign="top">
      <img src="docs/images/tokens.webp" alt="样式参考页">
      <p align="center"><b>样式参考</b><br><sub>主题卡片切换器 · 全部令牌的实时取值 · 色相样例</sub></p>
    </td>
  </tr>
</table>

`SegTabs`、`StickySaveBar`、`HelpPopover`、`ActionResult`、`LogViewer`、`ConfigDiffView` 从 `@/components/Patterns` 导入；`FlowTabs` 在 `@/components/FlowTabs`，未保存守卫在 `@/hooks/web/useUnsavedGuard`，主题选择器和九宫格在 `@/components/Application`。

| 组件 | 解决什么 |
| --- | --- |
| `FlowTabs` | 中心页和步骤页的标签，带状态点，当前标签有未保存修改时带橙点 |
| `StickySaveBar` | 有修改才出现的底部保存条，带「放弃」和「保存」 |
| `useUnsavedGuard` | 有修改时拦截路由离开、刷新和关闭标签页 |
| `ConfigDiffView` / `diffLines` | 逐行改动对比，相同内容自动折叠 |
| `SegTabs` | 轻量的视图切换，替代实色单选组 |
| `HelpPopover` | 把说明文字收进问号气泡，不占页面位置 |
| `ActionResult` | 操作结果就近显示在按钮下方，不只弹一闪而过的提示 |
| `LogViewer` | 带行号的日志查看：搜索、只看错误、一键复制 |
| `AppThemePicker` | 主题选择器，下拉和卡片两种形态 |
| `AppLauncher` | 顶栏九宫格外链，可在「外链管理」页增删 |

每个组件的用法、参数和示例页位置见 [04 组件与页面模式](docs/04-patterns.md)。

## 设计原则

1. **紧凑但不挤**：基础字号 13px，控件高 32px，间距 4 / 8 / 12 / 16，圆角 4 / 6。
2. **层级靠线，不靠阴影**：卡片没有投影，用 1px 边框和背景深浅分层；只有下拉、弹窗这类浮层有阴影。
3. **颜色是信息，不是装饰**：强调色表示“可以操作 / 当前选中”，色相表示“属于哪个模块”，语义色表示状态。红色只表示错误。
4. **一套结构，四种气质**：组件和页面只引用令牌，新增页面不用为每套主题单独写样式。
5. **状态外露**：需要注意的状态挂在标签和状态条上，不用点进去就知道哪里要看。

写页面时的样子：

```vue
<template>
  <div class="page">
    <div class="status-bar">
      <span class="stat"><span class="dot warn" />运行中 3</span>
      <span class="stat"><span class="dot ok" />在线节点 5 / 6</span>
      <span class="grow" />
      <a-button size="small" class="btn-soft-blue"><ReloadOutlined />刷新</a-button>
    </div>

    <a-card class="theme-card">
      <template #title>
        <span class="sec-title tint-green"><ClusterOutlined />节点</span>
      </template>
      <div class="node" :class="{ offline: !node.online }">{{ node.name }}</div>
    </a-card>
  </div>
</template>

<style lang="less" scoped>
  @import '@/design/patterns/settings-layout.less';

  .node {
    color: var(--text-primary);
    background: var(--bg-card-alt);
    border: 1px solid var(--border-color);
  }
  .node.offline {
    color: var(--text-muted);
  }
</style>
```

色相浅底、跟随前景色的分隔线、焦点环都有固定写法：

```less
background: rgba(var(--hue-blue-rgb), 0.12);       // 色相浅底
border: 1px solid rgba(var(--fg-rgb), 0.12);       // 跟随前景色的半透明分隔线
box-shadow: 0 0 0 3px var(--focus-ring);           // 焦点环
```

ECharts 这类需要实际色值的地方，用 `cssVar('--hue-green')` 和 `chartPalette()` 取当前主题的值，切主题时图表跟着变。

## 文档

| 文档 | 内容 |
| --- | --- |
| [01 设计思路](docs/01-design-thinking.md) | 定位、颜色的三层分工、表面层级、四套主题的取舍、导航结构、页面骨架、动效 |
| [02 核心规则](docs/02-core-rules.md) | 写页面必须遵守的颜色、结构、尺寸规则和自检清单 |
| [03 令牌参考](docs/03-tokens.md) | 全部设计令牌及四套主题下的取值、antd Design Token、主题持久化 |
| [04 组件与页面模式](docs/04-patterns.md) | 菜单、中心页、步骤式设置页、未保存修改、改动对比、状态条、日志查看器、图表、登录页等 22 种写法 |
| [05 新增一套主题](docs/05-new-theme.md) | 必改的五个文件、取色建议、怎么验证 |
| [06 素材清单](docs/06-assets.md) | `assets/` 里每个文件的用途，以及接入已有项目的步骤 |

## 目录

```
at-web-theme-kit/
├── docs/                  设计文档 01–06 与截图
├── starter/               可运行的起步工程
│   └── src/
│       ├── design/themes/          四套主题的令牌、别名和框架层差异
│       ├── design/linear-components.css   antd 组件的统一覆盖与全局页面类
│       ├── design/patterns/        设置类页面版式（状态条、平台卡片、浅色按钮）
│       ├── components/Patterns/    通用组件
│       ├── components/FlowTabs/    中心页标签
│       ├── views/sys/login/        跟随主题的登录页
│       ├── views/example/          示例页：总览、任务中心、流程设置、外链管理、样式参考
│       └── mock/                   本地 mock 数据
├── assets/                starter 中承载风格的文件副本，路径与 starter 相同
└── scripts/
    └── sync-assets.mjs    从 starter 同步 assets；--check 校验两者一致
```

## 维护约定

- **starter 是唯一源头**。改样式先改 `starter/`，再运行 `node scripts/sync-assets.mjs` 更新 `assets/`；提交前用 `node scripts/sync-assets.mjs --check` 确认两者一致。
- at-web 的风格层（主题、外壳、页面模式）与 starter 同源，两边改了要互相同步；业务页面只在 at-web。

## 致谢

起步工程基于 [Vben Admin](https://github.com/vbenjs/vue-vben-admin) 2.11.5 和 [Ant Design Vue](https://antdv.com)。
