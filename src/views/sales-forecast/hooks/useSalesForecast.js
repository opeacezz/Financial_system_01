/**
 * 销售预测模块 hooks 层
 * 使用 vue-request 封装 API 调用
 *
 * 参考：KES Plus plugin-request 规范
 * - useGet: GET 请求，SWR 自动缓存
 * - usePost: POST 请求，手动触发
 */

import { useGet } from "@kesplus/kesplus";

/** useGet 首参须为 URL 字符串；勿传入 request.get 封装函数（否则 url() 会得到 Promise → [object Promise]） */
const root = "/salesForecast";

export function useForecastOverview(params = {}) {
  return useGet(`${root}/overview`, { appPrefix: true }, { defaultParams: [params] }, false);
}

export function useForecastDaily(params = {}) {
  return useGet(`${root}/daily`, { appPrefix: true }, { defaultParams: [params] }, false);
}

export function useForecastByProduct(params = {}) {
  return useGet(`${root}/by-product`, { appPrefix: true }, { defaultParams: [params] }, false);
}

export function useForecastAccuracy(params = {}) {
  return useGet(`${root}/accuracy`, { appPrefix: true }, { defaultParams: [params] }, false);
}
