/**
 * 用户行为分析与商品推荐模块 hooks 层
 * 使用 vue-request 封装 API 调用
 *
 * 参考：KES Plus plugin-request 规范
 */

import { useGet } from "@kesplus/kesplus";

/** useGet 首参须为 URL 字符串，勿传入返回 Promise 的 API 函数 */
const root = "/userBehaviorRecommendation";

export function useBehaviorOverview(params = {}) {
  return useGet(`${root}/overview`, { appPrefix: true }, { defaultParams: [params] }, false);
}

export function useBehaviorTrend(params = {}) {
  return useGet(`${root}/trend`, { appPrefix: true }, { defaultParams: [params] }, false);
}

export function usePersonalRecommend(params = {}) {
  return useGet(`${root}/personal`, { appPrefix: true }, { defaultParams: [params] }, false);
}

export function useHotRecommend(params = {}) {
  return useGet(`${root}/hot`, { appPrefix: true }, { defaultParams: [params] }, false);
}

export function useSimilarItems(params = {}) {
  return useGet(`${root}/similar`, { appPrefix: true }, { defaultParams: [params] }, false);
}
