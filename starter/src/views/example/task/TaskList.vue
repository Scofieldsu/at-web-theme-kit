<template>
  <div class="page">
    <a-card class="theme-card filter-card">
      <div class="filter-bar">
        <div class="filter-group">
          <span class="filter-label">关键字</span>
          <a-input
            v-model:value="query.keyword"
            placeholder="任务名 / 编号"
            allow-clear
            style="width: 220px"
            @press-enter="search"
          >
            <template #prefix><SearchOutlined class="input-icon" /></template>
          </a-input>
        </div>
        <div class="filter-group">
          <span class="filter-label">状态</span>
          <a-select v-model:value="query.status" :options="statusOptions" style="width: 120px" @change="search" />
        </div>
        <div class="filter-group">
          <span class="filter-label">类型</span>
          <SegTabs :value="query.type" :options="typeOptions" size="small" @update:value="onTypeChange" />
        </div>
        <div class="filter-actions">
          <a-button @click="reset">重置</a-button>
          <a-button type="primary" @click="search"><SearchOutlined />查询</a-button>
        </div>
      </div>
    </a-card>

    <a-card class="theme-card mt-3">
      <template #title>
        <div class="hdr">
          <span class="sec-title tint-indigo"><UnorderedListOutlined />任务列表</span>
          <span class="hit-count">共 <strong>{{ total }}</strong> 条</span>
        </div>
      </template>
      <a-table
        :data-source="items"
        :columns="columns"
        :loading="loading"
        :pagination="pagination"
        row-key="id"
        size="small"
        class="theme-table"
        @change="onTableChange"
      >
        <template #bodyCell="{ column, record }">
          <template v-if="column.key === 'id'">
            <span class="mono">{{ record.id }}</span>
          </template>
          <template v-else-if="column.key === 'type'">
            <span class="type-chip" :class="`hue-${TYPE_HUE[record.type]}`">{{ TYPE_TEXT[record.type] }}</span>
          </template>
          <template v-else-if="column.key === 'status'">
            <a-tag :color="STATUS_TAG[record.status]">{{ STATUS_TEXT[record.status] }}</a-tag>
          </template>
          <template v-else-if="column.key === 'result'">
            <div v-if="record.status === 'success' || record.status === 'failed'" class="result-badges">
              <span class="status-badge passed">通过 {{ record.passed }}</span>
              <span v-if="record.failed" class="status-badge failed">失败 {{ record.failed }}</span>
            </div>
            <span v-else class="muted">—</span>
          </template>
          <template v-else-if="column.key === 'createdAt'">{{ fmtTime(record.createdAt) }}</template>
          <template v-else-if="column.key === 'action'">
            <a-button type="link" size="small" @click="detail = record">详情</a-button>
          </template>
        </template>
      </a-table>
    </a-card>

    <a-drawer :open="!!detail" :title="detail?.name" width="640" @close="closeDetail">
      <template #extra>
        <a-button size="small" :loading="rerunning" :disabled="detail?.status === 'running'" @click="rerun">
          <RedoOutlined />重跑
        </a-button>
      </template>
      <ActionResult
        v-if="rerunResult"
        v-bind="rerunResult"
        class="mb-3"
        @close="rerunResult = null"
      />
      <a-descriptions v-if="detail" :column="1" bordered size="small">
        <a-descriptions-item label="编号"><span class="mono">{{ detail.id }}</span></a-descriptions-item>
        <a-descriptions-item label="类型">{{ TYPE_TEXT[detail.type] }}</a-descriptions-item>
        <a-descriptions-item label="状态">
          <a-tag :color="STATUS_TAG[detail.status]">{{ STATUS_TEXT[detail.status] }}</a-tag>
        </a-descriptions-item>
        <a-descriptions-item label="节点">{{ detail.node }}</a-descriptions-item>
        <a-descriptions-item label="负责人">{{ detail.owner }}</a-descriptions-item>
        <a-descriptions-item label="创建时间">{{ fmtTime(detail.createdAt) }}</a-descriptions-item>
        <a-descriptions-item label="耗时">{{ detail.duration ? `${detail.duration}s` : '—' }}</a-descriptions-item>
      </a-descriptions>
      <div class="log-title">执行日志</div>
      <LogViewer :text="detailLog" height="300px" />
    </a-drawer>
  </div>
</template>

<script lang="ts" setup>
  import { computed, onMounted, reactive, ref } from 'vue';
  import { useRoute } from 'vue-router';
  import type { TablePaginationConfig } from 'ant-design-vue';
  import { RedoOutlined, SearchOutlined, UnorderedListOutlined } from '@ant-design/icons-vue';
  import { ActionResult, LogViewer, SegTabs } from '@/components/Patterns';
  import type { SegOption } from '@/components/Patterns';
  import { getTasks } from '@/api/example';
  import type { DemoTask, TaskQuery } from '@/api/example';

  defineOptions({ name: 'TaskList' });

  const STATUS_TEXT: Record<string, string> = { success: '成功', failed: '失败', running: '运行中', pending: '排队' };
  const STATUS_TAG: Record<string, string> = { success: 'success', failed: 'error', running: 'processing', pending: 'default' };
  const TYPE_TEXT: Record<DemoTask['type'], string> = { build: '构建', check: '巡检', sync: '同步', report: '报表' };
  // 分类色只用来区分，不表示好坏：避开红 / 绿，免得和状态混淆
  const TYPE_HUE: Record<DemoTask['type'], string> = { build: 'indigo', check: 'blue', sync: 'cyan', report: 'violet' };

  const statusOptions = [
    { label: '全部', value: '' },
    ...Object.entries(STATUS_TEXT).map(([value, label]) => ({ label, value })),
  ];
  const typeOptions: SegOption[] = [
    { value: '', label: '全部' },
    ...Object.entries(TYPE_TEXT).map(([value, label]) => ({ value, label })),
  ];

  const route = useRoute();
  const loading = ref(false);
  const items = ref<DemoTask[]>([]);
  const total = ref(0);
  const detail = ref<DemoTask | null>(null);

  const query = reactive<Required<TaskQuery>>({
    keyword: '',
    status: (String(route.query.status || '') as TaskQuery['status']) || '',
    type: '',
    page: 1,
    pageSize: 10,
  });

  const columns = [
    { title: '编号', key: 'id', width: 90 },
    { title: '任务', dataIndex: 'name', key: 'name', ellipsis: true },
    { title: '类型', key: 'type', width: 80 },
    { title: '状态', key: 'status', width: 90 },
    { title: '结果', key: 'result', width: 200 },
    { title: '负责人', dataIndex: 'owner', key: 'owner', width: 90 },
    { title: '创建时间', key: 'createdAt', width: 120 },
    { title: '', key: 'action', width: 70 },
  ];

  const pagination = computed<TablePaginationConfig>(() => ({
    current: query.page,
    pageSize: query.pageSize,
    total: total.value,
    showSizeChanger: true,
    size: 'small',
  }));

  function fmtTime(ts: number) {
    const d = new Date(ts);
    const p = (n: number) => String(n).padStart(2, '0');
    return `${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}`;
  }

  async function load() {
    loading.value = true;
    try {
      const res = await getTasks(query);
      items.value = res.items;
      total.value = res.total;
    } finally {
      loading.value = false;
    }
  }

  function search() {
    query.page = 1;
    load();
  }

  function onTypeChange(v: string) {
    query.type = v as NonNullable<TaskQuery['type']>;
    search();
  }

  // ── 详情抽屉：执行日志 + 重跑结果 ─────────────────────────────
  const rerunning = ref(false);
  const rerunResult = ref<{ ok: boolean; title: string; lines: string[]; raw?: unknown } | null>(null);

  const detailLog = computed(() => {
    const t = detail.value;
    if (!t) return '';
    const at = (offset: number) => fmtTime(t.createdAt + offset * 1000).slice(6);
    const lines = [
      `[${at(0)}] 任务 ${t.id} 已创建，分配到节点 ${t.node}`,
      `[${at(2)}] 拉取代码与依赖完成`,
      `[${at(5)}] 开始执行：${t.name}`,
    ];
    if (t.status === 'pending') return `[${at(0)}] 任务 ${t.id} 排队中，等待空闲节点\n`;
    if (t.status === 'running') lines.push(`[${at(8)}] 执行中… 已完成 ${t.passed} 项`);
    if (t.status === 'success') lines.push(`[${at(t.duration)}] 全部 ${t.passed} 项通过，任务成功`);
    if (t.status === 'failed') {
      lines.push(`[${at(t.duration - 2)}] WARNING 第 ${t.passed + 1} 项重试 1 次`);
      lines.push(`[${at(t.duration)}] ERROR ${t.failed} 项失败，任务结束`);
    }
    return lines.join('\n') + '\n';
  });

  function closeDetail() {
    detail.value = null;
    rerunResult.value = null;
  }

  async function rerun() {
    const t = detail.value;
    if (!t) return;
    rerunning.value = true;
    await new Promise((r) => setTimeout(r, 600));
    rerunning.value = false;
    rerunResult.value = {
      ok: true,
      title: `已重新提交「${t.name}」`,
      lines: [`新任务排在节点 ${t.node} 的队列里`, '演示环境不会真正执行'],
      raw: { id: `${t.id}-r1`, node: t.node, status: 'pending' },
    };
  }

  function reset() {
    Object.assign(query, { keyword: '', status: '', type: '', page: 1 });
    load();
  }

  function onTableChange(p: TablePaginationConfig) {
    query.page = p.current || 1;
    query.pageSize = p.pageSize || 10;
    load();
  }

  onMounted(load);
</script>

<style lang="less" scoped>
  .page {
    padding: 16px;
  }

  // 全局 .filter-* 只管间距和字色，排布由页面决定：筛选项一行排开，操作按钮另起一行（全局给了虚线分隔）
  .filter-bar {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    column-gap: 24px !important;
  }

  .filter-group {
    display: inline-flex;
    align-items: center;
  }

  .filter-actions {
    display: flex;
    flex-basis: 100%;
    justify-content: flex-end;
  }

  .input-icon {
    color: var(--text-muted);
  }

  .log-title {
    margin: 16px 0 8px;
    color: var(--text-primary);
    font-weight: 600;
  }

  .hdr {
    display: flex;
    align-items: center;
    justify-content: space-between;
  }

  .mono {
    font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
  }

  .muted {
    color: var(--text-muted);
  }

  .result-badges {
    display: flex;
    gap: 6px;
    white-space: nowrap;
  }

  // 分类小标签：色相 12% 底 + 同色相 -text 字
  .type-chip {
    padding: 0 8px;
    border-radius: 4px;
    font-size: 12px;
    line-height: 20px;
  }

  @type-hues: indigo, blue, cyan, violet;

  each(@type-hues, {
    .type-chip.hue-@{value} {
      background: ~'rgba(var(--hue-@{value}-rgb), 0.12)';
      color: ~'var(--hue-@{value}-text)';
    }
  });
</style>
