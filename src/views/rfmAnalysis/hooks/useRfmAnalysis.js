/**
 * RFM 客户分析模块 hooks 层
 * 使用 vue-request 封装 API 调用
 *
 * 参考：KES Plus plugin-request 规范
 */

import { useRequest } from "@kesplus/kesplus";
import { useKesGet } from "@/utils/useKesGet";
import { rfmCustomerDetailApi } from "../api/rfmAnalysis";

const root = "/rfmAnalysis";

export function useRfmOverview(params = {}) {
  return useKesGet(`${root}/overview`, { appPrefix: true }, { defaultParams: [params] });
}

export function useRfmSegments(params = {}) {
  return useKesGet(`${root}/segments`, { appPrefix: true }, { defaultParams: [params] });
}

export function useRfmRanking(params = {}) {
  return useKesGet(`${root}/ranking`, { appPrefix: true }, { defaultParams: [params] });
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
