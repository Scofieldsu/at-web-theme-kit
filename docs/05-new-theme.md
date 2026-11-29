# 05 新增一套主题

以新增一套叫「松石 Teal」（key `teal`）的亮色主题为例。路径相对 `src/`。

## 必改的五个文件

**1. 令牌：复制 `design/themes/sky.less` 为 `design/themes/teal.less`，改值。**

选择器改成只匹配新主题，**去掉 `:root`**（`:root` 只留给默认主题）：

```less
html[data-app-theme='teal'] {
  --bg-page: #f4f8f8;
  --bg-card: #fff;
  /* ……保留 sky.less 里的全部变量名，逐个改值 */
  --accent: #0f8b8d;
  --accent-rgb: 15, 139, 141;
  color-scheme: light;
}
```

然后在 `design/themes/index.less` 里引入，放在 `aliases.less` 之前：

```less
@import 'crimson.less';
@import 'teal.less';
@import 'aliases.less';
```

**2. 枚举：`enums/appEnum.ts`。**

```ts
export enum AppThemeEnum {
  SKY = 'sky',
  ...
  TEAL = 'teal',
}
```

**3. 主题清单：`settings/themeSetting.ts` 的 `APP_THEME_LIST`。** 选择器里的名称、描述、缩略图都从这里读；`mode` 决定 Vben 和第三方组件按亮色还是暗色渲染。

```ts
{
  key: AppThemeEnum.TEAL,
  name: '松石',
  en: 'Teal',
  desc: '一句话说清这套主题的气质',
  mode: ThemeEnum.LIGHT,
  headerBg: '#ffffff',
  siderBg: '#f4f8f8',
  preview: { header: '#ffffff', page: '#f4f8f8', card: '#ffffff', accent: '#0f8b8d', text: '#1c2024' },
},
```

**4. antd Design Token：`logics/theme/antdTheme.ts`。** 用 `merge()` 在公共基线上写颜色，再登记到 `THEME_CONFIG`。暗色主题外面再包一层 `algorithm: theme.darkAlgorithm`（参照 `obsidian`）。

```ts
const teal: ThemeConfig = merge(
  {
    colorPrimary: '#0f8b8d',
    colorSuccess: '...', colorWarning: '...', colorError: '...', colorInfo: '...',
    colorBgLayout: '#f4f8f8',
    colorBgContainer: '#ffffff',
    colorBorder: '...', colorBorderSecondary: '...',
    colorText: '...', colorTextSecondary: '...', colorTextTertiary: '...',
  },
  {
    Table: { headerBg: '...', headerColor: '...', rowHoverBg: '...', borderColor: '...' },
    Form: { labelColor: '...' },
    Button: { defaultBorderColor: '...', defaultColor: '...' },
    Tag: { defaultBg: '...', defaultColor: '...' },
  },
);

const THEME_CONFIG: Record<AppThemeEnum, ThemeConfig> = {
  ...
  [AppThemeEnum.TEAL]: teal,
};
```

这里的颜色要和 `teal.less` 里同名含义的令牌一致（`colorPrimary` = `--accent`，`colorBgContainer` = `--bg-card`，`colorBorder` = `--border-input`，`colorText` = `--text-primary` ……），否则 antd 组件和自定义样式会对不上。

**5. 首帧脚本：`index.html`（项目根目录）。** 把新 key 加进列表；如果是暗色主题，同时改 `data-theme` 的判断。

```js
var themes = ['sky', 'obsidian', 'ink', 'crimson', 'teal'];
...
root.setAttribute('data-theme', theme === 'obsidian' ? 'dark' : 'light');
```

## 按需调整的框架层

新主题的气质和现有某套不同时，再看这几处：

| 想改什么 | 改哪里 |
| --- | --- |
| 一级菜单的文字 / 图标是否按模块上色 | `design/themes/chrome.less` 的「一级菜单分组色」一节 |
| 下拉菜单选中项的样式 | `components/Menu/src/index.less` 末尾的分主题规则 |
| 中心页标签的形态（填色 / 下划线） | `components/FlowTabs/module-tabs.less`，参照绯红的写法 |
| 主题专属的背景、字体、按钮细节 | 写在 `teal.less` 的 `html[data-app-theme='teal'] { ... }` 块里，参照 `ink.less` 和 `crimson.less` |
| 主题切换动画时长 | `components/Application/src/AppThemePicker.vue` 的 `select()` |

## 取色建议

- 先定 `--bg-page` / `--bg-card` / `--text-primary` 和 `--accent` 四个值，其余围绕它们推。
- 8 个色相都要给，饱和度和明度保持在同一档，彼此能区分即可，不要和 `--accent` 抢。
- `-text` 形态在 `--bg-card` 上的对比度要达到 4.5:1。亮色主题里比实色深一阶，暗色主题里亮一阶。
- 如果强调色本身是红色系（像绯红），把 `--error-color` / `--hue-red` 调成明显不同的红（更亮、偏橙），`--bg-active` 改用中性色。

## 验证

1. `pnpm dev`，打开「样式参考」页（`/system/tokens`），在主题卡片里选新主题。页面上每个色块都是实时取值，能直接看出哪个令牌没改到。
2. 逐个打开示例页，对照 [02 核心规则](02-core-rules.md) 末尾的自检清单。
3. 刷新页面，确认首帧没有闪出默认主题（说明 `index.html` 已登记）。
4. 打开一个下拉框、一个弹窗、一个表格，确认 antd 组件颜色和自定义样式一致（说明 `antdTheme.ts` 已登记）。
