import type { AppRouteModule } from '@/router/types';
import { LAYOUT } from '@/router/constant';

// 示例路由。顶栏：总览 · 任务中心▾ · 流程设置 · 系统配置▾
// 配色约定：一级菜单 meta.color 填主题色相名（对应 design/themes 的 --hue-*），
//   下拉菜单图标、中心页标签都跟随这个颜色。红色不进菜单，只留给错误/失败状态。
// 中心页的每个标签都是一条真实路由，共用同一个页面组件：
//   meta.hub    同一中心页的路由共用一个组件实例，切换标签不重建页面（见 layouts/page）
//   meta.tab    该路由对应的标签 key（见 components/FlowTabs）
//   meta.group  下拉菜单里的分组标题（见 components/Menu）
// 外链收在顶栏右侧九宫格（AppLauncher），不占菜单位。

const TaskHub = () => import('@/views/example/task/TaskHub.vue');

// ==================== 总览（一级直达） ====================
const dashboard: AppRouteModule = {
  path: '/dashboard',
  name: 'DashboardRoot',
  component: LAYOUT,
  redirect: '/dashboard/index',
  meta: {
    orderNo: 10,
    icon: 'ant-design:fund-outlined',
    title: '总览',
    color: 'indigo',
    hideChildrenInMenu: true,
  },
  children: [
    {
      path: 'index',
      name: 'Dashboard',
      component: () => import('@/views/example/dashboard/index.vue'),
      meta: { title: '总览', icon: 'ant-design:fund-outlined' },
    },
  ],
};

// ==================== 任务中心（分组下拉 + 中心页） ====================
const task: AppRouteModule = {
  path: '/task',
  name: 'Task',
  component: LAYOUT,
  redirect: '/task/monitor',
  meta: {
    orderNo: 20,
    icon: 'ant-design:experiment-outlined',
    title: '任务中心',
    color: 'orange',
  },
  children: [
    {
      path: 'monitor',
      name: 'TaskMonitor',
      component: TaskHub,
      meta: {
        title: '运行监控',
        icon: 'ant-design:line-chart-outlined',
        hub: 'task',
        tab: 'monitor',
        group: '日常',
      },
    },
    {
      path: 'queue',
      name: 'TaskQueue',
      component: TaskHub,
      meta: {
        title: '执行队列',
        icon: 'ant-design:ordered-list-outlined',
        hub: 'task',
        tab: 'queue',
        group: '日常',
      },
    },
    {
      path: 'logs',
      name: 'TaskLogs',
      component: TaskHub,
      meta: {
        title: '运行日志',
        icon: 'ant-design:code-outlined',
        hub: 'task',
        tab: 'logs',
        group: '日常',
      },
    },
    {
      path: 'list',
      name: 'TaskList',
      component: () => import('@/views/example/task/TaskList.vue'),
      meta: { title: '任务列表', icon: 'ant-design:unordered-list-outlined', group: '记录' },
    },
  ],
};

// ==================== 流程设置（一级直达，步骤标签） ====================
const flow: AppRouteModule = {
  path: '/flow',
  name: 'Flow',
  component: LAYOUT,
  redirect: '/flow/index',
  meta: {
    orderNo: 30,
    icon: 'ant-design:thunderbolt-outlined',
    title: '流程设置',
    color: 'violet',
    hideChildrenInMenu: true,
  },
  children: [
    {
      path: 'index',
      name: 'FlowSettings',
      component: () => import('@/views/example/flow/FlowSettings.vue'),
      meta: { title: '流程设置', icon: 'ant-design:thunderbolt-outlined', hub: 'flow' },
    },
  ],
};

// ==================== 系统配置 ====================
const system: AppRouteModule = {
  path: '/system',
  name: 'System',
  component: LAYOUT,
  redirect: '/system/links',
  meta: { orderNo: 50, icon: 'ant-design:setting-outlined', title: '系统配置', color: 'slate' },
  children: [
    {
      path: 'links',
      name: 'ExternalLinks',
      component: () => import('@/views/example/system/ExternalLinks.vue'),
      meta: { title: '外链管理', icon: 'ant-design:link-outlined', group: '配置' },
    },
    {
      path: 'tokens',
      name: 'DesignTokens',
      component: () => import('@/views/example/system/DesignTokens.vue'),
      meta: { title: '样式参考', icon: 'ant-design:bg-colors-outlined', group: '设计' },
    },
  ],
};

export default [dashboard, task, flow, system];
