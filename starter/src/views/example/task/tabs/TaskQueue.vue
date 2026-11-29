<template>
  <a-card class="theme-card">
    <template #title>
      <div class="hdr">
        <span class="sec-title tint-orange"><OrderedListOutlined />执行队列</span>
        <span class="hint">排在前面的先执行；运行中的任务不能调整顺序</span>
      </div>
    </template>
    <a-table :data-source="queue" :columns="columns" :pagination="false" :loading="loading" row-key="id" size="small">
      <template #bodyCell="{ column, record, index }">
        <template v-if="column.key === 'order'">
          <span class="order">{{ index + 1 }}</span>
        </template>
        <template v-else-if="column.key === 'status'">
          <a-tag :color="record.status === 'running' ? 'processing' : 'default'">
            {{ record.status === 'running' ? `运行中 ${record.progress}%` : '排队' }}
          </a-tag>
        </template>
        <template v-else-if="column.key === 'action'">
          <a-space :size="6">
            <a-button size="small" :disabled="!canMove(index, -1)" @click="move(index, -1)">上移</a-button>
            <a-button size="small" :disabled="!canMove(index, 1)" @click="move(index, 1)">下移</a-button>
            <a-popconfirm title="取消该任务？" @confirm="cancel(index)">
              <a-button size="small" class="btn-soft-red">取消</a-button>
            </a-popconfirm>
          </a-space>
        </template>
      </template>
    </a-table>
  </a-card>
</template>

<script lang="ts" setup>
  import { onMounted, ref } from 'vue';
  import { message } from 'ant-design-vue';
  import { OrderedListOutlined } from '@ant-design/icons-vue';
  import { getActiveTasks } from '@/api/example';
  import type { DemoTask } from '@/api/example';

  const loading = ref(false);
  const queue = ref<DemoTask[]>([]);

  const columns = [
    { title: '#', key: 'order', width: 56 },
    { title: '任务', dataIndex: 'name', key: 'name', ellipsis: true },
    { title: '节点', dataIndex: 'node', key: 'node', width: 140 },
    { title: '负责人', dataIndex: 'owner', key: 'owner', width: 100 },
    { title: '状态', key: 'status', width: 120 },
    { title: '操作', key: 'action', width: 210 },
  ];

  function canMove(index: number, dir: number) {
    const target = index + dir;
    const list = queue.value;
    return target >= 0 && target < list.length && list[index].status === 'pending' && list[target].status === 'pending';
  }

  function move(index: number, dir: number) {
    const list = queue.value;
    [list[index], list[index + dir]] = [list[index + dir], list[index]];
  }

  function cancel(index: number) {
    const [removed] = queue.value.splice(index, 1);
    message.success(`已取消 ${removed.name}`);
  }

  onMounted(async () => {
    loading.value = true;
    try {
      queue.value = await getActiveTasks();
    } finally {
      loading.value = false;
    }
  });
</script>

<style lang="less" scoped>
  @import '@/design/patterns/settings-layout.less';

  .outline-buttons();

  .hdr {
    display: flex;
    align-items: baseline;
    gap: 12px;
  }

  .hint {
    margin: 0;
    font-weight: 400;
  }

  .order {
    color: var(--text-muted);
    font-variant-numeric: tabular-nums;
  }
</style>
