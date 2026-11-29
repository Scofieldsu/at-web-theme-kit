<template>
  <div>
    <div class="status-bar">
      <span class="stat"><span class="dot" :class="form.mode === 'manual' ? '' : 'ok'" />触发方式 {{ triggerText }}</span>
      <span class="stat">分支 {{ form.branches.length }} 个</span>
      <span class="stat">并发 {{ form.concurrency }} · 失败重试 {{ form.retry }} 次</span>
      <span v-if="dirty" class="stat warn-text">有未保存的修改</span>
      <span class="grow" />
      <a-button type="primary" size="small" :loading="saving" @click="save"><SaveOutlined />保存</a-button>
    </div>

    <a-card class="theme-card">
      <template #title>
        <span class="sec-title tint-orange"><ThunderboltOutlined />触发条件</span>
      </template>
      <a-form layout="vertical" class="form">
        <a-form-item label="触发方式">
          <a-radio-group v-model:value="form.mode">
            <a-radio v-for="(label, key) in MODE_LABEL" :key="key" :value="key">{{ label }}</a-radio>
          </a-radio-group>
        </a-form-item>
        <a-form-item v-if="form.mode === 'schedule'" label="定时表达式（cron）">
          <a-input v-model:value="form.cron" class="mono" placeholder="0 2 * * *" style="width: 240px" />
          <div class="hint">分 时 日 月 周，例如 <span class="mono">0 2 * * *</span> 表示每天 02:00。</div>
        </a-form-item>
        <a-form-item label="监听分支">
          <a-select v-model:value="form.branches" mode="tags" placeholder="输入分支名回车，支持通配符" />
        </a-form-item>
      </a-form>
    </a-card>

    <a-collapse class="sec-collapse mt-3" :bordered="false">
      <a-collapse-panel key="advanced">
        <template #header>
          <span class="sec-title tint-blue"><SettingOutlined />执行策略</span>
        </template>
        <a-form layout="inline">
          <a-form-item label="同时执行">
            <a-input-number v-model:value="form.concurrency" :min="1" :max="10" addon-after="个" />
          </a-form-item>
          <a-form-item label="失败重试">
            <a-input-number v-model:value="form.retry" :min="0" :max="3" addon-after="次" />
          </a-form-item>
        </a-form>
      </a-collapse-panel>
    </a-collapse>
  </div>
</template>

<script lang="ts" setup>
  import { computed, onMounted, reactive, ref } from 'vue';
  import { message } from 'ant-design-vue';
  import { SaveOutlined, SettingOutlined, ThunderboltOutlined } from '@ant-design/icons-vue';
  import { getFlowSettings, saveFlowSettings } from '@/api/example';
  import type { FlowSettings } from '@/api/example';

  type Trigger = FlowSettings['trigger'];

  const MODE_LABEL: Record<Trigger['mode'], string> = { manual: '仅手动', schedule: '定时', push: '代码推送' };

  const form = reactive<Trigger>({ mode: 'manual', cron: '', branches: [], concurrency: 1, retry: 0 });
  const original = ref('');
  const saving = ref(false);
  const dirty = computed(() => !!original.value && JSON.stringify(form) !== original.value);
  const triggerText = computed(() =>
    form.mode === 'schedule' ? `定时（${form.cron || '未设置'}）` : MODE_LABEL[form.mode],
  );

  async function save() {
    if (form.mode === 'schedule' && form.cron.trim().split(/\s+/).length !== 5) {
      message.error('cron 表达式需要 5 段');
      return;
    }
    saving.value = true;
    try {
      await saveFlowSettings('trigger', { ...form, branches: [...form.branches] });
      original.value = JSON.stringify(form);
      message.success('已保存');
    } finally {
      saving.value = false;
    }
  }

  onMounted(async () => {
    const all = await getFlowSettings();
    Object.assign(form, all.trigger);
    original.value = JSON.stringify(form);
  });

  defineExpose({ isDirty: () => dirty.value });
</script>

<style lang="less" scoped>
  @import '@/design/patterns/settings-layout.less';

  .outline-buttons();

  .form {
    max-width: 720px;
  }
</style>
