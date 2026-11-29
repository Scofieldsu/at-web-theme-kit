<template>
  <div class="dash">
    <!-- 顶部指标卡：首屏数据回来前显示骨架，避免先闪一下 0 -->
    <div class="cards">
      <template v-if="!data">
        <div v-for="i in 4" :key="i" class="stat-card theme-card skeleton-card" :class="{ 'node-card': i === 1 }">
          <a-skeleton active avatar :title="{ width: '50%' }" :paragraph="{ rows: 1, width: '80%' }" />
        </div>
      </template>
      <template v-else>
        <!-- 节点在线：左侧统计，右侧每行一个节点 -->
        <div class="stat-card theme-card node-card" @click="go('/task/monitor')">
          <div class="nc-head">
            <div class="stat-icon" :class="nodeStatus.color">
              <ClusterOutlined :style="{ fontSize: '22px' }" />
            </div>
            <div class="stat-body">
              <div class="stat-label">节点在线</div>
              <div class="stat-value">{{ nodeStatus.online }} / {{ nodeStatus.total }}</div>
              <div class="stat-sub">{{ nodeStatus.text }}</div>
            </div>
          </div>
          <div class="nc-list">
            <div v-for="n in nodeRows" :key="n.id" class="nc-item">
              <span class="nc-name">{{ n.name }}</span>
              <a-tag v-if="n.currentTask" color="processing" class="nc-tag">{{ n.currentTask }}</a-tag>
              <a-tag v-else-if="n.online" color="success" class="nc-tag">空闲</a-tag>
              <span v-else class="nc-offline">离线</span>
            </div>
          </div>
        </div>

        <div class="stat-card theme-card" @click="go('/task/queue')">
          <div class="stat-icon" :class="data.running ? 'busy' : 'neutral'">
            <BarChartOutlined :style="{ fontSize: '22px' }" />
          </div>
          <div class="stat-body">
            <div class="stat-label">运行中任务</div>
            <div class="stat-value">{{ data.running }}</div>
            <div class="stat-sub">排队 {{ data.pending }}</div>
          </div>
        </div>

        <div class="stat-card theme-card" @click="go('/task/list')">
          <div class="stat-icon ok">
            <CheckCircleOutlined :style="{ fontSize: '22px' }" />
          </div>
          <div class="stat-body">
            <div class="stat-label">今日完成</div>
            <div class="stat-value">{{ data.doneToday }}</div>
            <div class="stat-sub">含成功与失败</div>
          </div>
        </div>

        <div class="stat-card theme-card" @click="go('/task/list')">
          <div class="ring" :style="ringStyle">
            <span class="ring-num">{{ data.passRate === null ? '—' : data.passRate + '%' }}</span>
          </div>
          <div class="stat-body">
            <div class="stat-label">最近成功率</div>
            <div class="stat-value">{{ data.passRate === null ? '暂无' : data.passRate + '%' }}</div>
            <div class="stat-sub">{{ data.passedCount }} / {{ data.recentCount }} 次成功</div>
          </div>
        </div>
      </template>
    </div>

    <div class="mid">
      <!-- 失败卡：有失败时才出现，标题用 sec-status 彩色胶囊（只给「需要处理」的状态用） -->
      <a-card v-if="data?.failures.length" class="theme-card fail-card" :body-style="{ padding: '0 4px 4px' }">
        <template #title>
          <div class="hdr">
            <span class="sec-title sec-status tint-red">
              <span class="fail-x">✗</span>需要关注的失败（{{ data.failures.length }}）
            </span>
            <a-button type="link" size="small" @click="go('/task/list?status=failed')">全部 →</a-button>
          </div>
        </template>
        <a-table :data-source="data.failures" :columns="failColumns" :pagination="false" row-key="id" size="small">
          <template #bodyCell="{ column, record }">
            <template v-if="column.key === 'name'">
              <span class="strong">{{ record.name }}</span>
            </template>
            <template v-else-if="column.key === 'detail'">
              <span class="status-badge failed">失败 {{ record.failed }}</span>
            </template>
            <template v-else-if="column.key === 'time'">{{ fmtTime(record.createdAt) }}</template>
          </template>
        </a-table>
      </a-card>

      <a-card class="theme-card" :body-style="{ padding: '0 4px 4px' }">
        <template #title>
          <div class="hdr">
            <span class="sec-title tint-indigo"><CarryOutOutlined />最近任务</span>
            <a-button type="link" size="small" @click="go('/task/list')">全部 →</a-button>
          </div>
        </template>
        <a-table
          :data-source="data?.recentTasks || []"
          :columns="taskColumns"
          :pagination="false"
          :loading="!data"
          row-key="id"
          size="small"
          :scroll="{ y: 220 }"
        >
          <template #bodyCell="{ column, record }">
            <template v-if="column.key === 'status'">
              <a-tag :color="STATUS_TAG[record.status]">{{ STATUS_TEXT[record.status] }}</a-tag>
            </template>
            <template v-else-if="column.key === 'createdAt'">{{ fmtTime(record.createdAt) }}</template>
          </template>
        </a-table>
      </a-card>

      <a-card class="theme-card">
        <template #title>
          <span class="sec-title tint-blue"><LineChartOutlined />近 7 天执行趋势</span>
        </template>
        <div ref="trendRef" class="trend-chart"></div>
      </a-card>

      <a-card class="theme-card">
        <template #title>
          <span class="sec-title tint-green"><DashboardOutlined />节点负载</span>
        </template>
        <div class="load-list">
          <div v-for="n in data?.nodes || []" :key="n.id" class="load-row" :class="{ off: !n.online }">
            <span class="load-name">{{ n.name }}</span>
            <template v-if="n.online">
              <span class="load-label">CPU</span>
              <a-progress :percent="n.cpu" :stroke-color="loadColor(n.cpu)" size="small" />
              <span class="load-label">内存</span>
              <a-progress :percent="n.mem" :stroke-color="loadColor(n.mem)" size="small" />
            </template>
            <span v-else class="muted">离线</span>
          </div>
        </div>
      </a-card>
    </div>
  </div>
</template>

<script lang="ts" setup>
  import { computed, nextTick, onMounted, ref, watch } from 'vue';
  import type { Ref } from 'vue';
  import { useRouter } from 'vue-router';
  import {
    BarChartOutlined,
    CarryOutOutlined,
    CheckCircleOutlined,
    ClusterOutlined,
    DashboardOutlined,
    LineChartOutlined,
  } from '@ant-design/icons-vue';
  import { getDashboard } from '@/api/example';
  import { useECharts } from '@/hooks/web/useECharts';
  import { useRootSetting } from '@/hooks/setting/useRootSetting';
  import { chartPalette } from '@/utils/themeColor';

  defineOptions({ name: 'Dashboard' });

  type DashboardData = Awaited<ReturnType<typeof getDashboard>>;

  const router = useRouter();
  const data = ref<DashboardData | null>(null);

  const STATUS_TEXT: Record<string, string> = { success: '成功', failed: '失败', running: '运行中', pending: '排队' };
  const STATUS_TAG: Record<string, string> = { success: 'success', failed: 'error', running: 'processing', pending: 'default' };

  const taskColumns = [
    { title: '名称', dataIndex: 'name', key: 'name', ellipsis: true },
    { title: '状态', key: 'status', width: 90 },
    { title: '创建时间', key: 'createdAt', width: 120 },
  ];
  const failColumns = [
    { title: '任务', key: 'name', ellipsis: true },
    { title: '失败情况', key: 'detail', width: 120 },
    { title: '时间', key: 'time', width: 120 },
  ];

  function go(path: string) {
    router.push(path);
  }

  function fmtTime(ts: number) {
    const d = new Date(ts);
    const p = (n: number) => String(n).padStart(2, '0');
    return `${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}`;
  }

  const nodeStatus = computed(() => {
    const nodes = data.value?.nodes || [];
    const total = nodes.length;
    const online = nodes.filter((n) => n.online).length;
    if (!total) return { total, online, color: 'neutral', text: '暂无节点' };
    if (!online) return { total, online, color: 'off', text: '全部离线' };
    if (online < total) return { total, online, color: 'busy', text: `${total - online} 个离线` };
    return { total, online, color: 'ok', text: '全部在线' };
  });

  // 忙碌在前、空闲居中、离线垫底
  const nodeRows = computed(() => {
    const rank = (n: { currentTask: string | null; online: boolean }) => (n.currentTask ? 0 : n.online ? 1 : 2);
    return [...(data.value?.nodes || [])].sort((a, b) => rank(a) - rank(b));
  });

  // 状态色直接写 var(--hue-*)：CSS 能解析的地方不必取实际色值
  const ringStyle = computed(() => {
    const pct = data.value?.passRate ?? 0;
    const color = pct >= 90 ? 'var(--hue-green)' : pct >= 60 ? 'var(--hue-orange)' : 'var(--hue-red)';
    return { background: `conic-gradient(${color} ${pct * 3.6}deg, var(--border-color) 0deg)` };
  });

  function loadColor(pct: number) {
    return pct >= 80 ? 'var(--hue-red)' : pct >= 60 ? 'var(--hue-orange)' : 'var(--hue-green)';
  }

  // ECharts 必须拿到实际色值：从当前主题令牌取色，切主题后重新渲染
  const trendRef = ref<HTMLDivElement | null>(null);
  const { setOptions } = useECharts(trendRef as Ref<HTMLDivElement>, 'default');

  function renderTrend() {
    const trend = data.value?.trend;
    if (!trend) return;
    const c = chartPalette();
    setOptions({
      grid: { left: 36, right: 12, top: 28, bottom: 24 },
      tooltip: { trigger: 'axis' },
      legend: { right: 0, top: 0, textStyle: { color: c.axis }, itemWidth: 12, itemHeight: 8 },
      xAxis: {
        type: 'category',
        data: trend.map((d) => d.date),
        axisLine: { lineStyle: { color: c.split } },
        axisLabel: { color: c.axis },
      },
      yAxis: {
        type: 'value',
        axisLabel: { color: c.axis },
        splitLine: { lineStyle: { color: c.split } },
      },
      series: [
        {
          name: '成功',
          type: 'line',
          smooth: true,
          data: trend.map((d) => d.success),
          itemStyle: { color: c.accent },
          areaStyle: { color: `rgba(${c.accentRgb}, 0.12)` },
        },
        {
          name: '失败',
          type: 'bar',
          barWidth: 10,
          data: trend.map((d) => d.failed),
          itemStyle: { color: c.red, borderRadius: [3, 3, 0, 0] },
        },
      ],
    });
  }

  const { getAppTheme } = useRootSetting();
  watch(getAppTheme, () => nextTick(renderTrend));

  onMounted(async () => {
    data.value = await getDashboard();
    await nextTick();
    renderTrend();
  });
</script>

<style lang="less" scoped>
  .dash {
    display: flex;
    flex-direction: column;
    gap: 16px;
    padding: 16px;
  }

  .cards {
    display: grid;
    grid-template-columns: 2fr 1fr 1fr 1fr;
    gap: 12px;
    align-items: stretch;
  }

  .stat-card {
    display: flex;
    align-items: center;
    gap: 14px;
    padding: 16px;
    transition:
      border-color 0.15s,
      background 0.15s;
    border: 1px solid var(--border-color);
    border-radius: 4px;
    background: var(--bg-card);
    cursor: pointer;

    &:hover {
      border-color: var(--accent);
      background: var(--bg-hover);
    }
  }

  // 图标底块：状态色 12% 透明底 + 同色相 -text 图标
  .stat-icon {
    display: flex;
    flex-shrink: 0;
    align-items: center;
    justify-content: center;
    width: 46px;
    height: 46px;
    border-radius: 10px;

    &.ok {
      background: rgba(var(--hue-green-rgb), 0.12);
      color: var(--hue-green-text);
    }

    &.off {
      background: rgba(var(--hue-slate-rgb), 0.14);
      color: var(--text-muted);
    }

    &.busy {
      background: rgba(var(--hue-orange-rgb), 0.12);
      color: var(--hue-orange-text);
    }

    &.neutral {
      background: rgba(var(--accent-rgb), 0.12);
      color: var(--accent);
    }
  }

  // 绯红的强调色是红的，中性图标用灰蓝，免得空闲状态看着像告警
  html[data-app-theme='crimson'] .stat-icon.neutral {
    background: rgba(var(--hue-slate-rgb), 0.12);
    color: var(--hue-slate-text);
  }

  .stat-body {
    min-width: 0;
  }

  .stat-label {
    color: var(--text-muted);
    font-size: var(--vben-font-size-sm);
  }

  .stat-value {
    color: var(--text-primary);
    font-size: 22px;
    font-weight: 700;
    line-height: 1.3;
  }

  .stat-sub {
    color: var(--text-secondary);
    font-size: var(--vben-font-size-sm);
  }

  .node-card {
    gap: 12px;
    min-width: 0;
    padding: 12px 14px;
  }

  .nc-head {
    display: flex;
    flex-shrink: 0;
    align-items: center;
    gap: 12px;
  }

  .nc-list {
    display: grid;
    flex: 1;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 3px 10px;
    min-width: 0;
    max-height: 96px;
    padding-left: 12px;
    overflow-y: auto;
    border-left: 1px solid var(--border-color);
  }

  .nc-item {
    display: flex;
    align-items: center;
    gap: 6px;
    min-width: 0;
    font-size: 12px;
    line-height: 18px;
    white-space: nowrap;
  }

  .nc-name {
    flex-shrink: 0;
    max-width: 45%;
    overflow: hidden;
    color: var(--text-primary);
    font-weight: 600;
    text-overflow: ellipsis;
  }

  .nc-tag {
    max-width: 55%;
    height: 18px;
    margin: 0;
    padding: 0 6px;
    overflow: hidden;
    border-radius: 4px;
    font-size: 12px;
    line-height: 16px;
    text-overflow: ellipsis;
  }

  .nc-offline {
    color: var(--text-muted);
  }

  .ring {
    display: flex;
    position: relative;
    flex-shrink: 0;
    align-items: center;
    justify-content: center;
    width: 52px;
    height: 52px;
    border-radius: 50%;

    &::after {
      content: '';
      position: absolute;
      width: 40px;
      height: 40px;
      border-radius: 50%;
      background: var(--bg-card);
    }
  }

  .ring-num {
    position: relative;
    z-index: 1;
    color: var(--text-primary);
    font-size: var(--vben-font-size-sm);
    font-weight: 700;
  }

  .skeleton-card {
    min-height: 96px;
    cursor: default;

    :deep(.ant-skeleton) {
      width: 100%;
    }
  }

  // minmax(0, …)：带 scroll.y 的表格会把列宽回写到表头，轨道按内容撑开会无限变宽
  .mid {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 16px;

    > .ant-card {
      display: flex;
      flex-direction: column;
    }
  }

  .hdr {
    display: flex;
    align-items: center;
    justify-content: space-between;
  }

  .fail-card {
    border-left: 3px solid var(--error-color);
  }

  .fail-x {
    margin-right: 2px;
    font-weight: 700;
  }

  .strong {
    font-weight: 500;
  }

  .trend-chart {
    width: 100%;
    height: 240px;
  }

  .load-list {
    display: flex;
    flex-direction: column;
    gap: 10px;
  }

  .load-row {
    display: grid;
    grid-template-columns: 110px 32px minmax(0, 1fr) 32px minmax(0, 1fr);
    align-items: center;
    gap: 6px;

    &.off {
      grid-template-columns: 110px 1fr;
    }

    :deep(.ant-progress) {
      margin: 0;
    }
  }

  .load-name {
    color: var(--text-primary);
    font-weight: 600;
  }

  .load-label,
  .muted {
    color: var(--text-muted);
    font-size: 12px;
  }

  @media (max-width: 1400px) {
    .cards {
      grid-template-columns: repeat(3, minmax(0, 1fr));
    }

    .node-card {
      grid-column: span 3;
    }
  }

  @media (max-width: 1100px) {
    .mid {
      grid-template-columns: minmax(0, 1fr);
    }
  }
</style>
