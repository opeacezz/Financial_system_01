import { createApp } from 'vue';
import { createRouter as createVueRouter, createWebHashHistory, ApplyPluginsType } from 'C:/Users/maoxi/Desktop/新建文件夹 (2)/Financial_system_01/node_modules/.pnpm/@kesplus+runtime@3.2.0_vue@3.5.31_typescript@5.9.3_/node_modules/@kesplus/runtime';
import { plugin } from '../plugin';
import { initialState} from '../../initialState';

const ROUTER_BASE = '/';
const routerObj ={}
let router = null;
let history = null;

export function createRouter(routes) {
  const createHistory = plugin.applyPlugins({
    key: 'modifyCreateHistory',
    type: ApplyPluginsType.modify,
    args: {
      base: ROUTER_BASE
    },
    initialValue: createWebHashHistory,
  });
  // 修改routes
  plugin.applyPlugins({
    key: 'patchRoutes',
    type: ApplyPluginsType.event,
    args: { routes },
  });
  const route = plugin.applyPlugins({
    key: 'modifyRoute',
    type: ApplyPluginsType.modify,
    initialValue: {
      base: ROUTER_BASE,
      routes: routes,
      createHistory: createHistory
    },
  });

  history = route['createHistory']?.(route.base);
  router = createVueRouter({
    history,
    routes: route.routes
  });
  routerObj.router = router
  let isInit = false;
  router.beforeEach(async (to, from, next) => {
      if (isInit) {
          return next();
      }
      isInit = true;
      const beforeRenderConfig = plugin.applyPlugins({
          key: "beforeRender",
          type: ApplyPluginsType.modify,
          initialValue: {
              loading: null,
              action: null,
          },
      });
      if (typeof beforeRenderConfig.action !== "function") {
          return next();
      }
      try {
          const _initialState = await beforeRenderConfig.action({
              router,
              history,
          });
          Object.assign(initialState, _initialState);
          next();
      } catch (e) {
          next({ path: "/500" });
          console.error(`[kesplus] beforeRender执行出现异常：`);
          console.error(e);
      }
  });

  plugin.applyPlugins({
    key: 'onRouterCreated',
    type: ApplyPluginsType.event,
    args: { router, history },
  });

  return router;
}

export function getRouter() {
  if (!router) {
    console.warn(`[preset-build-in] router is null`);
  }
  return router;
}

export function getHistory() {
  if (!history) {
    console.warn(`[preset-build-in] history is null`);
  }
  return history;
}

export function destroyRouter() {
  router = null;
  history = null;
}

export function defineRouteMeta(param) {
  return param;
}