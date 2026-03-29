import { hasLogin, asyncUserInfo } from "./core.js";
import { getLoginConfig, logout } from "@@/plugin-login/core";
import { until } from "@vueuse/core";
import { ref } from "vue";

const isReady = ref(false);

// 注册 access 钩子
export function defineAccessConfig(memo) {
  const { loginPath } = getLoginConfig();
  memo.ignoreAccess = (memo.ignoreAccess || []).concat(loginPath);
  return memo;
}

export function onRouterCreated({ router }) {
  const { loginPath } = getLoginConfig();
  router.beforeEach(async (to, from, next) => {
    // 等待获取用户信息，如果异常了直接倒登录界面
    await until(isReady).toBe(true);
    // 这个依据鼠标活动时间+token进行判断的, 在加载完界面第一次使用时不生效
    const isAuthenticated = await hasLogin();
    // 去登录页的时候自动添加  return_url
    if (isAuthenticated && to.path === loginPath) {
      const returnUrl = to.query?.return_url;
      if (returnUrl) {
        return next({ path: decodeURIComponent(returnUrl) });
      }
      return next({ path: "/" });
    }
    // 匿名的不鉴权
    if (to.meta?.anonymous) {
      next();
      return;
    }
    // 如果开发环境且是设计器的可以直接去
    if (
      import.meta.env.DEV &&
      import.meta.env.__KES_PLUS_DESIGN__ &&
      to.path.startsWith("/keditor")
    ) {
      return next();
    }
    // 未登录去登录界面
    if (!isAuthenticated && to.path !== loginPath) {
      console.warn("检测到失效，退回登录");
      logout();
      return next({ path: loginPath });
    }
    next();
  });
}
export async function onAppCreated() {
  try {
    await asyncUserInfo();
  } finally {
    isReady.value = true;
  }
}
