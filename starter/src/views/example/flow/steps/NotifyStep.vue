<template>
  <div>
    <div class="status-bar">
      <a-tooltip title="消息里「查看详情」链接的前缀">
        <span class="stat">
          <span class="dot" :class="form.consoleUrl ? 'ok' : 'warn'" />控制台地址
          <span v-if="form.consoleUrl" class="mono small">{{ form.consoleUrl }}</span>
          <span v-else class="warn-text">未设置，消息不带链接</span>
        </span>
      </a-tooltip>
      <span class="stat">渠道 {{ form.channels.length }} 个，启用 {{ enabledCount }} 个</span>
      <span class="stat">结果保留 {{ form.retentionDays }} 天</span>
      <span v-if="dirty" class="stat warn-text">有未保存的修改</span>
      <span class="grow" />
      <a-button size="small" class="btn-soft-blue" @click="add('chat')"><PlusOutlined />群聊</a-button>
      <a-button size="small" class="btn-soft-purple" @click="add('mail')"><PlusOutlined />邮件</a-button>
      <a-button size="small" class="btn-soft-cyan" @click="add('webhook')"><PlusOutlined />Webhook</a-button>
      <a-button type="primary" size="small" :loading="saving" @click="save"><SaveOutlined />保存</a-button>
    </div>

    <a-card class="theme-card">
      <template #title>
        <span class="sec-title tint-orange"><BellOutlined />通知渠道</span>
      </template>
      <a-form layout="vertical" class="compact-form">
        <a-form-item label="控制台访问地址">
          <a-input v-model:value="form.consoleUrl" placeholder="https://console.example.com" />
          <div class="hint">消息里「查看详情」链接的前缀。留空则消息不带链接。</div>
        </a-form-item>
      </a-form>

      <a-empty v-if="!form.channels.length" description="还没有通知渠道，点状态条上的按钮添加" />
      <!-- 渠道卡片：边框中性，分类色只落在类型标签前的小圆点上 -->
      <div v-else class="pf-cards">
        <div
          v-for="(c, index) in form.channels"
          :key="c.id"
          class="pf-card"
          :class="[`pf-card-${TYPE_META[c.type].hue}`, { off: !c.enabled }]"
        >
          <div class="pf-head">
            <span class="ch-title">
              <span class="pf-tag">{{ TYPE_META[c.type].label }}</span>
              <b class="ch-name" :title="c.name">{{ c.name || '未命名' }}</b>
            </span>
            <a-switch v-model:checked="c.enabled" size="small" />
          </div>
          <div class="ch-events">
            <span v-for="e in c.events" :key="e" class="event-chip">{{ EVENT_LABEL[e] || e }}</span>
            <span v-if="!c.events.length" class="warn-text small">未选择事件</span>
          </div>
          <div class="pf-status">
            <span class="mono ch-target" :title="c.target">{{ c.target || '未填写地址' }}</span>
          </div>
          <div class="pf-actions">
            <a-button size="small" class="btn-soft-blue" @click="editingIndex = index">编辑</a-button>
            <a-button size="small" class="btn-soft-cyan" :loading="testing === index" @click="test(index)">测试</a-button>
            <a-popconfirm title="删除该渠道？保存后生效" @confirm="form.channels.splice(index, 1)">
              <a-button size="small" class="btn-soft-red">删除</a-button>
            </a-popconfirm>
          </div>
        </div>
      </div>
    </a-card>

    <a-card class="theme-card mt-3">
      <template #title>
        <span class="sec-title tint-purple"><FileTextOutlined />报告与保留</span>
      </template>
      <a-form layout="inline">
        <a-form-item label="消息附带报告链接">
          <a-switch v-model:checked="form.attachReport" />
        </a-form-item>
        <a-form-item label="结果保留">
          <a-input-number v-model:value="form.retentionDays" :min="1" :max="365" addon-after="天" />
        </a-form-item>
      </a-form>
    </a-card>

    <a-drawer
      :open="editing !== null"
      :title="editing ? `${TYPE_META[editing.type].label}渠道` : ''"
      width="480"
      @close="editingIndex = null"
    >
      <a-form v-if="editing" layout="vertical">
        <a-form-item label="名称" required>
          <a-input v-model:value="editing.name" placeholder="如：研发群" />
        </a-form-item>
        <a-form-item :label="TYPE_META[editing.type].targetLabel" required>
          <a-input v-model:value="editing.target" :placeholder="TYPE_META[editing.type].placeholder" />
        </a-form-item>
        <a-form-item label="通知事件">
          <a-checkbox-group v-model:value="editing.events" :options="eventOptions" />
        </a-form-item>
      </a-form>
    </a-drawer>
  </div>
</template>

<script lang="ts" setup>
  import { computed, onMounted, reactive, ref } from 'vue';
  import { message } from 'ant-design-vue';
  import { BellOutlined, FileTextOutlined, PlusOutlined, SaveOutlined } from '@ant-design/icons-vue';
  import { getFlowSettings, saveFlowSettings } from '@/api/example';
  import type { FlowChannel, FlowSettings } from '@/api/example';

  type Notify = FlowSettings['notify'];

  const TYPE_META: Record<FlowChannel['type'], { label: string; hue: string; targetLabel: string; placeholder: string }> = {
    chat: { label: '群聊', hue: 'blue', targetLabel: '机器人 Webhook', placeholder: 'https://chat.example.com/hook/...' },
    mail: { label: '邮件', hue: 'violet', targetLabel: '收件人', placeholder: 'someone@example.com' },
    webhook: { label: 'Webhook', hue: 'slate', targetLabel: '回调地址', placeholder: 'https://your-server.com/hook' },
  };

  const EVENT_LABEL: Record<string, string> = { start: '开始', success: '成功', fail: '失败', error: '异常' };
  const eventOptions = Object.entries(EVENT_LABEL).map(([value, label]) => ({ value, label }));

  const form = reactive<Notify>({ consoleUrl: '', channels: [], attachReport: true, retentionDays: 30 });
  const original = ref('');
  const saving = ref(false);
  const testing = ref<number | null>(null);
  const editingIndex = ref<number | null>(null);

  const enabledCount = computed(() => form.channels.filter((c) => c.enabled).length);
  const dirty = computed(() => !!original.value && JSON.stringify(form) !== original.value);
  const editing = computed(() => (editingIndex.value === null ? null : form.channels[editingIndex.value]));

  function add(type: FlowChannel['type']) {
    form.channels.push({ id: Date.now().toString(), type, name: '', target: '', events: ['fail', 'error'], enabled: true });
    editingIndex.value = form.channels.length - 1;
  }

  async function test(index: number) {
    testing.value = index;
    await new Promise((resolve) => setTimeout(resolve, 800));
    testing.value = null;
    message.success('测试消息已发送（模拟）');
  }

  async function save() {
    const bad = form.channels.find((c) => !c.name.trim() || !c.target.trim());
    if (bad) {
      message.error('每个渠道都要填名称和地址');
      return;
    }
    saving.value = true;
    try {
      // reactive 代理不能 structuredClone，用 JSON 往返拿到纯对象
      await saveFlowSettings('notify', JSON.parse(JSON.stringify(form)) as Notify);
      original.value = JSON.stringify(form);
      message.success('已保存');
    } finally {
      saving.value = false;
    }
  }

  onMounted(async () => {
    const all = await getFlowSettings();
    Object.assign(form, all.notify);
    original.value = JSON.stringify(form);
  });

  defineExpose({ isDirty: () => dirty.value });
</script>

<style lang="less" scoped>
  @import '@/design/patterns/settings-layout.less';

  .outline-buttons();

  .compact-form {
    max-width: 560px;

    :deep(.ant-form-item) {
      margin-bottom: 12px;
    }
  }

  .ch-title {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    min-width: 0;
  }

  .ch-name,
  .ch-target {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .ch-target {
    max-width: 100%;
    word-break: normal;
  }

  .ch-events {
    display: flex;
    flex-wrap: wrap;
    gap: 4px;
    min-height: 22px;
  }

  .event-chip {
    padding: 0 6px;
    border-radius: 4px;
    background: rgba(var(--fg-rgb), 0.05);
    color: var(--text-secondary);
    font-size: 12px;
    line-height: 20px;
  }

  .pf-cards {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
</style>
