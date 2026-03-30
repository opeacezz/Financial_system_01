/**
 * 销售预测模块 API 层
 * 对接 KES Plus RESTful 接口
 *
 * RESTful 路径（完整 URL = appPrefix + /salesForecast/{path}）：
 * GET /salesForecast/overview  → fn_forecast_overview
 * GET /salesForecast/daily     → fn_daily_forecast
 * GET /salesForecast/by-product → fn_forecast_by_product
 * GET /salesForecast/accuracy  → fn_forecast_accuracy
 *
 * 参考：KESPlus策划书模块落地方案.md §6.0 接口6-9
 */

import { request } from "@kesplus/kesplus";

const root = "/salesForecast";

/**
 * 预测概览：返回未来7日预测总览
 * @param {Object} params - { startDate?: string, endDate?: string }
 */
export const forecastOverviewApi = (params = {}) =>
  request.get(`${root}/overview`, { params, appPrefix: true });

/**
 * 日粒度预测：返回每日预测数据，含置信区间
 * @param {Object} params - { startDate?: string, endDate?: string, productId?: string, category?: string }
 */
export const forecastDailyApi = (params = {}) =>
  request.get(`${root}/daily`, { params, appPrefix: true });

/**
 * 商品维预测：返回 Top-N 重点商品的预测数据
 * @param {Object} params - { startDate?: string, endDate?: string, topN?: number }
 */
export const forecastByProductApi = (params = {}) =>
  request.get(`${root}/by-product`, { params, appPrefix: true });

/**
 * 预测准确率：返回模型预测准确率指标
 */
export const forecastAccuracyApi = (params = {}) =>
  request.get(`${root}/accuracy`, { params, appPrefix: true });
