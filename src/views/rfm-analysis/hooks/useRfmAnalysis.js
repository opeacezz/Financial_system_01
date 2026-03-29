/**
 * RFM 客户分析模块 hooks 层
 * 使用 vue-request 封装 API 调用
 *
 * 参考：KES Plus plugin-request 规范
 */

import { useGet, useRequest } from "@kesplus/kesplus";
import { rfmCustomerDetailApi } from "../api/rfm-analysis-api";

/** useGet 首参须为 URL 字符串，勿传入返回 Promise 的 API 函数 */
const root = "/rfmAnalysis";

export function useRfmOverview(params = {}) {
  return useGet(`${root}/overview`, { appPrefix: true }, { defaultParams: [params] }, false);
}

export function useRfmSegments(params = {}) {
  return useGet(`${root}/segments`, { appPrefix: true }, { defaultParams: [params] }, false);
}

export function useRfmRanking(params = {}) {
  return useGet(`${root}/ranking`, { appPrefix: true }, { defaultParams: [params] }, false);
}

/**
 * RFM 客户详情
 * 传入 customerId ref，搜索时自动重新请求
 */
export function useRfmCustomerDetail(customerIdRef) {
  return useRequest(
    () => {
      if (!customerIdRef.value) return Promise.resolve(null);
      return rfmCustomerDetailApi(customerIdRef.value);
    },
    { manual: true }
  );
}
