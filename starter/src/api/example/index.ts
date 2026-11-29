/**
 * 示例页的数据接口：当前由 src/mock 本地返回。
 * 换成真实后端时保持函数签名不变，把函数体改成 defHttp.get / post 即可。
 */
import { loadStored, mockResolve, saveStored } from '@/mock';
import { NODES, TASKS, TREND, defaultFlowSettings, makeLogs } from '@/mock/data';
import type { DemoTask, FlowSettings, TaskStatus } from '@/mock/data';

export type { DemoLogLine, DemoNode, DemoTask, FlowChannel, FlowSettings, TaskStatus } from '@/mock/data';

export function getDashboard() {
  return mockResolve(() => {
    const startOfToday = new Date().setHours(0, 0, 0, 0);
    const finished = TASKS.filter((t) => t.status === 'success' || t.status === 'failed');
    const recent = finished.slice(0, 20);
    return {
      nodes: NODES,
      running: TASKS.filter((t) => t.status === 'running').length,
      pending: TASKS.filter((t) => t.status === 'pending').length,
      doneToday: finished.filter((t) => t.createdAt >= startOfToday).length,
      passRate: recent.length
        ? Math.round((recent.filter((t) => t.status === 'success').length / recent.length) * 100)
        : null,
      passedCount: recent.filter((t) => t.status === 'success').length,
      recentCount: recent.length,
      failures: TASKS.filter((t) => t.status === 'failed').slice(0, 5),
      recentTasks: TASKS.slice(0, 8),
      trend: TREND,
    };
  });
}

export interface TaskQuery {
  keyword?: string;
  status?: TaskStatus | '';
  type?: DemoTask['type'] | '';
  page?: number;
  pageSize?: number;
}

export function getTasks(query: TaskQuery = {}) {
  return mockResolve(() => {
    const { keyword = '', status = '', type = '', page = 1, pageSize = 10 } = query;
    const kw = keyword.trim().toLowerCase();
    const items = TASKS.filter(
      (t) =>
        (!kw || t.name.toLowerCase().includes(kw) || t.id.toLowerCase().includes(kw)) &&
        (!status || t.status === status) &&
        (!type || t.type === type),
    );
    return { total: items.length, items: items.slice((page - 1) * pageSize, page * pageSize) };
  });
}

export function getActiveTasks() {
  return mockResolve(() => TASKS.filter((t) => t.status === 'running' || t.status === 'pending'));
}

export function getNodes() {
  return mockResolve(NODES);
}

export function getTaskLogs() {
  return mockResolve(makeLogs, 160);
}

const FLOW_KEY = 'starter_flow_settings';

export function getFlowSettings() {
  return mockResolve(() => loadStored<FlowSettings>(FLOW_KEY, defaultFlowSettings));
}

export function saveFlowSettings<K extends keyof FlowSettings>(section: K, value: FlowSettings[K]) {
  return mockResolve(() => {
    const all = loadStored<FlowSettings>(FLOW_KEY, defaultFlowSettings);
    all[section] = value;
    saveStored(FLOW_KEY, all);
    return true;
  }, 400);
}
