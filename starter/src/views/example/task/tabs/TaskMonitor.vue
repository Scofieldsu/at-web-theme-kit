<template>
  <div class="monitor">
    <div class="status-bar">
      <span class="stat"><span class="dot" :class="running.length ? 'warn' : 'ok'" />运行中 {{ running.length }}</span>
      <span class="stat"><span class="dot" />排队 {{ pending.length }}</span>
      <span class="stat"><span class="dot ok" />在线节点 {{ onlineNodes }} / {{ nodes.length }}</span>
      <span class="grow" />
      <a-button size="small" class="btn-soft-blue" :loading="loading" @click="load"><ReloadOutlined />刷新</a-button>
    </div>

    <a-card class="theme-card">
      <template #title>
        <span class="sec-title tint-orange"><ThunderboltOutlined />运行中的任务</span>
      </template>
      <a-empty v-if="!running.length && !loading" description="当前没有运行中的任务" />
      <div v-else class="pf-cards">
        <div v-for="t in running" :key="t.id" class="pf-card pf-card-orange">
          <div class="pf-head">
            <span class="pf-tag">{{ TYPE_TEXT[t.type] }}</span>
            <span class="mono small muted">{{ t.id }}</span>
          </div>
          <b class="task-name">{{ t.name }}</b>
          <a-progress :percent="t.progress" size="small" :stroke-color="progressColor" />
          <div class="pf-status">
            <span>节点 {{ t.node }}</span>
            <span>负责人 {{ t.owner }}</span>
          </div>
        </div>
      </div>
    </a-card>

    <a-card class="theme-card mt-3">
      <template #title>
        <span class="sec-title tint-green"><ClusterOutlined />节点</span>
      </template>
      <div class="pf-cards">
        <div
          v-for="n in nodes"
          :key="n.id"
          class="pf-card"
          :class="[n.online ? (n.currentTask ? 'pf-card-orange' : 'pf-card-green') : 'pf-card-slate', { off: !n.online }]"
        >
          <div class="pf-head">
            <span class="pf-tag">{{ n.name }}</span>
            <span class="small muted">{{ n.ip }}</span>
          </div>
          <div class="pf-status">
            <span v-if="!n.online">离线</span>
            <span v-else-if="n.currentTask">执行中：{{ n.currentTask }}</span>
            <span v-else>空闲</span>
            <span v-if="n.online">CPU {{ n.cpu }}% · 内存 {{ n.mem }}%</span>
          </div>
        </div>
      </div>
    </a-card>
  </div>
</template>

<script lang="ts" setup>
  import { computed, onMounted, ref } from 'vue';
  import { ClusterOutlined, ReloadOutlined, ThunderboltOutlined } from '@ant-design/icons-vue';
  import { getActiveTasks, getNodes } from '@/api/example';
  import type { DemoNode, DemoTask } from '@/api/example';

  const TYPE_TEXT: Record<DemoTask['type'], string> = { build: '构建', check: '巡检', sync: '同步', report: '报表' };
  // 渐变两端都用令牌：浅端是强调色 55% 透明，深端是强调色本身
  const progressColor = { '0%': 'rgba(var(--accent-rgb), 0.55)', '100%': 'var(--accent)' };

  const loading = ref(false);
  const tasks = ref<DemoTask[]>([]);
  const nodes = ref<DemoNode[]>([]);

  const running = computed(() => tasks.value.filter((t) => t.status === 'running'));
  const pending = computed(() => tasks.value.filter((t) => t.status === 'pending'));
  const onlineNodes = computed(() => nodes.value.filter((n) => n.online).length);

  async function load() {
    loading.value = true;
    try {
      [tasks.value, nodes.value] = await Promise.all([getActiveTasks(), getNodes()]);
    } finally {
      loading.value = false;
    }
  }

  onMounted(load);
</script>

<style lang="less" scoped>
  @import '@/design/patterns/settings-layout.less';

  .outline-buttons();

  .pf-cards {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }

  .task-name {
    overflow: hidden;
    color: var(--text-primary);
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .muted {
    color: var(--text-muted);
  }

  .pf-card :deep(.ant-progress) {
    margin: 0;
  }
</style>
