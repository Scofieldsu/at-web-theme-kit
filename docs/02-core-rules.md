# 02 核心规则

写页面时必须遵守的规则。规则背后的理由见 [01 设计思路](01-design-thinking.md)，令牌取值见 [03 令牌参考](03-tokens.md)。

## 颜色

**1. 颜色只写令牌。** 样式里的颜色一律写 `var(--令牌)`，需要透明度时写 `rgba(var(--xxx-rgb), 0.12)`。不写 `#30a46c`、`rgb(...)` 这类字面量，否则切到别的主题就会露馅。

```less
// ✗
.box { color: #248a55; background: #e9f6ef; border-color: #30a46c; }
// ✓
.box { color: var(--hue-green-text); background: rgba(var(--hue-green-rgb), 0.12); border-color: var(--hue-green); }
```

只有两种地方允许写字面量色值：

| 例外 | 原因 |
| --- | --- |
| 深色终端 / 日志面板（`#0d0f13` 底及日志级别色） | 四套主题下都应该是深色，不跟主题走 |
| 实色色相填充上的白字 `#fff` | 选中的中心页标签、实色徽标上的文字 |

登录页也不例外：背景、字符雨、渐变大字、玻璃卡片、输入框和按钮全部取令牌，切到哪套主题登录页就是哪套的样子。

**2. 强调色只给"能点 / 选中 / 焦点"。** 主按钮、选中的菜单和标签、链接、焦点环。不要用 `--accent` 画装饰色块或大面积背景。

**3. 色相表达"属于谁"，不表达状态。** 一级菜单分组色（`meta.color`）、分类 chip、区块标题图标、平台卡片的小圆点用色相；状态（成功、失败、运行中）用语义色和状态类。

**4. 红色只表示错误和失败。** 菜单的 `meta.color` 不用 `red`；区块标题的 `tint-red` 只用于失败、告警相关的区块；按钮用 `btn-soft-red` 仅限删除、取消这类破坏性操作。

**5. 浅底上的彩色文字用 `-text` 形态。** 浅底或白底上写彩色字用 `--hue-x-text`，不用实色 `--hue-x`（对比度不够）。实色底上的字用 `#fff`；强调色实底上的字用 `--accent-contrast`（水墨主题里它是纸色而不是白色）。

**6. 状态用统一的类表达，不自己配色。**

| 要表达 | 用 |
| --- | --- |
| 执行结果（通过 / 失败 / 出错 / 跳过） | `<span class="status-badge passed">`，另有 `failed` `error` `skipped` |
| 任务状态 | `<a-tag color="success">`，另有 `error` `processing` `default` |
| 在线 / 告警 / 故障的小圆点 | `<span class="dot ok">`，另有 `warn` `bad`，不加修饰为灰 |
| 状态条里的数字标签 | `<span class="stat-tag tag-blue">`，另有 `tag-purple` `tag-green` `tag-cyan` |
| 文字着色 | `.text-success` `.text-warning` `.text-error` `.text-info` `.text-muted` |

`status-badge`、`text-*` 是全局类；`dot`、`stat-tag` 来自 `design/patterns/settings-layout.less`，要在页面的 scoped 样式里引入（见规则 14）。

**7. 区块标题的颜色只在图标上。** `<span class="sec-title tint-blue"><图标 />标题</span>`：`tint-*` 只给图标上色，文字保持主文字色。只有在表达"需要注意的状态"（运行中、有失败）时，才额外加 `sec-status`，变成彩色底的小块。

```html
<span class="sec-title tint-green"><ClusterOutlined />节点</span>                 <!-- 常规 -->
<span class="sec-title sec-status tint-red"><WarningOutlined />最近失败 3</span>    <!-- 状态 -->
```

可用的 `tint-*`：`indigo` `green` `blue` `orange` `red` `purple`（对应 `--hue-violet`）`cyan`。

**8. 图表从令牌取色，并在切主题后重绘。** ECharts 这类 canvas 组件读不到 CSS 变量，用 `chartPalette()` / `cssVar()` 取当前主题的实际色值，并监听主题变化重新渲染。写法见 [04 · 图表](04-patterns.md#图表)。自己画的 canvas 同理，比如登录页字符雨在挂载时用 `getComputedStyle` 读 `--bg-page`、`--accent`、`--hue-green`、`--hue-red`，字面量只作读不到时的兜底。

**9. antd 组件的颜色走 Design Token。** antd 组件（按钮、表格、标签页等）的颜色来自 `logics/theme/antdTheme.ts`，它和 `design/themes/*.less` 是两份数据，改色时两边一起改。

## 结构

**10. 路由页面组件必须是单一根元素。** 页面过渡是 out-in 模式，多个根节点会导致页面内跳转后白屏。抽屉、弹窗也要放进根节点里面。

```html
<template>
  <div class="page">
    ...
    <a-drawer v-model:open="open">...</a-drawer>   <!-- 放在根节点内 -->
  </div>
</template>
```

**11. 页面根节点用 `.page`，内边距 16px。** 页面作为中心页的标签内容时，FlowTabs 会把它的内边距清零，不用另外处理。

**12. 菜单按规矩配置。** 每个一级菜单都要有 `meta.color`；子页按 `meta.group` 分组；一组需要来回切换的页面做成中心页（`meta.hub` + `meta.tab`），不要拆成多个平级菜单项。

**13. 外链进九宫格，不进菜单。**

**14. 含 `:deep()` 的共享样式只在 scoped 样式里引入。** `design/patterns/settings-layout.less`、`components/FlowTabs/module-tabs.less` 都含 `:deep()`，只能在页面的 `<style lang="less" scoped>` 里 `@import`，不能放进全局样式。

**15. 业务页面不写主题分支。** 页面里不判断当前是哪套主题（图表取色除外）。确实需要某套主题特殊处理时，在主题文件或组件样式里用 `html[data-app-theme='ink'] ...` 选择器写，不在 JS 里判断。

**16. 可编辑的页面要守住未保存的修改。** 有表单、编辑器的页面：底部放 `StickySaveBar`（有修改才出现，带「放弃」）；用 `useUnsavedGuard(dirty)` 拦截离开和刷新；中心页 / 步骤页的当前标签上显示 `.unsaved-dot`。写法见 [04 · 未保存的修改](04-patterns.md#未保存的修改)。

## 尺寸与排版

**17. 紧凑基线。** 基础字号 13px，卡片标题 14px；控件高 32px（small 26px）；圆角 4px（大号 6px）；间距 4 / 8 / 12 / 16。这些值已经在 antd Design Token 和 `--vben-*` 变量里定好，页面里不要另起一套。

**18. 卡片不加阴影。** 层级用 1px 边框表达，只有浮层有阴影（`--shadow-popup`）。

**19. 文字层级三档。** 正文 `--text-primary`，说明 `--text-secondary`，辅助和占位 `--text-muted`。统计数字用粗体主文字色；筛选项标签 13px 粗体。

## 自检清单

提交页面前过一遍：

- [ ] `rg "#[0-9a-fA-F]{3,8}\b|rgba?\(\d" src/views` 只命中上面两种例外和 canvas 取令牌时的兜底值
- [ ] 在「样式参考」页（`/system/tokens`）切换四套主题，逐个看一遍新页面
- [ ] 曜石下没有白底块、没有看不清的字
- [ ] 绯红下没有满屏红，红色只出现在品牌位（主按钮、选中项）和错误位
- [ ] 水墨下除朱砂外没有高饱和的颜色
- [ ] 从别的页面点进来、再点出去，没有白屏（单一根元素）
- [ ] 图表在切换主题后颜色跟着变
