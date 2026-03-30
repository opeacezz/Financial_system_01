/**
 * 预加载所有页面数据 Hook
 *
 * 使用方式：
 *   import { usePreloadAllData } from "@/composables/usePreloadAllData";
 *   const { preloadAllData, refreshAllData } = usePreloadAllData();
 *
 * 在 app.jsx 的 onAppCreated 中调用 preloadAllData()，让登录后静默加载所有数据。
 */

import { useDataCacheStore } from "@/stores/dataCache";
import { computed } from "vue";

/**
 * 触发预加载所有数据
 * @param {Object} options
 * @param {boolean} options.silent - 是否静默模式（不显示 loading）
 * @param {number} options.refreshInterval - 自动刷新间隔（毫秒），默认 5 分钟
 */
export function usePreloadAllData(options = {}) {
  const { silent = true, refreshInterval = 5 * 60 * 1000 } = options;

  const dataCacheStore = useDataCacheStore();
  let refreshTimer = null;

  /**
   * 开始预加载所有数据
   * - 如果还没预加载过，立即加载
   * - 如果正在预加载中，等待完成
   * - 如果已经预加载完成，静默刷新
   */
  async function preloadAllData() {
    if (!dataCacheStore.preloadStarted) {
      await dataCacheStore.preloadAllData();
    } else if (dataCacheStore.preloadFinished) {
      // 已经预加载完成，静默后台刷新
      await dataCacheStore.refreshAllData();
    }
    // 如果正在加载中，什么都不做
  }

  /**
   * 手动刷新所有数据（用户主动刷新时调用）
   */
  async function refreshAllData() {
    await dataCacheStore.refreshAllData();
  }

  /**
   * 开始定时自动刷新
   * @param {number} interval - 刷新间隔（毫秒）
   */
  function startAutoRefresh(interval = refreshInterval) {
    stopAutoRefresh();
    refreshTimer = setInterval(() => {
      if (dataCacheStore.preloadFinished) {
        dataCacheStore.refreshAllData();
      }
    }, interval);
  }

  /**
   * 停止定时自动刷新
   */
  function stopAutoRefresh() {
    if (refreshTimer) {
      clearInterval(refreshTimer);
      refreshTimer = null;
    }
  }

  /**
   * 清除所有缓存（退出登录时调用）
   */
  function clearCache() {
    stopAutoRefresh();
    dataCacheStore.clearCache();
  }

  return {
    preloadAllData,
    refreshAllData,
    startAutoRefresh,
    stopAutoRefresh,
    clearCache,
    // 直接暴露 store 的状态供组件使用
    isPreloading: dataCacheStore.isPreloading,
    preloadFinished: dataCacheStore.preloadFinished,
  };
}

/**
 * 页面级别数据 Hook
 * 用于各个页面组件，从 Store 读取数据，同时支持手动刷新
 *
 * 使用方式：
 *   const { data, loading, refresh } = usePageData(() => store.fetchRfmOverview, store.rfmOverview);
 */
export function usePageData(fetchAction, storeData) {
  const dataCacheStore = useDataCacheStore();

  const data = computed(() => storeData);
  const loading = computed(() => dataCacheStore.isLoading);

  async function refresh(...args) {
    if (typeof fetchAction === "function") {
      await fetchAction(...args);
    }
  }

  return { data, loading, refresh };
}
