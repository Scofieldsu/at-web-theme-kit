# 06 素材清单

`assets/` 是 starter 中承载风格的文件副本，相对路径与 starter 一致（`assets/src/...` 对应 `starter/src/...`），由 `scripts/sync-assets.mjs` 从 starter 同步，内容逐字相同。

新项目直接用 starter 即可。`assets/` 用于两种情况：给已有的 Vben 项目换上这套风格，或者只想拿其中某几个文件。

## 接入已有的 Vben Admin 2.11.5 项目

以下步骤已在官方 `v2.11.5` 标签的代码上验证：覆盖 `assets/`、做完下面三处手工改动后，`pnpm build` 通过，运行时顶部菜单、顶栏、四套主题切换正常，控制台无报错。

**1. 覆盖文件。** 先提交或备份当前代码，再把 `assets/` 整体复制到项目根目录：

```bash
cp -r at-web-theme-kit/assets/. my-project/
```

这会覆盖 Vben 自带的同名文件（布局、菜单组件、设置项等）。如果项目改过这些文件，用 `git diff` 逐个合并。

**2. 安装依赖。** 顶栏用户 chip 的头像用 DiceBear 本地生成：

```bash
pnpm add -w @dicebear/core@^9.4.3 @dicebear/collection@^9.4.2
```

Vben 是 pnpm workspace，`-w` 表示装到根目录。

**3. 全局注册 ant-design-vue。** 环境标记、FlowTabs、示例页里用的是 `<a-tooltip>`、`<a-tabs>` 这类全局标签，Vben 默认只注册了 Input / Button / Layout。把 `src/components/registerGlobComp.ts` 改成先装整个 Antd（它已包含 Input 和 Layout），再装 Vben 自己的 Button 覆盖同名的 `AButton`：

```ts
import Antd from 'ant-design-vue';
import { Button } from './Button';
// ...
app.use(Antd).use(Button).use(VXETable).use(VXEUI);
```

开发环境控制台会提示一次 `Component "AButton" has already been registered`，这是覆盖带来的，属预期。

**4. 处理被移除的明暗切换。** 这套主题用 `AppThemePicker` 取代了 Vben 的 `AppDarkModeToggle`，`components/Application/index.ts` 不再导出后者。项目里自己的页面（比如没有被覆盖的旧登录页）如果还引用 `AppDarkModeToggle`，换成 `AppThemePicker`；`src/components/Application/src/AppDarkModeToggle.vue` 和 `src/hooks/setting/useDarkModeTheme.ts` 可以删掉。

**5. 给菜单配色。** 覆盖后菜单已经是顶部水平模式。给一级路由加 `meta.color`，子路由按需加 `meta.group`，写法见 [04 · 顶部菜单](04-patterns.md#顶部菜单)。

**升级 vue-router 时注意。** Vben 2.11.5 的锁文件是 vue-router 4.3.2。如果删掉锁文件重装或主动升级到新版，`pnpm dev` 会停在加载动画，控制台报 `A route named "PageNotFound" has been added as a child of a route with the same name`（生产构建不报，所以 `pnpm build` 看不出来）。按 starter 的改法修：`src/router/routes/basic.ts` 里外层 404 路由改名为 `` `${PAGE_NOT_FOUND_NAME}Layout` ``，`src/store/modules/multipleTab.ts` 里判断 404 的地方改用 `PAGE_NOT_FOUND_NAME`。

## 文件清单

共 72 个文件，分四组。组与组之间的依赖：外壳依赖主题核心；页面模式依赖主题核心；登录页可以单独不要。

### 主题核心（28）

令牌、主题状态与切换逻辑。只要这一组，页面就能用全部令牌并切换主题。

| 文件 | 作用 |
| --- | --- |
| `index.html` | 首帧脚本：渲染前读 localStorage 写入 `data-app-theme`，刷新不闪色 |
| `types/vue-router.d.ts` | 声明 `meta.color` `group` `hub` `tab` `menuDivider` |
| `src/App.vue` | 按当前主题把 antd Design Token 传给 `ConfigProvider` |
| `src/design/index.less` | 样式入口，最后引入 `themes/index.less` |
| `src/design/themes/*.less`（7 个） | 四套主题令牌、派生令牌与别名、框架层差异，详见 [03](03-tokens.md) |
| `src/design/linear-components.css` | antd 组件统一覆盖 + 全局页面类（`sec-title` `status-badge` `filter-*` 等）+ 尺寸令牌 |
| `src/design/color.less` | Vben 原生颜色变量改为引用主题令牌 |
| `src/design/page-vars.less` | `.theme-card` 等通用卡片样式 |
| `src/design/menu-theme.less` | 侧栏菜单配色（切换到侧栏布局时生效） |
| `src/design/transition/fade.less` | 页面过渡：只有进入动画，离开立即完成 |
| `src/enums/appEnum.ts` | `AppThemeEnum` |
| `src/enums/cacheEnum.ts` | 主题存储键 `__APP__THEME__MODE__` |
| `src/settings/themeSetting.ts` | 主题清单 `APP_THEME_LIST`、默认主题、旧值兼容 |
| `src/settings/projectSetting.ts` | 顶部菜单布局、页面过渡等项目设置（覆盖前请对比差异） |
| `src/logics/initAppConfig.ts` | 启动时调用 `applyAppTheme` |
| `src/logics/theme/appTheme.ts` | `applyAppTheme()`：把主题落到 `<html>` |
| `src/logics/theme/antdTheme.ts` | 每套主题的 antd Design Token |
| `src/logics/theme/dark.ts` | 同步 `data-theme="light|dark"` |
| `src/logics/theme/updateBackground.ts` | 按主题更新顶栏 / 侧栏底色变量 |
| `src/hooks/setting/useRootSetting.ts` | `getAppTheme` / `setAppTheme` |
| `src/store/modules/app.ts` | 主题状态与持久化 |
| `src/utils/themeColor.ts` | `cssVar()` / `chartPalette()`，给 ECharts 取色 |

### 外壳（26）

顶栏、菜单、页面容器。

| 文件 | 作用 |
| --- | --- |
| `src/components/Application/index.ts` | 导出 `AppThemePicker` `AppLauncher`，移除 `AppDarkModeToggle` |
| `src/components/Application/src/AppThemePicker.vue` | 主题选择器：顶栏下拉 / `variant="cards"` 卡片两种形态，View Transitions 切换动画 |
| `src/components/Application/src/AppLauncher.vue` | 顶栏九宫格外链 |
| `src/components/Application/src/search/AppSearch.vue`、`useMenuSearch.ts` | 菜单搜索，分组名也参与匹配 |
| `src/components/Menu/src/index.less` | 顶部菜单与下拉层样式，全部取令牌 |
| `src/components/Menu/src/components/BasicMenuItem.vue` | `meta.menuDivider` 分隔线 |
| `src/components/Menu/src/components/BasicSubMenuItem.vue` | `meta.group` 分组下拉、下拉层色相类 |
| `src/components/Menu/src/components/MenuItemContent.vue` | `meta.color` 写成 `--menu-hue` 变量 |
| `src/layouts/default/index.vue` | 默认布局 |
| `src/layouts/default/header/index.vue`、`index.less` | 顶栏：环境标记、搜索、九宫格、主题选择器、用户 chip |
| `src/layouts/default/header/components/index.ts`、`EnvBadge.vue` | 环境标记 |
| `src/layouts/default/setting/*`（5 个） | 设置抽屉：主题选项改为四套主题，布局只保留侧栏 / 顶部菜单，过渡加入 page-fade |
| `src/layouts/default/sider/MixSider.vue` | 混合侧栏底色改用 `--bg-card` |
| `src/layouts/page/index.vue`、`transition.ts` | 页面过渡；`meta.hub` 相同的路由共用页面实例 |
| `src/store/modules/env.ts` | 环境标记的数据，显示为「开发环境 dev」/「生产环境 prod」（演示版存在 localStorage，接后端改 `loadEnv` / `switchEnv`） |
| `src/store/modules/external.ts` | 九宫格外链数据 |
| `src/mock/index.ts` | `mockResolve` 等本地 mock 工具（`env.ts` 用到） |
| `src/utils/avatar.ts` | DiceBear 头像生成 |

### 页面模式（15）

| 文件 | 作用 |
| --- | --- |
| `src/components/FlowTabs/*`（4 个） | 中心页标签 `FlowTabs`（含 `dots` 标签状态点）、`moduleHueVars()`、标签样式 `module-tabs.less` |
| `src/components/Patterns/index.ts` | 下面 6 个组件和 `diffLines` 的统一出口 |
| `src/components/Patterns/SegTabs.vue` | 分段视图切换 |
| `src/components/Patterns/StickySaveBar.vue` | 有修改才出现的底部保存条 |
| `src/components/Patterns/HelpPopover.vue` | 卡片标题旁的问号说明气泡 |
| `src/components/Patterns/ActionResult.vue` | 操作结果三态提示 + 原始返回 |
| `src/components/Patterns/LogViewer.vue` | 跟随主题的日志查看器（搜索、只看错误、复制） |
| `src/components/Patterns/ConfigDiffView.vue`、`lineDiff.ts` | 按行改动对比，`diffLines()` 可单独用 |
| `src/hooks/web/useUnsavedGuard.ts` | `useUnsavedGuard()` 离开拦截、`confirmDiscard()` 放弃确认 |
| `src/design/patterns/settings-layout.less` | 状态条、平台卡片、浅色按钮、`.outline-buttons()`、`.env-pill`、`.unsaved-dot`；只能在 scoped 样式里引入 |
| `src/utils/jsonHighlight.ts` | JSON 语法高亮 |

用法见 [04](04-patterns.md) 对应小节。

示例页（`starter/src/views/example/`）没有放进 assets，它们是写法参考，需要时直接从 starter 拷。

### 登录页（3，可选）

| 文件 | 作用 |
| --- | --- |
| `src/views/sys/login/Login.vue` | 跟随主题的字符雨背景 + 左侧渐变大字 + 右侧玻璃卡片 |
| `src/views/sys/login/LoginForm.vue` | 登录表单：大号圆点密码掩码、表单内报错、大写锁定提示 |
| `src/utils/loginCredentials.ts` | 只记住上次登录的用户名（旧版存过密码的会自动清掉） |

登录页依赖主题核心里的令牌（水墨的宣纸纹理在 `src/design/themes/ink.less`），不依赖其它组。说明见 [04 · 登录页](04-patterns.md#登录页)。

## 保持同步

```bash
node scripts/sync-assets.mjs           # 从 starter 同步到 assets
node scripts/sync-assets.mjs --check   # 校验，不一致时退出码 1
```

增删素材文件时改脚本里的 `GROUPS`，并同步更新本页清单。
