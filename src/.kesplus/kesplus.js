import 'virtual:uno.css';
import {
    createApp,
} from 'vue';
import { plugin } from './core/plugin';
import './core/pluginRegister';
import { ApplyPluginsType } from 'C:/Users/maoxi/Desktop/新建文件夹 (2)/Financial_system_01/node_modules/.pnpm/@kesplus+runtime@3.2.0_vue@3.5.31_typescript@5.9.3_/node_modules/@kesplus/runtime';
import { init } from "@@/initialState";
import { getRoutes } from './core/routes/routes';
import DefaultContainer from './defaultContainer.jsx';
import ElementPlus from 'element-plus'
import zhCn from 'element-plus/dist/locale/zh-cn.mjs'



import '../global.scss';

const renderClient =async (opts = {}) => {
    const { plugin, routes, rootElement } = opts;
    const rootContainer = plugin.applyPlugins({
        type: ApplyPluginsType.modify,
        key: 'rootContainer',
        initialValue: DefaultContainer,
        args: {
            routes: routes,
            plugin: plugin
        }
    });
    await init()
    const app = createApp(rootContainer);

    plugin.applyPlugins({
        key: 'onAppCreated',
        type: ApplyPluginsType.event,
        args: { app, routes },
    });

    if (rootElement) {
        app.use(ElementPlus,{
            locale: zhCn,
        })
        app.mount(rootElement);
    }
    return app;
}

const getClientRender = (args = {}) => plugin.applyPlugins({
  key: 'render',
  type: ApplyPluginsType.compose,
  initialValue: () => {
    const opts = plugin.applyPlugins({
      key: 'modifyClientRenderOpts',
      type: ApplyPluginsType.modify,
      initialValue: {
        routes: args.routes || getRoutes(),
        plugin,
        rootElement: '#app',
        defaultTitle: `kesplus.js`,
      },
    });
    return renderClient(opts);
  },
  args,
});

const clientRender = getClientRender();

const app = clientRender();



