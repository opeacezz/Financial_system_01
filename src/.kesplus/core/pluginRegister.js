import { plugin } from './plugin';
import * as Plugin_0 from 'C:/Users/maoxi/Desktop/新建文件夹 (2)/Financial_system_01/src/app.jsx';
import * as Plugin_1 from '@@/core/routes/runtime.js';
import * as Plugin_2 from '@@/plugin-access/runtime.js';
import * as Plugin_3 from '@@/plugin-layout/runtime.js';
import * as Plugin_4 from '@@/plugin-locale/runtime.js';
import * as Plugin_5 from '@@/plugin-login/runtime.js';
import * as Plugin_6 from '@@/plugin-pinia/runtime.js';
import * as Plugin_7 from '@@/plugin-platform/runtime.js';
import * as Plugin_8 from '@@/plugin-workflow/runtime.js';
import * as Plugin_9 from '@@/plugin-theme-brand/runtime.js';
import * as Plugin_10 from '@@/plugin-theme-harmony/runtime.js';

function handleDefaultExport(pluginExports) {
  // 避免编译警告
  const defaultKey = 'default';
  if (pluginExports[defaultKey]) {
    const {default: defaultExport, ...otherExports} = pluginExports;
    return {
      ...defaultExport,
      ...otherExports
    }
  }
  return pluginExports;
}

plugin.register({
  apply: handleDefaultExport(Plugin_0),
  path: 'C:/Users/maoxi/Desktop/新建文件夹 (2)/Financial_system_01/src/app.jsx',
});
plugin.register({
  apply: handleDefaultExport(Plugin_1),
  path: '@@/core/routes/runtime.js',
});
plugin.register({
  apply: handleDefaultExport(Plugin_2),
  path: '@@/plugin-access/runtime.js',
});
plugin.register({
  apply: handleDefaultExport(Plugin_3),
  path: '@@/plugin-layout/runtime.js',
});
plugin.register({
  apply: handleDefaultExport(Plugin_4),
  path: '@@/plugin-locale/runtime.js',
});
plugin.register({
  apply: handleDefaultExport(Plugin_5),
  path: '@@/plugin-login/runtime.js',
});
plugin.register({
  apply: handleDefaultExport(Plugin_6),
  path: '@@/plugin-pinia/runtime.js',
});
plugin.register({
  apply: handleDefaultExport(Plugin_7),
  path: '@@/plugin-platform/runtime.js',
});
plugin.register({
  apply: handleDefaultExport(Plugin_8),
  path: '@@/plugin-workflow/runtime.js',
});
plugin.register({
  apply: handleDefaultExport(Plugin_9),
  path: '@@/plugin-theme-brand/runtime.js',
});
plugin.register({
  apply: handleDefaultExport(Plugin_10),
  path: '@@/plugin-theme-harmony/runtime.js',
});
