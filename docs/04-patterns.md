# 04 组件与页面模式

每个模式给出最小可用写法和 starter 里的完整示例位置（路径相对 `starter/src/`）。

- [顶部菜单](#顶部菜单)
- [中心页](#中心页)（含标签状态点）
- [步骤式设置页](#步骤式设置页)
- [未保存的修改](#未保存的修改)
- [改动对比](#改动对比)
- [卡片与区块标题](#卡片与区块标题)
- [帮助气泡](#帮助气泡)
- [状态条](#状态条)
- [环境标记](#环境标记)
- [平台卡片](#平台卡片)
- [按钮](#按钮)
- [操作结果](#操作结果)
- [筛选栏与表格](#筛选栏与表格)
- [视图切换](#视图切换)
- [分类标签](#分类标签)
- [图表](#图表)
- [深色日志终端](#深色日志终端)
- [日志查看器](#日志查看器)
- [JSON 高亮](#json-高亮)
- [主题选择器](#主题选择器)
- [外链九宫格](#外链九宫格)
- [登录页](#登录页)

新增的通用组件都从 `@/components/Patterns` 导入：`SegTabs`、`StickySaveBar`、`HelpPopover`、`ActionResult`、`LogViewer`、`ConfigDiffView`（另有纯函数 `diffLines`）。未保存守卫在 `@/hooks/web/useUnsavedGuard`。

---

## 顶部菜单

菜单完全由路由配置驱动，新增的 meta 字段在 `types/vue-router.d.ts` 里声明：

| 字段 | 写在 | 作用 |
| --- | --- | --- |
| `color` | 一级路由 | 模块色相名（`indigo` `green` `blue` `orange` `violet` `cyan` `slate`）。下拉图标、中心页标签跟随它 |
| `group` | 子路由 | 下拉里的分组标题；相邻且相同的子项归为一组，没有 `group` 的不显示标题 |
| `hub` / `tab` | 子路由 | 中心页，见下一节 |
| `menuDivider` | 一级路由 | 在该项前画一条竖线，把通用功能和主菜单隔开 |

```ts
const task: AppRouteModule = {
  path: '/task',
  name: 'Task',
  component: LAYOUT,
  redirect: '/task/monitor',
  meta: { orderNo: 20, title: '任务中心', icon: 'ant-design:experiment-outlined', color: 'orange' },
  children: [
    { path: 'monitor', ..., meta: { title: '运行监控', group: '日常', hub: 'task', tab: 'monitor' } },
    { path: 'queue',   ..., meta: { title: '执行队列', group: '日常', hub: 'task', tab: 'queue' } },
    { path: 'list',    ..., meta: { title: '任务列表', group: '记录' } },
  ],
};
```

一级菜单没有子项、直接打开页面时，用 `hideChildrenInMenu: true` 包一层（见 `router/routes/modules/example.ts` 的「总览」）。

实现：`components/Menu/src/components/MenuItemContent.vue` 把 `meta.color` 写成 `--menu-hue` / `--menu-hue-text` 变量；`BasicSubMenuItem.vue` 按 `meta.group` 分组，并给下拉层挂 `app-top-menu-popup menu-popup--{color}` 类（下拉层挂在 body 下，拿不到菜单项上的变量）；各主题是否给文字和图标上色由 `design/themes/chrome.less` 和 `components/Menu/src/index.less` 决定。

![分组下拉菜单](images/menu.png)

## 中心页

几个需要来回切换的页面合成一个页面，用标签切换。每个标签是一条真实路由（能直达、能收藏、菜单能高亮），共用同一个组件实例。

**1. 路由**：同一中心页的子路由指向同一个组件，`meta.hub` 相同，`meta.tab` 是标签 key。

```ts
const TaskHub = () => import('@/views/example/task/TaskHub.vue');
// children:
{ path: 'monitor', name: 'TaskMonitor', component: TaskHub, meta: { title: '运行监控', hub: 'task', tab: 'monitor' } },
{ path: 'queue',   name: 'TaskQueue',   component: TaskHub, meta: { title: '执行队列', hub: 'task', tab: 'queue' } },
```

**2. 页面**：用 `FlowTabs`，传入标签列表。

```vue
<template>
  <FlowTabs :tabs="tabs" />
</template>

<script lang="ts" setup>
  import { LineChartOutlined, OrderedListOutlined } from '@ant-design/icons-vue';
  import { FlowTabs, type FlowTab } from '@/components/FlowTabs';
  import TaskMonitor from './tabs/TaskMonitor.vue';
  import TaskQueue from './tabs/TaskQueue.vue';

  defineOptions({ name: 'TaskHub' });

  const tabs: FlowTab[] = [
    { key: 'monitor', title: '运行监控', icon: LineChartOutlined, view: TaskMonitor },
    { key: 'queue', title: '执行队列', icon: OrderedListOutlined, view: TaskQueue },
  ];
</script>
```

FlowTabs 切换标签时跳到对应路由；找不到对应路由时退回 `?tab=` 参数。标签颜色取所属一级菜单的 `meta.color`。

**标签状态点**：不切过去也要让人知道某个标签需要注意（有节点离线、有任务排队、某项设置正在生效）时，传 `dots`。key 是标签 key，`level` 用 `ok` / `warn` / `bad`，悬停显示 `title`。没有要提示的就不传这个 key，别用绿点表示"一切正常"。

```ts
import type { TabDot } from '@/components/FlowTabs';
const dots = ref<Record<string, TabDot>>({});
dots.value = { queue: { level: 'warn', title: '2 个任务排队中' } };
// <FlowTabs :tabs="tabs" :dots="dots" />
```

**3. 共用实例**靠 `layouts/page/index.vue`：`<component :key="route.meta.hub || route.fullPath">`，同一 hub 的路由 key 相同，切换时不重建、不播页面过渡。

示例：`views/example/task/TaskHub.vue`（含状态点）、`tabs/*`。

## 步骤式设置页

设置分几步填写时，用标签当步骤，标签之间画流程箭头，切走前检查未保存的修改。不需要每步一条路由，当前步骤存在 `?tab=` 里。

```vue
<template>
  <div class="page" :style="hueVars">
    <a-tabs class="flow-tabs" :activeKey="tab" destroy-inactive-tab-pane @change="onTabChange">
      <a-tab-pane key="basic">
        <template #tab><span class="menu-chip"><ProfileOutlined />基础信息</span></template>
        <BasicStep ref="basicRef" />
      </a-tab-pane>
      ...
    </a-tabs>
  </div>
</template>

<script lang="ts" setup>
  import { moduleHueVars } from '@/components/FlowTabs';
  const hueVars = computed(() => moduleHueVars(route));   // 写入 --tab-hue / --tab-hue-text / --tab-hue-rgb
</script>

<style lang="less" scoped>
  @import '@/components/FlowTabs/module-tabs.less';   // .flow-tabs + .menu-chip 的样式

  // 流程箭头：第二个起每个标签前一个实心三角
  .flow-tabs :deep(.ant-tabs-tab + .ant-tabs-tab)::before {
    content: '';
    position: absolute;
    top: 50%;
    left: -14px;
    transform: translateY(-50%);
    border-width: 6px 0 6px 9px;
    border-style: solid;
    border-color: transparent transparent transparent var(--text-muted);
  }
</style>
```

每一步是独立组件，通过 `defineExpose({ isDirty })` 暴露是否有未保存修改；父页面在 `onTabChange` 里检查，有修改就用 `confirmDiscard()` 确认，当前标签名后面显示 `.unsaved-dot`，并用 `useUnsavedGuard` 拦截离开整个页面（见下一节）。

```vue
<template #tab>
  <span class="menu-chip"><ProfileOutlined />基础信息<span v-if="unsaved('basic')" class="unsaved-dot" /></span>
</template>
```

```ts
import { confirmDiscard, useUnsavedGuard } from '@/hooks/web/useUnsavedGuard';

const dirty = () => !!stepRefs[tab.value].value?.isDirty?.();
const unsaved = (key: Tab) => key === tab.value && dirty();   // 只有当前标签是挂载的
useUnsavedGuard(dirty);

async function onTabChange(key: string | number) {
  const next = String(key);
  if (!dirty() || (await confirmDiscard('切换标签后，当前标签的修改会丢失。'))) go(next);
}
```

示例：`views/example/flow/FlowSettings.vue`、`steps/*`。

![步骤式设置页](images/flow-notify.png)

## 未保存的修改

有表单或编辑器的页面，三件事一起做：

1. **底部保存条** `StickySaveBar`：有修改才出现，吸在页面底部，带「放弃」和「保存」，顶部原有的保存按钮可以保留。
2. **离开拦截** `useUnsavedGuard(dirty)`：有修改时拦截路由离开（中心页切标签也是路由跳转），以及刷新 / 关闭浏览器标签。`dirty` 可以是 ref、computed 或函数。
3. **未保存点** `.unsaved-dot`（来自 `settings-layout.less`）：放在当前标签名、区块标题或环境切换按钮后面。

```vue
<StickySaveBar :dirty="dirty" :saving="saving" @save="save" @discard="discard" />
```

```ts
import { StickySaveBar } from '@/components/Patterns';
import { useUnsavedGuard } from '@/hooks/web/useUnsavedGuard';

const original = ref('');                                    // 上次保存的内容（序列化）
const current = computed(() => JSON.stringify(form, null, 2));
const dirty = computed(() => !!original.value && current.value !== original.value);
const discard = () => Object.assign(form, JSON.parse(original.value));
useUnsavedGuard(dirty);
```

`StickySaveBar` 的其它参数：`count`（显示「N 处未保存」）、`text`（自定义提示）、`saveText`、`discardable`；`#extra` 插槽放快捷键提示之类的小字。

示例：`views/example/flow/steps/BasicStep.vue`。

## 改动对比

保存前让人看清改了什么，或者对比「默认值 / 当前值」时，用 `ConfigDiffView`。按行对比，默认只显示改动附近 3 行，其余折叠成「展开 N 行相同内容」。

```vue
<ConfigDiffView
  :old-text="original"
  :new-text="current"
  old-label="已保存"
  new-label="当前内容（未保存）"
  empty-text="没有改动"
/>
```

`#extra` 插槽放在对比栏右侧（比如「恢复默认」按钮），`note` 在对比上方加一行说明，`context` 改折叠时保留的行数。需要自己处理差异数据时，直接用 `diffLines(oldText, newText)`，返回 `{ op: 'same' | 'add' | 'del', text, oldNo?, newNo? }[]`（行号从 1 开始）。新增行绿底、删除行红底，颜色都来自色相令牌。

示例：`views/example/flow/steps/BasicStep.vue` 的「查看改动」。

## 卡片与区块标题

```html
<a-card class="theme-card">
  <template #title>
    <span class="sec-title tint-green"><ClusterOutlined />节点</span>
  </template>
  ...
</a-card>
```

- `tint-*` 只给图标上色：`indigo` `green` `blue` `orange` `red` `purple` `cyan`。
- 表达需要注意的状态时加 `sec-status`，变成彩色底小块，比如运行中的日志、失败列表：

```html
<span class="sec-title tint-cyan" :class="{ 'sec-status': streaming }"><CodeOutlined />运行日志</span>
```

- 水墨主题下图标统一为次要文字色；绯红主题下图标统一为品牌红。这些由全局样式处理，页面不用管。

## 帮助气泡

页面或区块需要几句使用说明、又不想一直占位置时，在卡片标题右侧放 `HelpPopover`：一个问号按钮，点开是说明气泡。每行说明写成一个 `<div>`。

```vue
<template #extra>
  <HelpPopover title="基础信息怎么填">
    <div>流程名称会出现在任务列表和通知里。</div>
    <div>生产环境只能手动触发。</div>
  </HelpPopover>
</template>
```

气泡挂在 body 下，内容样式用全局类 `.app-help-pop__body`（组件里已写好）。`placement` 可选 `bottomRight`（默认）/ `bottomLeft` / `bottom`。

示例：`views/example/flow/steps/BasicStep.vue`。

## 状态条

一行说清页面整体状态，操作按钮放右端。需要在 scoped 样式里引入 `settings-layout.less`。

```html
<div class="status-bar">
  <span class="stat"><span class="dot warn" />运行中 3</span>
  <span class="stat"><span class="dot" />排队 2</span>
  <span class="stat"><span class="dot ok" />在线节点 5 / 6</span>
  <span class="stat"><span class="stat-tag tag-blue">3</span>个渠道已启用</span>
  <span class="grow" />
  <a-button size="small" class="btn-soft-blue"><ReloadOutlined />刷新</a-button>
</div>
```

```less
<style lang="less" scoped>
  @import '@/design/patterns/settings-layout.less';
</style>
```

`.dot`：不加修饰为灰，`ok` 绿、`warn` 橙、`bad` 红。`.stat-tag`：`tag-blue` `tag-purple` `tag-green` `tag-cyan`。

## 环境标记

设置项分环境保存（开发 / 生产 / 全局通用）时，在区块标题或表单项旁用小胶囊标明作用范围。来自 `settings-layout.less`。

```html
<span class="env-pill dev">dev</span>
<span class="env-pill prod">prod</span>
<span class="env-pill global">全局</span>
```

开发是蓝、生产是橙（提醒谨慎，不用红），全局是中性灰。顶栏的环境标签显示完整名称「开发环境 dev」/「生产环境 prod」（`store/modules/env.ts`）。

## 平台卡片

一组同类对象（节点、渠道、平台）用网格卡片展示。卡片本身是中性的，分类色只落在标签前的小圆点上，避免和状态色混在一起。

```html
<div class="pf-cards">
  <div class="pf-card pf-card-green" :class="{ active: selected, off: !enabled, clickable: true }">
    <div class="pf-head">
      <span class="pf-tag">node-alpha</span>
      <span class="small muted">10.0.0.11</span>
    </div>
    <div class="pf-status">
      <span>空闲</span>
      <span>CPU 23% · 内存 41%</span>
    </div>
    <div class="pf-actions">
      <a-button size="small" class="btn-soft-blue">编辑</a-button>
    </div>
  </div>
</div>
```

- `pf-card-{hue}`：8 个色相都可用，只影响 `.pf-tag` 前的圆点。
- `active` 选中（强调色边框 + 焦点环），`off` 停用（半透明），`clickable` 手型光标。
- 默认 4 列，屏宽 ≤ 1280px 时 2 列；页面里可以覆盖 `grid-template-columns`。

示例：`views/example/task/tabs/TaskMonitor.vue`、`views/example/flow/steps/NotifyStep.vue`。

## 按钮

| 场景 | 写法 |
| --- | --- |
| 主操作（保存、提交） | `<a-button type="primary">` |
| 次要操作 | `<a-button class="btn-soft-blue">`，另有 `cyan` `purple` `orange` `green` |
| 删除、取消等破坏性操作 | `<a-button class="btn-soft-red">`，外面套 `a-popconfirm` |
| 页面里所有未指定颜色的默认按钮 | 在 scoped 样式顶层调用 `.outline-buttons();` |

浅色按钮是主文字色 + 前景色描边、无填充，悬停时边框加深、底色带一点对应色相。按钮颜色只体现在悬停底色上，按钮文字始终中性。

```less
<style lang="less" scoped>
  @import '@/design/patterns/settings-layout.less';
  .outline-buttons();
</style>
```

## 操作结果

一次操作（重跑、应用配置、发起测试）的结果需要多说几句、或者要给出原始返回时，不要只弹一个 `message`，在操作按钮附近放 `ActionResult`：成功 / 警告 / 失败三态提示，下面可展开原始 JSON，可关闭。

```vue
<ActionResult v-if="result" v-bind="result" @close="result = null" />
```

```ts
import { ActionResult } from '@/components/Patterns';
const result = ref<{ ok: boolean; title: string; lines?: string[]; warn?: boolean; raw?: unknown } | null>(null);
result.value = { ok: true, title: '已重新提交', lines: ['排在 node-alpha 的队列里'], raw: res };
```

`ok: false` 是失败（红），`ok: true, warn: true` 是部分成功（橙）。

示例：`views/example/task/TaskList.vue` 详情抽屉里的「重跑」。

## 筛选栏与表格

```html
<div class="page">
  <a-card class="theme-card filter-card">
    <div class="filter-bar">
      <div class="filter-group">
        <span class="filter-label">关键字</span>
        <a-input v-model:value="query.keyword" allow-clear style="width: 220px" @press-enter="search">
          <template #prefix><SearchOutlined /></template>
        </a-input>
      </div>
      <div class="filter-group">
        <span class="filter-label">状态</span>
        <a-select v-model:value="query.status" :options="statusOptions" style="width: 120px" />
      </div>
      <div class="filter-actions">
        <a-button @click="reset">重置</a-button>
        <a-button type="primary" @click="search">查询</a-button>
      </div>
    </div>
  </a-card>

  <a-card class="theme-card mt-3">
    <a-table :columns="columns" :data-source="rows" :pagination="pagination" size="middle" />
  </a-card>
</div>
```

全局 `.filter-*` 只定间距和文字样式，排布由页面决定。常用排布：筛选项一行排开，操作按钮另起一行靠右。

```less
.filter-bar { display: flex; flex-wrap: wrap; align-items: center; column-gap: 24px !important; }
.filter-group { display: inline-flex; align-items: center; }
.filter-actions { display: flex; flex-basis: 100%; justify-content: flex-end; }
```

表格里的结果列用状态徽标，多个徽标并排时加 `white-space: nowrap` 并给足列宽：

```html
<span class="status-badge passed">通过 12</span>
<span class="status-badge failed">失败 1</span>
```

示例：`views/example/task/TaskList.vue`。

## 视图切换

同一个列表的几种视图（本机 / 远程、详细 / 紧凑、按类型过滤）用 `SegTabs`：分段按钮，选中项是卡片底色 + 强调色文字，比 `a-radio-group` 的实色按钮轻。

```vue
<SegTabs :value="mode" :options="modeOptions" size="small" @update:value="(v) => (mode = v)" />
```

```ts
import { SegTabs, type SegOption } from '@/components/Patterns';
const modeOptions = computed<SegOption[]>(() => [
  { value: 'local', label: '本机任务', icon: DesktopOutlined, badge: running.value ? `${running.value} 运行中` : '' },
  { value: 'remote', label: '远程任务', icon: CloudServerOutlined, count: remoteTotal.value },
]);
```

每项可选：`icon`、`count`（文字后的灰色计数）、`badge`（醒目提示）、`dot`（文字前状态点，`ok` `warn` `bad` `run` `idle`）、`title`（悬停提示）。视图选择通常写进 `?mode=` 或 localStorage，刷新后保持。

示例：`views/example/task/TaskList.vue` 的「类型」筛选。

## 分类标签

表格里的类型、分类用色相浅底 + 同色相 `-text` 文字。用 Less 的 `each()` 生成，色相列表要先定义成变量：

```less
.type-chip { padding: 0 8px; border-radius: 4px; font-size: 12px; line-height: 20px; }

@type-hues: indigo, blue, cyan, violet;
each(@type-hues, {
  .type-chip.hue-@{value} {
    background: ~'rgba(var(--hue-@{value}-rgb), 0.12)';
    color: ~'var(--hue-@{value}-text)';
  }
});
```

```html
<span class="type-chip" :class="`hue-${TYPE_HUE[record.type]}`">{{ TYPE_TEXT[record.type] }}</span>
```

## 图表

ECharts 画在 canvas 上，读不到 CSS 变量。用 `chartPalette()` 取当前主题的实际色值，监听主题变化后重绘：

```ts
import { useECharts } from '@/hooks/web/useECharts';
import { useRootSetting } from '@/hooks/setting/useRootSetting';
import { chartPalette } from '@/utils/themeColor';

const { setOptions } = useECharts(chartRef as Ref<HTMLDivElement>, 'default');

function render() {
  const c = chartPalette();
  setOptions({
    xAxis: { axisLine: { lineStyle: { color: c.split } }, axisLabel: { color: c.axis } },
    yAxis: { axisLabel: { color: c.axis }, splitLine: { lineStyle: { color: c.split } } },
    series: [
      { type: 'line', itemStyle: { color: c.accent }, areaStyle: { color: `rgba(${c.accentRgb}, 0.12)` } },
      { type: 'bar', itemStyle: { color: c.red } },
    ],
  });
}

const { getAppTheme } = useRootSetting();
watch(getAppTheme, () => nextTick(render));
```

`useECharts` 的第二个参数传 `'default'`：跟随主题的明暗基调（曜石下套用 ECharts 内置 dark 主题、背景透明），提示框等默认样式因此可读；坐标轴、分隔线、系列颜色仍要像上面这样显式从令牌取。`chartPalette()` 里没有的颜色用 `cssVar('--hue-violet')` 取。

`a-progress` 这类接受颜色字符串的组件可以直接传变量：`:stroke-color="'var(--hue-green)'"`，渐变写成 `{ '0%': 'rgba(var(--accent-rgb), 0.55)', '100%': 'var(--accent)' }`。

示例：`views/example/dashboard/index.vue`。

## 深色日志终端

日志、命令输出用深色面板，四套主题下都是深色，是允许写字面量色值的例外：

```less
.terminal {
  height: 420px;
  overflow: auto;
  padding: 12px 14px;
  border-radius: 6px;
  background: #0d0f13;
  color: #c9d1d9;
  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
  font-size: 12px;
  line-height: 1.7;
}
.lv-info  { color: #58a6ff; }
.lv-warn  { color: #e3b341; }
.lv-error { color: #f87171; }
.lv-debug { color: #8b949e; }
```

示例：`views/example/task/tabs/TaskLogs.vue`（含实时追加、级别筛选、暂停、自动滚动到底）。

## 日志查看器

嵌在抽屉、卡片里的一段日志（某个任务的执行日志、某次操作的输出），用 `LogViewer`。它和上面的深色终端是两种东西：

| | 深色日志终端 | LogViewer |
| --- | --- | --- |
| 场景 | 整页的实时日志流 | 抽屉 / 卡片里的一段日志文本 |
| 配色 | 四套主题下都是深色（字面量） | 跟随主题（卡片底色 + 色相令牌） |
| 功能 | 自己写追加、暂停、级别筛选 | 内置搜索、只看错误、复制、自动滚到底 |

```vue
<LogViewer :text="log" height="300px" placeholder="暂无日志" />
```

```ts
import { LogViewer } from '@/components/Patterns';
```

按行识别级别：含 `error` / `exception` / `traceback` / `failed` / 失败 / 错误 / 异常等的行标红，含 `warn` / 警告的行标橙，其余正常颜色；搜索命中的词高亮。`toolbar: false` 去掉搜索栏，`autoScroll: false` 关掉内容变化时自动滚到底（用户往上翻时本来也不会强行滚动）。

示例：`views/example/task/TaskList.vue` 详情抽屉的「执行日志」。

## JSON 高亮

```ts
import { highlightJson } from '@/utils/jsonHighlight';
const html = computed(() => highlightJson(payload.value));   // 对象或 JSON 字符串都行，输出已转义
```

```html
<pre class="json" v-html="html"></pre>
```

```less
.json {
  :deep(.jv-key) { color: var(--hue-blue-text); }
  :deep(.jv-string) { color: var(--hue-green-text); }
  :deep(.jv-number) { color: var(--hue-orange-text); }
  :deep(.jv-bool) { color: var(--accent); }
  :deep(.jv-null) { color: var(--text-muted); font-style: italic; }
}
```

## 主题选择器

顶栏已经内置下拉形态。在设置页、引导页里需要大卡片形态时：

```html
<AppThemePicker variant="cards" />
```

```ts
import { AppThemePicker } from '@/components/Application';
```

代码里切换主题：`useRootSetting().setAppTheme(AppThemeEnum.INK)`，读当前主题：`useRootSetting().getAppTheme`。

## 外链九宫格

顶栏右侧的九宫格（`components/Application/src/AppLauncher.vue`）展示外部系统链接，数据在 `store/modules/external.ts`（当前存在 localStorage）。管理页见 `views/example/system/ExternalLinks.vue`。九宫格里的「管理外链」跳到 `/system/links`，路由改了要同步改 `AppLauncher.vue`。

## 登录页

登录页跟随当前主题：用户上次选的是哪套主题，登录页就是哪套的配色。登录页本身不放主题选择器，主题在进入系统后从顶栏切换。

![四套主题下的登录页](images/login-themes.png)

结构（`views/sys/login/Login.vue`）：

- **字符雨背景**：canvas 绘制 `0/1`、`✔ ✘`、`▶`。挂载时用 `getComputedStyle` 读一次 `--bg-page`（拖尾底色）、`--accent`（主体字符）、`--hue-green`（✔）、`--hue-red`（✘）。用户开启「减少动态效果」时不画。
- **左侧大字**：产品名 + 一句标语，渐变色同样来自令牌。
- **右侧玻璃卡片**：表单在 `LoginForm.vue`，卡片底色、边框、输入框、按钮都取令牌。水墨主题额外叠宣纸纹理和墨晕（`--paper-grain`、`--ink-wash`，定义在 `design/themes/ink.less`）。

表单行为（`views/sys/login/LoginForm.vue`）：

- 密码框用 antd `Input.Password`（`.pass-dots` 放大掩码圆点），带 `autocomplete="current-password"`，记住密码交给浏览器的密码管理器，页面不自己存密码。
- 只记住上次的用户名：`utils/loginCredentials.ts` 的 `loadLastAccount()` / `saveLastAccount()`。
- 报错写在表单里：账号或密码错误、网络失败显示在按钮上方的 `.login-note.is-error`，不弹全局 `message`。
- 大写锁定提示：键盘事件里用 `getModifierState('CapsLock')` 检测，显示 `.login-note.is-warn`。

换成自己的产品时，只改 `Login.vue` 里的产品名、标语和 `GLYPHS` 字符集。
