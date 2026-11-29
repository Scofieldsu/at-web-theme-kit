<template>
  <FlowTabs :tabs="tabs" :dots="dots" />
</template>

<script lang="ts" setup>
  import { onMounted, ref } from 'vue';
  import { CodeOutlined, LineChartOutlined, OrderedListOutlined } from '@ant-design/icons-vue';
  import { FlowTabs } from '@/components/FlowTabs';
  import type { FlowTab, TabDot } from '@/components/FlowTabs';
  import { getActiveTasks, getNodes } from '@/api/example';
  import TaskMonitor from './tabs/TaskMonitor.vue';
  import TaskQueue from './tabs/TaskQueue.vue';
  import TaskLogs from './tabs/TaskLogs.vue';

  // 中心页：三个标签各是一条路由（meta.hub = 'task'），共用这一个组件实例
  defineOptions({ name: 'TaskHub' });

  const tabs: FlowTab[] = [
    { key: 'monitor', title: '运行监控', icon: LineChartOutlined, view: TaskMonitor },
    { key: 'queue', title: '执行队列', icon: OrderedListOutlined, view: TaskQueue },
    { key: 'logs', title: '运行日志', icon: CodeOutlined, view: TaskLogs },
  ];

  // 标签状态点：不切过去也能看到哪个标签需要注意
  const dots = ref<Record<string, TabDot>>({});

  onMounted(async () => {
    const [tasks, nodes] = await Promise.all([getActiveTasks(), getNodes()]);
    const next: Record<string, TabDot> = {};
    const offline = nodes.filter((n) => !n.online);
    if (offline.length) {
      next.monitor = { level: 'bad', title: `${offline.length} 个节点离线：${offline.map((n) => n.name).join('、')}` };
    }
    const pending = tasks.filter((t) => t.status === 'pending').length;
    if (pending) next.queue = { level: 'warn', title: `${pending} 个任务排队中` };
    dots.value = next;
  });
</script>
