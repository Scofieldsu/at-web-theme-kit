#!/usr/bin/env node
/**
 * 把 starter 里承载风格的文件复制到 assets/，相对路径保持不变（assets/src/... 对应 starter/src/...）。
 * starter 是唯一源头，改样式先改 starter，再跑本脚本。
 *
 *   node scripts/sync-assets.mjs           同步
 *   node scripts/sync-assets.mjs --check   只校验，不一致时退出码 1
 */
import { copyFileSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, statSync } from 'node:fs';
import { dirname, join, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const starter = join(root, 'starter');
const assets = join(root, 'assets');

// 分组与 docs/06-assets.md 一一对应
export const GROUPS = {
  theme: [
    'index.html',
    'types/vue-router.d.ts',
    'src/App.vue',
    'src/design/index.less',
    'src/design/themes/index.less',
    'src/design/themes/sky.less',
    'src/design/themes/obsidian.less',
    'src/design/themes/ink.less',
    'src/design/themes/crimson.less',
    'src/design/themes/aliases.less',
    'src/design/themes/chrome.less',
    'src/design/linear-components.css',
    'src/design/color.less',
    'src/design/page-vars.less',
    'src/design/menu-theme.less',
    'src/design/transition/fade.less',
    'src/enums/appEnum.ts',
    'src/enums/cacheEnum.ts',
    'src/settings/themeSetting.ts',
    'src/settings/projectSetting.ts',
    'src/logics/initAppConfig.ts',
    'src/logics/theme/appTheme.ts',
    'src/logics/theme/antdTheme.ts',
    'src/logics/theme/dark.ts',
    'src/logics/theme/updateBackground.ts',
    'src/hooks/setting/useRootSetting.ts',
    'src/store/modules/app.ts',
    'src/utils/themeColor.ts',
  ],
  shell: [
    'src/components/Application/index.ts',
    'src/components/Application/src/AppThemePicker.vue',
    'src/components/Application/src/AppLauncher.vue',
    'src/components/Application/src/search/AppSearch.vue',
    'src/components/Application/src/search/useMenuSearch.ts',
    'src/components/Menu/src/index.less',
    'src/components/Menu/src/components/BasicMenuItem.vue',
    'src/components/Menu/src/components/BasicSubMenuItem.vue',
    'src/components/Menu/src/components/MenuItemContent.vue',
    'src/layouts/default/index.vue',
    'src/layouts/default/header/index.vue',
    'src/layouts/default/header/index.less',
    'src/layouts/default/header/components/index.ts',
    'src/layouts/default/header/components/EnvBadge.vue',
    'src/layouts/default/setting/SettingDrawer.tsx',
    'src/layouts/default/setting/setting-drawer.less',
    'src/layouts/default/setting/components/TypePicker.vue',
    'src/layouts/default/setting/enum.ts',
    'src/layouts/default/setting/handler.ts',
    'src/layouts/default/sider/MixSider.vue',
    'src/layouts/page/index.vue',
    'src/layouts/page/transition.ts',
    'src/store/modules/env.ts',
    'src/store/modules/external.ts',
    'src/mock/index.ts',
    'src/utils/avatar.ts',
  ],
  patterns: [
    'src/components/FlowTabs/index.ts',
    'src/components/FlowTabs/FlowTabs.vue',
    'src/components/FlowTabs/moduleHue.ts',
    'src/components/FlowTabs/module-tabs.less',
    'src/components/Patterns/index.ts',
    'src/components/Patterns/SegTabs.vue',
    'src/components/Patterns/StickySaveBar.vue',
    'src/components/Patterns/HelpPopover.vue',
    'src/components/Patterns/ActionResult.vue',
    'src/components/Patterns/LogViewer.vue',
    'src/components/Patterns/ConfigDiffView.vue',
    'src/components/Patterns/lineDiff.ts',
    'src/hooks/web/useUnsavedGuard.ts',
    'src/design/patterns/settings-layout.less',
    'src/utils/jsonHighlight.ts',
  ],
  login: [
    'src/views/sys/login/Login.vue',
    'src/views/sys/login/LoginForm.vue',
    'src/utils/loginCredentials.ts',
  ],
};

const files = Object.values(GROUPS).flat();
const check = process.argv.includes('--check');
const problems = [];

function walk(dir) {
  if (!existsSync(dir)) return [];
  return readdirSync(dir).flatMap((name) => {
    const full = join(dir, name);
    return statSync(full).isDirectory() ? walk(full) : [full];
  });
}

for (const file of files) {
  const from = join(starter, file);
  const to = join(assets, file);
  if (!existsSync(from)) {
    problems.push(`starter 中不存在：${file}`);
    continue;
  }
  const same = existsSync(to) && readFileSync(from).equals(readFileSync(to));
  if (same) continue;
  if (check) {
    problems.push(`与 starter 不一致：${file}`);
  } else {
    mkdirSync(dirname(to), { recursive: true });
    copyFileSync(from, to);
    console.log(`更新 ${file}`);
  }
}

const listed = new Set(files);
for (const full of walk(assets)) {
  const rel = relative(assets, full).split(sep).join('/');
  if (listed.has(rel)) continue;
  if (check) problems.push(`清单外的文件：${rel}`);
  else {
    rmSync(full);
    console.log(`删除 ${rel}`);
  }
}

if (problems.length) {
  console.error(problems.join('\n'));
  process.exit(1);
}
console.log(check ? `assets 与 starter 一致（${files.length} 个文件）` : `同步完成（${files.length} 个文件）`);
