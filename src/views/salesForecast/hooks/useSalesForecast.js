/**
 * 销售预测模块 hooks 层
 * 使用 vue-request 封装 API 调用
 *
 * 参考：KES Plus plugin-request 规范
 * - useGet: GET 请求，SWR 自动缓存
 * - usePost: POST 请求，手动触发
 */

import { useKesGet } from "@/utils/useKesGet";

const root = "/salesForecast";

export function useForecastOverview(params = {}) {
  return useKesGet(`${root}/overview`, { appPrefix: true }, { defaultParams: [params] });
}

export function useForecastDaily(params = {}) {
  return useKesGet(`${root}/daily`, { appPrefix: true }, { defaultParams: [params] });
}

export function useForecastByProduct(params = {}) {
  return useKesGet(`${root}/by-product`, { appPrefix: true }, { defaultParams: [params] });
}

export function useForecastAccuracy(params = {}) {
  return useKesGet(`${root}/accuracy`, { appPrefix: true }, { defaultParams: [params] });
}
