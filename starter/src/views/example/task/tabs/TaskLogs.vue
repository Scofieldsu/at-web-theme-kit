<template>
  <a-card class="theme-card">
    <template #title>
      <div class="hdr">
        <span class="sec-title tint-cyan" :class="{ 'sec-status tint-cyan': streaming }">
          <CodeOutlined />运行日志{{ streaming ? ' · 实时' : '' }}
        </span>
        <a-space :size="8">
          <a-radio-group v-model:value="level" size="small" button-style="solid">
            <a-radio-button value="">全部</a-radio-button>
            <a-radio-button value="WARN">警告</a-radio-button>
            <a-radio-button value="ERROR">错误</a-radio-button>
          </a-radio-group>
          <a-button size="small" @click="streaming = !streaming">
            <PauseOutlined v-if="streaming" /><CaretRightOutlined v-else />{{ streaming ? '暂停' : '继续' }}
          </a-button>
          <a-button size="small" @click="lines = []"><ClearOutlined />清空</a-button>
        </a-space>
      </div>
    </template>
    <div ref="termRef" class="terminal">
      <div v-for="(l, i) in shown" :key="i" class="line">
        <span class="ts">{{ fmt(l.ts) }}</span>
        <span class="lv" :class="`lv-${l.level.toLowerCase()}`">{{ l.level.padEnd(5) }}</span>
        <span class="text">{{ l.text }}</span>
      </div>
      <div v-if="!shown.length" class="line empty">暂无日志</div>
    </div>
  </a-card>
</template>

<script lang="ts" setup>
  import { computed, nextTick, onMounted, onUnmounted, ref, watch } from 'vue';
  import { CaretRightOutlined, ClearOutlined, CodeOutlined, PauseOutlined } from '@ant-design/icons-vue';
  import { getTaskLogs } from '@/api/example';
  import type { DemoLogLine } from '@/api/example';

  const lines = ref<DemoLogLine[]>([]);
  const level = ref<'' | 'WARN' | 'ERROR'>('');
  const streaming = ref(true);
  const termRef = ref<HTMLDivElement | null>(null);
  let pool: DemoLogLine[] = [];
  let timer: ReturnType<typeof setInterval> | null = null;

  const shown = computed(() => (level.value ? lines.value.filter((l) => l.level === level.value) : lines.value));

  function fmt(ts: number) {
    return new Date(ts).toLocaleTimeString('zh-CN', { hour12: false });
  }

  // 模拟实时推流：每 1.5 秒从样例里取一行追加到末尾
  function tick() {
    if (!streaming.value || !pool.length) return;
    const next = pool[lines.value.length % pool.length];
    lines.value.push({ ...next, ts: Date.now() });
  }

  watch(
    () => lines.value.length,
    async () => {
      await nextTick();
      termRef.value?.scrollTo({ top: termRef.value.scrollHeight });
    },
  );

  onMounted(async () => {
    pool = await getTaskLogs();
    lines.value = pool.map((l) => ({ ...l }));
    timer = setInterval(tick, 1500);
  });

  onUnmounted(() => {
    if (timer) clearInterval(timer);
  });
</script>

<style lang="less" scoped>
  .hdr {
    display: flex;
    align-items: center;
    justify-content: space-between;
  }

  // 终端面板四套主题都是深底：属于允许写死颜色的例外（见 theme-kit 核心规则）
  .terminal {
    height: 420px;
    padding: 12px 14px;
    overflow: auto;
    border-radius: 6px;
    background: #0d0f13;
    color: #c9d1d9;
    font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
    font-size: 12px;
    line-height: 1.7;
  }

  .line {
    white-space: pre-wrap;
  }

  .ts {
    margin-right: 10px;
    color: #6e7681;
  }

  .lv {
    margin-right: 10px;
    font-weight: 600;
  }

  .lv-info {
    color: #58a6ff;
  }

  .lv-warn {
    color: #e3b341;
  }

  .lv-error {
    color: #f87171;
  }

  .lv-debug {
    color: #8b949e;
  }

  .empty {
    color: #6e7681;
  }
</style>
