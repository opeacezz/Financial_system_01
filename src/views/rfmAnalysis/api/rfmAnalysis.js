/**
 * RFM 客户分析模块 API 层
 * 对接 KES Plus RESTful 接口
 *
 * RESTful 路径（完整 URL = appPrefix + /rfmAnalysis/{path}）：
 * GET /rfmAnalysis/overview          → fn_rfm_overview（包内再 HTTP POST 调 FastAPI /api/rfm_analysis/overview）
 * GET /rfmAnalysis/segments          → fn_rfm_segments
 * GET /rfmAnalysis/ranking           → fn_rfm_ranking
 * GET /rfmAnalysis/customer/{id}    → fn_rfm_customer_detail
 *
 * 说明：前端只访问 KESPlus 网关，不直连 FastAPI；RFM 是否用真实行为日志取决于库表
 * dataStore.t_behavior_log 是否有数据（近 90 天）。无数据时 FastAPI 会用内置示例客户，包体若解析失败会带 warning。
 *
 * 参考：KESPlus策划书模块落地方案.md §6.0 接口10-13
 */

import { request } from "@kesplus/kesplus";

const root = "/rfmAnalysis";

/**
 * RFM 概览：返回客户分群总览数据
 * @param {Object} params - { referenceDate?: string, segmentCount?: number }
 */
export const rfmOverviewApi = (params = {}) =>
  request.get(`${root}/overview`, { params, appPrefix: true });

/**
 * RFM 分群列表：返回各分群的详细统计
 * @param {Object} params - { referenceDate?: string }
 */
export const rfmSegmentsApi = (params = {}) =>
  request.get(`${root}/segments`, { params, appPrefix: true });

/**
 * RFM 客户排名：返回 Top-N 客户价值排名
 * @param {Object} params - { topN?: number, segmentFilter?: string }
 */
export const rfmRankingApi = (params = {}) =>
  request.get(`${root}/ranking`, { params, appPrefix: true });

/**
 * RFM 客户详情：返回指定客户的 RFM 得分与分群
 * @param {string} customerId - 客户ID
 * @param {Object} params - { referenceDate?: string }
 */
export const rfmCustomerDetailApi = (customerId, params = {}) =>
  request.get(`${root}/customer`, { params: { ...params, customerId }, appPrefix: true });
