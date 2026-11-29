# 03 令牌参考

所有颜色令牌定义在 `src/design/themes/` 下，挂在 `<html>` 上，由 `data-app-theme` 属性决定当前取哪一套值。四套主题定义的变量名完全相同，页面只引用变量名。

```
src/design/themes/
├── index.less     入口与令牌总表（注释）
├── sky.less       晴空（同时作为 :root 默认值）
├── obsidian.less  曜石
├── ink.less       水墨（另含宣纸背景、宋体标题等专属样式）
├── crimson.less   绯红（另含区块标题图标、表头等专属样式）
├── aliases.less   派生令牌（-soft、--seal 默认值）与旧变量别名
└── chrome.less    框架层随主题变化的部分（页面底、菜单着色策略、浮层、减少动效）
```

## 用法速查

```less
color: var(--text-secondary);                          // 直接取值
background: rgba(var(--hue-blue-rgb), 0.12);           // 色相浅底
border: 1px solid rgba(var(--fg-rgb), 0.12);           // 跟随前景色的半透明分隔线
box-shadow: 0 0 0 3px var(--focus-ring);               // 焦点环
```

TS 里需要实际色值时（ECharts 等）：

```ts
import { cssVar, chartPalette } from '@/utils/themeColor';
cssVar('--hue-green');      // '#30a46c'（随当前主题变化）
chartPalette().axis;        // 坐标轴文字色
```

## 颜色令牌

下表由 `design/themes/*.less` 生成。`—` 表示该主题不单独定义，取 `aliases.less` 里的默认值（`--seal` 默认等于 `--accent`）。
### 表面

| 令牌 | 晴空 sky | 曜石 obsidian | 水墨 ink | 绯红 crimson |
| --- | --- | --- | --- | --- |
| `--bg-page` | `#fafafa` | `#0c0d10` | `#f1ece1` | `#f6f7fb` |
| `--bg-card` | `#fff` | `#16171b` | `#faf8f2` | `#fff` |
| `--bg-card-alt` | `#fafafa` | `#1c1d22` | `#f4efe5` | `#f9fafc` |
| `--bg-input` | `#fff` | `#111215` | `#fdfbf7` | `#fff` |
| `--bg-popup` | `#fff` | `#1c1d22` | `#fcfaf5` | `#fff` |
| `--bg-hover` | `rgb(0 0 0 / 2%)` | `rgb(255 255 255 / 4%)` | `rgb(60 45 25 / 3.5%)` | `rgb(31 38 51 / 3%)` |
| `--bg-active` | `rgb(99 102 241 / 12%)` | `rgb(124 128 247 / 16%)` | `rgb(47 43 38 / 7%)` | `rgb(31 38 51 / 5%)` |

### 线

| 令牌 | 晴空 sky | 曜石 obsidian | 水墨 ink | 绯红 crimson |
| --- | --- | --- | --- | --- |
| `--border-color` | `#e5e5e5` | `#2a2c32` | `#ddd5c6` | `#e5e7ec` |
| `--border-light` | `#f0f0f0` | `#212227` | `#e9e3d7` | `#eef0f4` |
| `--border-input` | `#d4d4d8` | `#33363d` | `#cfc6b4` | `#d5d9e0` |

### 文字

| 令牌 | 晴空 sky | 曜石 obsidian | 水墨 ink | 绯红 crimson |
| --- | --- | --- | --- | --- |
| `--text-primary` | `#1c2024` | `#e7e8eb` | `#24211d` | `#1f2633` |
| `--text-secondary` | `#60646c` | `#a3a7b0` | `#5a544b` | `#5e6573` |
| `--text-muted` | `#9ca3af` | `#6e737d` | `#8f877a` | `#8f959e` |
| `--text-disabled` | `#d4d4d8` | `#474b53` | `#bdb5a6` | `#c4c8cf` |
| `--fg-rgb` | `15, 23, 42` | `231, 232, 235` | `48, 38, 26` | `31, 38, 51` |

### 强调

| 令牌 | 晴空 sky | 曜石 obsidian | 水墨 ink | 绯红 crimson |
| --- | --- | --- | --- | --- |
| `--accent` | `#6366f1` | `#7c80f7` | `#2f2b26` | `#bb2838` |
| `--accent-hover` | `#4f46e5` | `#8f92f9` | `#4a443c` | `#a52131` |
| `--accent-active` | `#4338ca` | `#686cf0` | `#1b1915` | `#8f1b2a` |
| `--accent-rgb` | `99, 102, 241` | `124, 128, 247` | `47, 43, 38` | `187, 40, 56` |
| `--accent-bg` | `rgb(99 102 241 / 8%)` | `rgb(124 128 247 / 14%)` | `rgb(47 43 38 / 6%)` | `rgb(187 40 56 / 7%)` |
| `--accent-contrast` | `#fff` | `#fff` | `#f6f2e9` | `#fff` |
| `--focus-ring` | `rgb(99 102 241 / 10%)` | `rgb(124 128 247 / 25%)` | `rgb(47 43 38 / 12%)` | `rgb(187 40 56 / 12%)` |
| `--seal` | — | — | `#b23a2a` | — |
| `--seal-rgb` | — | — | `178, 58, 42` | — |

### 语义

| 令牌 | 晴空 sky | 曜石 obsidian | 水墨 ink | 绯红 crimson |
| --- | --- | --- | --- | --- |
| `--success-color` | `#30a46c` | `#4cc38a` | `#4f7a5c` | `#1a9e5f` |
| `--warning-color` | `#f76b15` | `#ff9a52` | `#a8722f` | `#e07b12` |
| `--error-color` | `#e5484d` | `#ff6b6f` | `#b23a2a` | `#e8463a` |
| `--info-color` | `#0090ff` | `#5eb1ff` | `#45627d` | `#2e6be6` |

### 色相

| 令牌 | 晴空 sky | 曜石 obsidian | 水墨 ink | 绯红 crimson |
| --- | --- | --- | --- | --- |
| `--soft-alpha` | `0.12` | `0.16` | `0.1` | `0.1` |
| `--hue-indigo` | `#6366f1` | `#7c80f7` | `#4a5068` | `#5160d6` |
| `--hue-indigo-text` | `#4f46e5` | `#a9acff` | `#3d4256` | `#3f4dc0` |
| `--hue-indigo-rgb` | `99, 102, 241` | `124, 128, 247` | `74, 80, 104` | `81, 96, 214` |
| `--hue-green` | `#30a46c` | `#30a46c` | `#557d62` | `#1a9e5f` |
| `--hue-green-text` | `#248a55` | `#4cc38a` | `#42654d` | `#14804c` |
| `--hue-green-rgb` | `48, 164, 108` | `48, 164, 108` | `85, 125, 98` | `26, 158, 95` |
| `--hue-blue` | `#0090ff` | `#0090ff` | `#4a6680` | `#2e6be6` |
| `--hue-blue-text` | `#07c` | `#5eb1ff` | `#3b5268` | `#1f56c2` |
| `--hue-blue-rgb` | `0, 144, 255` | `0, 144, 255` | `74, 102, 128` | `46, 107, 230` |
| `--hue-orange` | `#f76b15` | `#f76b15` | `#a2693a` | `#e07b12` |
| `--hue-orange-text` | `#c2410c` | `#ff9a52` | `#86552d` | `#b45f08` |
| `--hue-orange-rgb` | `247, 107, 21` | `247, 107, 21` | `162, 105, 58` | `224, 123, 18` |
| `--hue-red` | `#e5484d` | `#e5484d` | `#b23a2a` | `#e8463a` |
| `--hue-red-text` | `#c4232b` | `#ff7b7f` | `#962f22` | `#c9362b` |
| `--hue-red-rgb` | `229, 72, 77` | `229, 72, 77` | `178, 58, 42` | `232, 70, 58` |
| `--hue-violet` | `#7c3aed` | `#9a5cd6` | `#74607a` | `#7c5ce0` |
| `--hue-violet-text` | `#6e56cf` | `#c29df2` | `#5d4c63` | `#6544c8` |
| `--hue-violet-rgb` | `124, 58, 237` | `154, 92, 214` | `116, 96, 122` | `124, 92, 224` |
| `--hue-cyan` | `#06b6d4` | `#00a2c7` | `#4c7677` | `#0f9aaf` |
| `--hue-cyan-text` | `#0e7490` | `#4ccce6` | `#3b5f60` | `#0b7a8b` |
| `--hue-cyan-rgb` | `6, 182, 212` | `0, 162, 199` | `76, 118, 119` | `15, 154, 175` |
| `--hue-slate` | `#64748b` | `#6e737d` | `#7b746a` | `#6b7385` |
| `--hue-slate-text` | `#4b5563` | `#a3a7b0` | `#5a544b` | `#4e5566` |
| `--hue-slate-rgb` | `100, 116, 139` | `110, 115, 125` | `123, 116, 106` | `107, 115, 133` |

### 顶栏与菜单

| 令牌 | 晴空 sky | 曜石 obsidian | 水墨 ink | 绯红 crimson |
| --- | --- | --- | --- | --- |
| `--header-text` | `#1c2024` | `#e7e8eb` | `#24211d` | `#1f2633` |
| `--header-text-muted` | `#60646c` | `#a3a7b0` | `#5a544b` | `#5e6573` |
| `--header-border` | `#eee` | `#222328` | `#d9d0bf` | `#e8eaef` |
| `--header-hover-bg` | `#f6f6f6` | `rgb(255 255 255 / 5%)` | `rgb(60 45 25 / 5%)` | `#f4f5f8` |
| `--menu-text` | `#1c2024` | `#a3a7b0` | `#5a544b` | `#4a5160` |
| `--menu-text-hover` | `var(--accent)` | `#e7e8eb` | `#24211d` | `#1f2633` |
| `--menu-text-active` | `var(--accent)` | `#fff` | `#24211d` | `var(--accent)` |
| `--menu-hover-bg` | `transparent` | `rgb(255 255 255 / 4%)` | `transparent` | `transparent` |
| `--menu-active-bg` | `transparent` | `rgb(255 255 255 / 6%)` | `transparent` | `transparent` |
| `--menu-indicator` | `var(--accent)` | `var(--accent)` | `var(--seal)` | `var(--accent)` |

### 杂项

| 令牌 | 晴空 sky | 曜石 obsidian | 水墨 ink | 绯红 crimson |
| --- | --- | --- | --- | --- |
| `--shadow-popup` | `0 4px 12px rgb(0 0 0 / 8%)` | `0 8px 24px rgb(0 0 0 / 50%), 0 0 0 1px rgb(255 255 255 / 5%)` | `0 6px 20px rgb(60 45 25 / 12%), 0 0 0 1px rgb(60 45 25 / 6%)` | `0 6px 20px rgb(31 38 51 / 8%), 0 0 0 1px rgb(31 38 51 / 5%)` |
| `--scrollbar` | `rgb(0 0 0 / 10%)` | `rgb(255 255 255 / 12%)` | `rgb(60 45 25 / 16%)` | `rgb(31 38 51 / 12%)` |
| `--scrollbar-hover` | `rgb(0 0 0 / 20%)` | `rgb(255 255 255 / 22%)` | `rgb(60 45 25 / 30%)` | `rgb(31 38 51 / 22%)` |
| `--font-heading` | `inherit` | `inherit` | `'Noto Serif SC', 'Source Han Serif SC', 'Songti SC', 'STSong', 'SimSun', serif` | `inherit` |

## 派生令牌

定义在 `aliases.less`，所有主题共用一套计算方式：

| 令牌 | 值 |
| --- | --- |
| `--hue-x-soft` | `rgba(var(--hue-x-rgb), var(--soft-alpha))`，色相浅底；`--soft-alpha` 每套主题不同 |
| `--seal` / `--seal-rgb` | 印章色，默认等于强调色；水墨主题单独定义为朱砂 |
| `--vben-primary` 等 `--vben-*` 颜色 | `linear-components.css` 使用的别名，全部指向上面的令牌 |

`aliases.less` 里其余的别名（`--vben-text`、`--primary-color`、`--card` 等）只为兼容历史代码，新代码请直接用上表里的令牌。

## 尺寸令牌

定义在 `linear-components.css` 顶部，所有主题共用；屏宽 ≤ 768px 时基础字号、默认间距、控件高度自动收紧一档。

| 令牌 | 值 | 令牌 | 值 |
| --- | --- | --- | --- |
| `--vben-font-size-sm` | 12px | `--vben-radius-sm` | 2px |
| `--vben-font-size-base` | 13px（小屏 12px） | `--vben-radius` | 4px |
| `--vben-font-size-lg` | 14px | `--vben-radius-lg` | 6px |
| `--vben-spacing-xs` | 4px | `--vben-control-height-sm` | 26px |
| `--vben-spacing-sm` | 8px | `--vben-control-height` | 32px（小屏 28px） |
| `--vben-spacing` | 12px（小屏 8px） | `--vben-control-height-lg` | 38px |
| `--vben-spacing-lg` | 16px | | |
| `--vben-spacing-xl` | 24px | | |

## antd Design Token

antd 组件的颜色和尺寸由 `src/logics/theme/antdTheme.ts` 提供，`App.vue` 按当前主题传给 `ConfigProvider`。

- **公共基线**（所有主题共用）：`fontSize 13`，`controlHeight 32 / LG 38 / SM 26`，`borderRadius 4 / LG 6 / SM 2`，`padding 12 / LG 16 / SM 8`；Card 无阴影、透明头部；Table 单元格 8×12；Menu 项高 34。
- **每套主题**单独给出 `colorPrimary`、语义色、背景与边框、文字层级，以及 Table、Form、Button、Modal、Tag 的组件 token；曜石额外启用 `theme.darkAlgorithm`。

这些颜色值与 less 令牌一一对应，改色时两边一起改（见 [05 新增一套主题](05-new-theme.md)）。

## 主题清单与持久化

- 主题清单在 `src/settings/themeSetting.ts` 的 `APP_THEME_LIST`：名称、英文名、一句话描述、明暗基调、选择器缩略图用色。
- 当前主题存在 localStorage 的 `__APP__THEME__MODE__`；`index.html` 的首帧脚本在页面渲染前读取它并写入 `data-app-theme`，刷新时不会先闪一下默认主题。
- `applyAppTheme(theme)`（`src/logics/theme/appTheme.ts`）负责把主题落到 DOM：写 `data-app-theme`，同步 Vben 的 `data-theme="light|dark"`，更新顶栏和侧栏底色。