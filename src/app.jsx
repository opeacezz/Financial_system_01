import { defineRuntimeConfig } from "@kesplus/kesplus";
import { useLocalStorage } from "@vueuse/core";
import { usePreloadAllData } from "@/composables/usePreloadAllData";

// 定义需要登录，但是不需要权限点的路由（与 .kesplus.js router.routes 中自定义页面一致）
export function defineAccessConfig(memo) {
  memo.ignoreAccess ??= [];
  // 与脚手架生成路由一致：@kesplus/preset-built-in 会将 path 转为小写
  const extra = [
    "/home",
    "/salesforecast/overview",
    "/salesforecast/daily",
    "/salesforecast/by-product",
    "/salesforecast/accuracy",
    "/rfmanalysis/overview",
    "/rfmanalysis/segments",
    "/rfmanalysis/ranking",
    "/rfmanalysis/customer",
    "/userbehaviorrecommendation/overview",
    "/userbehaviorrecommendation/trend",
    "/userbehaviorrecommendation/personal",
    "/userbehaviorrecommendation/hot",
    "/userbehaviorrecommendation/similar",
  ];
  extra.forEach((p) => {
    if (!memo.ignoreAccess.includes(p)) memo.ignoreAccess.push(p);
  });
  return memo;
}

export default defineRuntimeConfig({});

/**
 * 应用创建完成后触发全局数据预加载
 * 时机：登录成功 + 用户信息已获取
 * 效果：后台静默加载所有页面数据，切换页面时无需重新加载
 */
export function onAppCreated() {
  // 检查用户是否已登录（通过 localStorage 中的 token）
  const userInfo = useLocalStorage("userInfo", null);

  // 只有已登录（userInfo 有值）时才预加载
  if (userInfo.value && userInfo.value.token) {
    const { preloadAllData, startAutoRefresh, clearCache } = usePreloadAllData({
      refreshInterval: 5 * 60 * 1000, // 每 5 分钟静默刷新一次
    });

    // 等一个小延迟，确保所有插件 onAppCreated 执行完毕
    Promise.resolve().then(() => {
      preloadAllData();
      startAutoRefresh();
    });
  }
}
