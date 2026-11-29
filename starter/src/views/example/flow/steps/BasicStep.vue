<template>
  <div>
    <div class="status-bar">
      <span class="stat">流程 <b>{{ form.name || '未命名' }}</b></span>
      <span class="stat">环境 <span class="stat-tag" :class="ENV_TAG[form.env]">{{ ENV_LABEL[form.env] }}</span></span>
      <span class="stat">负责人 {{ form.owner || '—' }}</span>
      <span v-if="dirty" class="stat warn-text">有未保存的修改</span>
      <span class="grow" />
      <a-button size="small" :disabled="!dirty" @click="showDiff = !showDiff">
        <DiffOutlined />{{ showDiff ? '收起改动' : '查看改动' }}
      </a-button>
      <a-button type="primary" size="small" :loading="saving" @click="save"><SaveOutlined />保存</a-button>
    </div>

    <ConfigDiffView
      v-if="showDiff && dirty"
      class="diff-pane"
      :old-text="original"
      :new-text="current"
      old-label="已保存"
      new-label="当前内容（未保存）"
    />

    <a-card class="theme-card">
      <template #title>
        <span class="sec-title tint-purple"><ProfileOutlined />基础信息</span>
      </template>
      <template #extra>
        <HelpPopover title="基础信息怎么填">
          <div>流程名称会出现在任务列表和通知里，建议写清楚用途。</div>
          <div>目标环境决定默认的执行节点；生产环境只能手动触发。</div>
          <div>改完点保存，或用页面底部的保存条；没保存就离开会提示。</div>
        </HelpPopover>
      </template>
      <a-form layout="vertical" class="form">
        <a-row :gutter="16">
          <a-col :span="12">
            <a-form-item label="流程名称" required>
              <a-input v-model:value="form.name" placeholder="如：主干流水线" />
            </a-form-item>
          </a-col>
          <a-col :span="12">
            <a-form-item label="负责人">
              <a-input v-model:value="form.owner" placeholder="姓名" />
            </a-form-item>
          </a-col>
        </a-row>
        <a-form-item label="目标环境">
          <a-radio-group v-model:value="form.env" button-style="solid">
            <a-radio-button v-for="(label, key) in ENV_LABEL" :key="key" :value="key">{{ label }}</a-radio-button>
          </a-radio-group>
          <div class="hint">生产环境的流程只能由负责人手动触发。</div>
        </a-form-item>
        <a-form-item label="说明">
          <a-textarea v-model:value="form.description" :rows="3" placeholder="这个流程做什么" />
        </a-form-item>
      </a-form>
    </a-card>

    <StickySaveBar :dirty="dirty" :saving="saving" @save="save" @discard="discard" />
  </div>
</template>

<script lang="ts" setup>
  import { computed, onMounted, reactive, ref } from 'vue';
  import { message } from 'ant-design-vue';
  import { DiffOutlined, ProfileOutlined, SaveOutlined } from '@ant-design/icons-vue';
  import { ConfigDiffView, HelpPopover, StickySaveBar } from '@/components/Patterns';
  import { getFlowSettings, saveFlowSettings } from '@/api/example';
  import type { FlowSettings } from '@/api/example';

  type Basic = FlowSettings['basic'];

  const ENV_LABEL: Record<Basic['env'], string> = { dev: '开发', staging: '预发', prod: '生产' };
  const ENV_TAG: Record<Basic['env'], string> = { dev: 'tag-blue', staging: 'tag-cyan', prod: 'tag-purple' };

  const form = reactive<Basic>({ name: '', owner: '', env: 'dev', description: '' });
  const original = ref('');
  const saving = ref(false);
  const showDiff = ref(false);
  const current = computed(() => JSON.stringify(form, null, 2));
  const dirty = computed(() => !!original.value && current.value !== original.value);

  function discard() {
    Object.assign(form, JSON.parse(original.value));
    showDiff.value = false;
  }

  async function save() {
    if (!form.name.trim()) {
      message.error('流程名称不能为空');
      return;
    }
    saving.value = true;
    try {
      await saveFlowSettings('basic', { ...form });
      original.value = current.value;
      showDiff.value = false;
      message.success('已保存');
    } finally {
      saving.value = false;
    }
  }

  onMounted(async () => {
    const all = await getFlowSettings();
    Object.assign(form, all.basic);
    original.value = current.value;
  });

  defineExpose({ isDirty: () => dirty.value });
</script>

<style lang="less" scoped>
  @import '@/design/patterns/settings-layout.less';

  .outline-buttons();

  .form {
    max-width: 720px;
  }

  .diff-pane {
    margin-bottom: 12px;
  }
</style>
