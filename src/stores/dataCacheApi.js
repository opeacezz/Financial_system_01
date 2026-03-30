/**
 * 全局数据缓存 Store 的 API 导入文件
 * 统一从各模块的 API 文件导入，方便 Store 引用
 */

import { request } from "@kesplus/kesplus";

const rootRfm = "/rfmAnalysis";
const rootSales = "/salesForecast";
const rootBehavior = "/userBehaviorRecommendation";

// ============= RFM Analysis APIs =============
export const rfmOverviewApi = (params = {}) =>
  request.get(`${rootRfm}/overview`, { params, appPrefix: true });

export const rfmSegmentsApi = (params = {}) =>
  request.get(`${rootRfm}/segments`, { params, appPrefix: true });

export const rfmRankingApi = (params = {}) =>
  request.get(`${rootRfm}/ranking`, { params, appPrefix: true });

export const rfmCustomerDetailApi = (customerId, params = {}) =>
  request.get(`${rootRfm}/customer`, { params: { ...params, customerId }, appPrefix: true });

// ============= Sales Forecast APIs =============
export const forecastOverviewApi = (params = {}) =>
  request.get(`${rootSales}/overview`, { params, appPrefix: true });

export const forecastDailyApi = (params = {}) =>
  request.get(`${rootSales}/daily`, { params, appPrefix: true });

export const forecastByProductApi = (params = {}) =>
  request.get(`${rootSales}/by-product`, { params, appPrefix: true });

export const forecastAccuracyApi = (params = {}) =>
  request.get(`${rootSales}/accuracy`, { params, appPrefix: true });

// ============= User Behavior Recommendation APIs =============
export const behaviorOverviewApi = (params = {}) =>
  request.get(`${rootBehavior}/overview`, { params, appPrefix: true });

export const behaviorTrendApi = (params = {}) =>
  request.get(`${rootBehavior}/trend`, { params, appPrefix: true });

export const personalRecommendApi = (params = {}) =>
  request.get(`${rootBehavior}/personal`, { params, appPrefix: true });

export const hotRecommendApi = (params = {}) =>
  request.get(`${rootBehavior}/hot`, { params, appPrefix: true });

export const similarItemsApi = (params = {}) =>
  request.get(`${rootBehavior}/similar`, { params, appPrefix: true });

// ============= Dashboard APIs =============
export const overviewApi = (params = {}) =>
  request.get("/dashboard/overview", { params, appPrefix: true });

export const productInsightApi = (params = {}) =>
  request.get("/dashboard/product-insight", { params, appPrefix: true });

export const reviewInsightApi = (params = {}) =>
  request.get("/dashboard/review-insight", { params, appPrefix: true });

export const behaviorInsightApi = (params = {}) =>
  request.get("/dashboard/behavior-insight", { params, appPrefix: true });

export const modelInsightApi = (params = {}) =>
  request.get("/dashboard/model-insight", { params, appPrefix: true });

export const systemStatusApi = (params = {}) =>
  request.get("/dashboard/system-status", { params, appPrefix: true });
