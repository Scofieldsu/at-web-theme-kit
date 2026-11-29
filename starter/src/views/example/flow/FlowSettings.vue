<template>
  <div class="page" :style="hueVars">
    <a-tabs class="flow-tabs" :activeKey="tab" destroy-inactive-tab-pane @change="onTabChange">
      <template #rightExtra>
        <a-popconfirm title="清掉本地保存的设置，恢复示例数据？" @confirm="resetAll">
          <a-button size="small" class="btn-soft-orange"><UndoOutlined />恢复示例</a-button>
        </a-popconfirm>
      </template>

      <a-tab-pane key="basic">
        <template #tab>
          <span class="menu-chip"><ProfileOutlined />基础信息<span v-if="unsaved('basic')" class="unsaved-dot" /></span>
        </template>
        <p class="step-note">先填流程名称、负责人和目标环境。</p>
        <BasicStep ref="basicRef" />
      </a-tab-pane>

      <a-tab-pane key="trigger">
        <template #tab>
          <span class="menu-chip"><ThunderboltOutlined />触发规则<span v-if="unsaved('trigger')" class="unsaved-dot" /></span>
        </template>
        <p class="step-note">决定什么时候自动跑、跑哪些分支、同时跑几个。</p>
        <TriggerStep ref="triggerRef" />
      </a-tab-pane>

      <a-tab-pane key="notify">
        <template #tab>
          <span class="menu-chip"><BellOutlined />通知渠道<span v-if="unsaved('notify')" class="unsaved-dot" /></span>
        </template>
        <p class="step-note">执行结束后从这里发通知，并决定结果留多久。</p>
        <NotifyStep ref="notifyRef" />
      </a-tab-pane>
    </a-tabs>
  </div>
</template>

<script lang="ts" setup>
  import { computed, ref } from 'vue';
  import { BellOutlined, ProfileOutlined, ThunderboltOutlined, UndoOutlined } from '@ant-design/icons-vue';
  import { useRoute, useRouter } from 'vue-router';
  import { moduleHueVars } from '@/components/FlowTabs';
  import { confirmDiscard, useUnsavedGuard } from '@/hooks/web/useUnsavedGuard';
  import BasicStep from './steps/BasicStep.vue';
  import TriggerStep from './steps/TriggerStep.vue';
  import NotifyStep from './steps/NotifyStep.vue';

  // 步骤式设置页：标签之间画流程箭头，当前步骤存在 ?tab= 里，切走前提示未保存的修改
  defineOptions({ name: 'FlowSettings' });

  const TABS = ['basic', 'trigger', 'notify'] as const;
  type Tab = (typeof TABS)[number];

  const route = useRoute();
  const router = useRouter();
  const hueVars = computed(() => moduleHueVars(route));

  const tab = computed<Tab>(() => {
    const q = String(route.query.tab || 'basic');
    return (TABS as readonly string[]).includes(q) ? (q as Tab) : 'basic';
  });

  type StepRef = { isDirty?: () => boolean } | null;
  const basicRef = ref<StepRef>(null);
  const triggerRef = ref<StepRef>(null);
  const notifyRef = ref<StepRef>(null);

  const stepRefs = { basic: basicRef, trigger: triggerRef, notify: notifyRef };

  function dirty() {
    return !!stepRefs[tab.value].value?.isDirty?.();
  }

  // 只有当前标签挂载着（destroy-inactive-tab-pane），所以只有它可能显示未保存点
  const unsaved = (key: Tab) => key === tab.value && dirty();

  useUnsavedGuard(dirty);

  function go(next: string) {
    router.replace({ path: route.path, query: { tab: next } });
  }

  async function onTabChange(key: string | number) {
    const next = String(key);
    if (next === tab.value) return;
    if (!dirty() || (await confirmDiscard('切换标签后，当前标签的修改会丢失。'))) go(next);
  }

  function resetAll() {
    localStorage.removeItem('starter_flow_settings');
    window.location.reload();
  }
</script>

<style lang="less" scoped>
  @import '@/components/FlowTabs/module-tabs.less';
  @import '@/design/patterns/settings-layout.less';

  .page {
    padding: 16px;
  }

  .step-note {
    margin: 0 0 12px;
    color: var(--text-secondary);
    font-size: 12px;
  }

  .flow-tabs {
    :deep(.ant-tabs-nav-list) {
      gap: 20px;
    }

    :deep(.ant-tabs-tab) {
      position: relative;
    }

    // 流程箭头：实心三角，画在第二个起每个标签前
    :deep(.ant-tabs-tab + .ant-tabs-tab)::before {
      content: '';
      position: absolute;
      top: 50%;
      left: -14px;
      width: 0;
      height: 0;
      transform: translateY(-50%);
      border-width: 6px 0 6px 9px;
      border-style: solid;
      border-color: transparent transparent transparent var(--text-muted);
      pointer-events: none;
    }
  }
</style>
