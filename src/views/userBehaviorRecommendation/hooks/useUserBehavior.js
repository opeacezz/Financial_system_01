/**
 * 用户行为分析与商品推荐模块 hooks 层
 * 使用 vue-request 封装 API 调用
 *
 * GET 使用 src/utils/useKesGet（标准 params），避免 .kesplus 生成 useGet 的 _params 问题。
 */

import { useKesGet } from "@/utils/useKesGet";

const root = "/userBehaviorRecommendation";

export function useBehaviorOverview(params = {}) {
  return useKesGet(`${root}/overview`, { appPrefix: true }, { defaultParams: [params] });
}

export function useBehaviorTrend(params = {}) {
  return useKesGet(`${root}/trend`, { appPrefix: true }, { defaultParams: [params] });
}

export function usePersonalRecommend(params = {}) {
  return useKesGet(`${root}/personal`, { appPrefix: true }, { defaultParams: [params] });
}

export function useHotRecommend(params = {}) {
  return useKesGet(`${root}/hot`, { appPrefix: true }, { defaultParams: [params] });
}

export function useSimilarItems(params = {}) {
  return useKesGet(`${root}/similar`, { appPrefix: true }, { defaultParams: [params] });
}
