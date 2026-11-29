import { defineStore } from 'pinia';
import { store } from '@/store';
import { mockResolve } from '@/mock';
import { usePermissionStore } from './permission';

// 演示版环境存在本浏览器；接后端时 loadEnv / switchEnv 改成请求即可
const ENV_STORAGE_KEY = 'starter_current_env';

interface EnvState {
  env: string;
  envs: string[];
  loaded: boolean;
}

export const useEnvStore = defineStore({
  id: 'app-env',
  state: (): EnvState => ({
    env: '',
    envs: ['dev', 'prod'],
    loaded: false,
  }),
  getters: {
    getEnv(state): string {
      return state.env;
    },
    getEnvs(state): string[] {
      return state.envs;
    },
    getEnvLabel(state): string {
      return state.env === 'dev' ? '开发环境 dev' : '生产环境 prod';
    },
    getEnvTagType(state): 'primary' | 'warn' {
      return state.env === 'dev' ? 'primary' : 'warn';
    },
  },
  actions: {
    setEnv(env: string) {
      this.env = env;
      this.loaded = true;
      this.updateDashboardMenuTag();
    },
    async loadEnv() {
      if (this.loaded) return;
      const env = await mockResolve(() => localStorage.getItem(ENV_STORAGE_KEY) || 'dev', 0);
      this.setEnv(this.envs.includes(env) ? env : 'dev');
    },
    /** 切换当前环境，成功后立即更新环境标签，无需刷新 */
    async switchEnv(env: string) {
      localStorage.setItem(ENV_STORAGE_KEY, env);
      this.setEnv(env);
      return env;
    },
    /** 动态更新总览菜单的 tag（环境标签）。
     *
     * 权限模式为 ROLE 时菜单取自 staticMenuList，ROUTE_MAPPING 时取自 frontMenuList，
     * 两个列表都尝试写入，避免因模式切换漏掉。
     */
    updateDashboardMenuTag() {
      const permissionStore = usePermissionStore();
      const tag = {
        type: this.getEnvTagType,
        content: this.getEnvLabel,
        // env 修饰符触发浅底深字样式（SimpleMenu/index.less）
        dot: false,
        class: 'env',
      };
      for (const menus of [permissionStore.staticMenuList, permissionStore.frontMenuList]) {
        const dashboard = menus?.find((m) => m.path === '/dashboard');
        if (dashboard) dashboard.tag = tag;
      }
      // 触发菜单重新渲染
      permissionStore.setLastBuildMenuTime();
    },
  },
});

// Need to be used outside the setup
export function useEnvStoreWithOut() {
  return useEnvStore(store);
}
