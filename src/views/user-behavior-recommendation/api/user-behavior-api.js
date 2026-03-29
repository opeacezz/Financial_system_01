/**
 * 用户行为分析与商品推荐模块 API 层
 * 对接 KES Plus RESTful 接口
 *
 * RESTful 路径（完整 URL = appPrefix + /userBehaviorRecommendation/{path}）：
 * GET /userBehaviorRecommendation/overview   → fn_behavior_overview
 * GET /userBehaviorRecommendation/trend      → fn_behavior_trend
 * GET /userBehaviorRecommendation/personal   → fn_personal_recommend
 * GET /userBehaviorRecommendation/hot        → fn_hot_recommend
 * GET /userBehaviorRecommendation/similar    → fn_similar_items
 *
 * 参考：KESPlus策划书模块落地方案.md §6.0 接口1-5
 */

import { request } from "@kesplus/kesplus";

const root = "/userBehaviorRecommendation";

/**
 * 行为概览：返回 UV/PV/转化率/热销商品等综合指标
 * @param {Object} params - { startDate?: string, endDate?: string }
 */
export const behaviorOverviewApi = (params = {}) =>
  request.get(`${root}/overview`, { params, appPrefix: true });

/**
 * 行为趋势：返回按时间聚合的行为数据（折线图）
 * @param {Object} params - { startDate?: string, endDate?: string }
 */
export const behaviorTrendApi = (params = {}) =>
  request.get(`${root}/trend`, { params, appPrefix: true });

/**
 * 个性化推荐：返回用户专属商品推荐列表
 * @param {Object} params - { userId?: string, category?: string, topK?: number }
 */
export const personalRecommendApi = (params = {}) =>
  request.get(`${root}/personal`, { params, appPrefix: true });

/**
 * 热门推荐：返回全站热销 Top 商品
 * @param {Object} params - { topK?: number, category?: string }
 */
export const hotRecommendApi = (params = {}) =>
  request.get(`${root}/hot`, { params, appPrefix: true });

/**
 * 相似商品推荐：返回与指定商品相似的 Top 商品
 * @param {Object} params - { itemId: string, topK?: number }
 */
export const similarItemsApi = (params = {}) =>
  request.get(`${root}/similar`, { params, appPrefix: true });
