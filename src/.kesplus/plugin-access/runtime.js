import { ApplyPluginsType, plugin } from "@@/core/coreExports";
import { clearSortMap } from "@@/plugin-platform/utils/tools";

import { hasAccess, access, install, setRole, setAccess } from "./core";

const DEFAULT_IGNORE_ACCESS = ["/429", "/404", "/403", "/home"];

export function defineLoginConfig(memo) {
  return Object.assign(memo, {
    setRole,
    setAccess,
  });
}

/**
 *
 * @param {Object} param0
 * @param {import('vue-router').Router} param0.router
 */
export function onRouterCreated({ router }) {
  // 第一次如果在403就去 home
  const firstTime = true;
  const dispose = router.beforeEach((to, from, next) => {
    if (!firstTime) return;
    dispose();
    if (DEFAULT_IGNORE_ACCESS.includes(to.path)) {
      next("/home");
      return;
    }
    next();
  });
  // 鉴权逻辑
  router.beforeEach(async (to, from, next) => {
    clearSortMap()
    // 执行所有鉴权钩子
    const runtimeConfig = plugin.applyPlugins({
      key: "defineAccessConfig",
      type: ApplyPluginsType.modify,
      initialValue: {},
    });
    // 如果没有匹配到的
    if (to.matched.length === 0) {
      if (typeof runtimeConfig.noFoundHandler === "function") {
        return runtimeConfig.noFoundHandler({
          router,
          to,
          from,
          next,
        });
      }
      return next(false);
    }
    // #region 不需要鉴权的路由
    const ignoreAccess = Array.prototype.concat(
      runtimeConfig.ignoreAccess ?? [],
      [...DEFAULT_IGNORE_ACCESS]
    );
    const isIgnored = await access.match(
      to.matched[to.matched.length - 1].path,
      ignoreAccess
    );
    // const isDesigner =
    if (isIgnored) {
      return next();
    }
    /**
     * 开发环境，并且启用设计模式的情况下跳过权限验证
     */
    if (import.meta.env.DEV && import.meta.env.__KES_PLUS_DESIGN__) {
      return next();
    }
    // #endregion
    // path是匹配路由的path，不是页面hash
    const canRoute = await hasAccess(to.matched[to.matched.length - 1].path);
    if (canRoute) {
      return next();
    }

    if (typeof runtimeConfig.unAccessHandler === "function") {
      return runtimeConfig.unAccessHandler({
        router,
        to,
        from,
        next,
      });
    }
    next(false);
  });
}

export function onAppCreated({ app }) {
  install(app);
}
