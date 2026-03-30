/**
 * 决策看板 API 层
 * 对接 KES Plus RESTful 真实后端接口
 *
 * RESTful 路径规范（KES Plus）：
 * 完整 URL = appPrefix(自动) + /{模块小写}/{RESTful路径}
 * 例如: GET /userBehaviorRecommendation/overview
 *
 * 参考：KESPlus策划书模块落地方案.md §6.0
 */

import { request } from "@kesplus/kesplus";

// ─── userBehaviorRecommendation 模块 (5个接口) ────────────────────────────────

export const behaviorOverviewApi = (params = {}) =>
  request.get("/userBehaviorRecommendation/overview", { params, appPrefix: true });

export const behaviorTrendApi = (params = {}) =>
  request.get("/userBehaviorRecommendation/trend", { params, appPrefix: true });

export const personalRecommendApi = (params = {}) =>
  request.get("/userBehaviorRecommendation/personal", { params, appPrefix: true });

export const hotRecommendApi = (params = {}) =>
  request.get("/userBehaviorRecommendation/hot", { params, appPrefix: true });

export const similarItemsApi = (params = {}) =>
  request.get("/userBehaviorRecommendation/similar", { params, appPrefix: true });

// ─── salesForecast 模块 (4个接口) ─────────────────────────────────────────────

export const forecastOverviewApi = (params = {}) =>
  request.get("/salesForecast/overview", { params, appPrefix: true });

export const forecastDailyApi = (params = {}) =>
  request.get("/salesForecast/daily", { params, appPrefix: true });

export const forecastByProductApi = (params = {}) =>
  request.get("/salesForecast/by-product", { params, appPrefix: true });

export const forecastAccuracyApi = (params = {}) =>
  request.get("/salesForecast/accuracy", { params, appPrefix: true });

// ─── rfmAnalysis 模块 (4个接口) ──────────────────────────────────────────────

export const rfmOverviewApi = (params = {}) =>
  request.get("/rfmAnalysis/overview", { params, appPrefix: true });

export const rfmSegmentsApi = (params = {}) =>
  request.get("/rfmAnalysis/segments", { params, appPrefix: true });

export const rfmRankingApi = (params = {}) =>
  request.get("/rfmAnalysis/ranking", { params, appPrefix: true });

export const rfmCustomerDetailApi = (params = {}) =>
  request.get("/rfmAnalysis/customer", { params, appPrefix: true });

// ─── 兼容旧名称（决策看板各 Section 使用） ────────────────────────────────────

// 首页总览 → 行为概览（综合所有分析数据的最高层聚合）
export const overviewApi = (params = {}) =>
  request.get("/userBehaviorRecommendation/overview", { params, appPrefix: true });

// 商品洞察 → 销售预测商品维 + RFM 客户分析（融合展示）
export const productInsightApi = (params = {}) =>
  request.get("/salesForecast/by-product", { params, appPrefix: true });

// 评论洞察 → 行为趋势 + 评论情绪分析
export const reviewInsightApi = (params = {}) =>
  request.get("/userBehaviorRecommendation/trend", { params, appPrefix: true });

// 行为分析 → 行为概览
export const behaviorInsightApi = (params = {}) =>
  request.get("/userBehaviorRecommendation/overview", { params, appPrefix: true });

// 模型接口 → 预测准确率（作为模型状态入口）
export const modelInsightApi = (params = {}) =>
  request.get("/salesForecast/accuracy", { params, appPrefix: true });

// 系统管理 → RFM 概览（作为系统健康状态参考）
export const systemStatusApi = (params = {}) =>
  request.get("/rfmAnalysis/overview", { params, appPrefix: true });
