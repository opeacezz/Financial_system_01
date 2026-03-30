/**
 * 全局数据缓存 Store (Pinia)
 *
 * 目的：解决进入页面加载慢、切换页面数据丢失的问题
 * 策略：
 *   1. 进入网站登录后，后台静默预加载所有页面数据
 *   2. 页面直接读取 Store 中的缓存数据（首次展示快）
 *   3. 后台静默刷新数据，更新 Store（用户无感知）
 *   4. 使用 Pinia 全局状态，切换页面不丢失
 */

import { defineStore } from "pinia";
import {
  // RFM Analysis APIs
  rfmOverviewApi,
  rfmSegmentsApi,
  rfmRankingApi,
  rfmCustomerDetailApi,
  // Sales Forecast APIs
  forecastOverviewApi,
  forecastDailyApi,
  forecastByProductApi,
  forecastAccuracyApi,
  // User Behavior Recommendation APIs
  behaviorOverviewApi,
  behaviorTrendApi,
  personalRecommendApi,
  hotRecommendApi,
  similarItemsApi,
  // Dashboard APIs
  overviewApi,
  productInsightApi,
  reviewInsightApi,
  behaviorInsightApi,
  modelInsightApi,
  systemStatusApi,
} from "./dataCacheApi";

export const useDataCacheStore = defineStore("dataCache", {
  state: () => ({
    // 加载状态
    isPreloading: false,
    preloadStarted: false,
    preloadFinished: false,

    // 加载进度
    progress: {
      dashboard: false,
      rfmOverview: false,
      rfmSegments: false,
      rfmRanking: false,
      salesOverview: false,
      salesDaily: false,
      salesByProduct: false,
      salesAccuracy: false,
      behaviorOverview: false,
      behaviorTrend: false,
      behaviorPersonal: false,
      behaviorHot: false,
      behaviorSimilar: false,
    },

    // 数据缓存
    dashboard: {
      overview: null,
      productInsight: null,
      reviewInsight: null,
      behaviorInsight: null,
      modelInsight: null,
      systemStatus: null,
    },

    rfmAnalysis: {
      overview: null,
      segments: null,
      ranking: null,
      // key = customerId
      customerDetails: {},
    },

    salesForecast: {
      overview: null,
      daily: null,
      byProduct: null,
      accuracy: null,
    },

    userBehavior: {
      overview: null,
      trend: null,
      personal: null,
      hot: null,
      similar: null,
    },

    // 错误记录
    errors: {},
  }),

  getters: {
    // Dashboard getters
    dashboardOverview: (state) => state.dashboard.overview,
    dashboardProductInsight: (state) => state.dashboard.productInsight,
    dashboardReviewInsight: (state) => state.dashboard.reviewInsight,
    dashboardBehaviorInsight: (state) => state.dashboard.behaviorInsight,
    dashboardModelInsight: (state) => state.dashboard.modelInsight,
    dashboardSystemStatus: (state) => state.dashboard.systemStatus,

    // RFM Analysis getters
    rfmOverview: (state) => state.rfmAnalysis.overview,
    rfmSegments: (state) => state.rfmAnalysis.segments,
    rfmRanking: (state) => state.rfmAnalysis.ranking,
    getRfmCustomerDetail: (state) => (customerId) =>
      state.rfmAnalysis.customerDetails[customerId] || null,

    // Sales Forecast getters
    salesOverview: (state) => state.salesForecast.overview,
    salesDaily: (state) => state.salesForecast.daily,
    salesByProduct: (state) => state.salesForecast.byProduct,
    salesAccuracy: (state) => state.salesForecast.accuracy,

    // User Behavior getters
    behaviorOverview: (state) => state.userBehavior.overview,
    behaviorTrend: (state) => state.userBehavior.trend,
    behaviorPersonal: (state) => state.userBehavior.personal,
    behaviorHot: (state) => state.userBehavior.hot,
    behaviorSimilar: (state) => state.userBehavior.similar,

    // Utility getters
    isLoading: (state) => Object.values(state.progress).some((v) => v),
    isDataReady: (state) => state.preloadFinished,

    getLoadingState: (state) => (key) => state.progress[key] || false,
    getError: (state) => (key) => state.errors[key] || null,
  },

  actions: {
    // ============ Dashboard Actions ============
    async fetchDashboardOverview() {
      this.progress.dashboard = true;
      try {
        const res = await overviewApi();
        this.dashboard.overview = res?.data ?? null;
      } catch (e) {
        this.errors.dashboardOverview = e.message;
      } finally {
        this.progress.dashboardOverview = false;
      }
    },

    async fetchDashboardAll() {
      this.progress.dashboard = true;
      try {
        const [overview, product, review, behavior, model, system] = await Promise.allSettled([
          overviewApi(),
          productInsightApi(),
          reviewInsightApi(),
          behaviorInsightApi(),
          modelInsightApi(),
          systemStatusApi(),
        ]);

        this.dashboard.overview = overview.status === "fulfilled" ? overview.value?.data ?? null : null;
        this.dashboard.productInsight = product.status === "fulfilled" ? product.value?.data ?? null : null;
        this.dashboard.reviewInsight = review.status === "fulfilled" ? review.value?.data ?? null : null;
        this.dashboard.behaviorInsight = behavior.status === "fulfilled" ? behavior.value?.data ?? null : null;
        this.dashboard.modelInsight = model.status === "fulfilled" ? model.value?.data ?? null : null;
        this.dashboard.systemStatus = system.status === "fulfilled" ? system.value?.data ?? null : null;
      } catch (e) {
        this.errors.dashboard = e.message;
      } finally {
        this.progress.dashboard = false;
      }
    },

    // ============ RFM Analysis Actions ============
    async fetchRfmOverview() {
      this.progress.rfmOverview = true;
      try {
        const res = await rfmOverviewApi();
        this.rfmAnalysis.overview = res?.data ?? null;
      } catch (e) {
        this.errors.rfmOverview = e.message;
      } finally {
        this.progress.rfmOverview = false;
      }
    },

    async fetchRfmSegments() {
      this.progress.rfmSegments = true;
      try {
        const res = await rfmSegmentsApi();
        this.rfmAnalysis.segments = res?.data ?? null;
      } catch (e) {
        this.errors.rfmSegments = e.message;
      } finally {
        this.progress.rfmSegments = false;
      }
    },

    async fetchRfmRanking(params = {}) {
      this.progress.rfmRanking = true;
      try {
        const res = await rfmRankingApi(params);
        this.rfmAnalysis.ranking = res?.data ?? null;
      } catch (e) {
        this.errors.rfmRanking = e.message;
      } finally {
        this.progress.rfmRanking = false;
      }
    },

    async fetchRfmCustomerDetail(customerId, params = {}) {
      try {
        const res = await rfmCustomerDetailApi(customerId, params);
        if (res?.data) {
          this.rfmAnalysis.customerDetails[customerId] = res.data;
        }
        return res?.data ?? null;
      } catch (e) {
        this.errors[`rfmCustomer_${customerId}`] = e.message;
        return null;
      }
    },

    // ============ Sales Forecast Actions ============
    async fetchSalesOverview(params = {}) {
      this.progress.salesOverview = true;
      try {
        const res = await forecastOverviewApi(params);
        this.salesForecast.overview = res?.data ?? null;
      } catch (e) {
        this.errors.salesOverview = e.message;
      } finally {
        this.progress.salesOverview = false;
      }
    },

    async fetchSalesDaily(params = {}) {
      this.progress.salesDaily = true;
      try {
        const res = await forecastDailyApi(params);
        this.salesForecast.daily = res?.data ?? null;
      } catch (e) {
        this.errors.salesDaily = e.message;
      } finally {
        this.progress.salesDaily = false;
      }
    },

    async fetchSalesByProduct(params = {}) {
      this.progress.salesByProduct = true;
      try {
        const res = await forecastByProductApi(params);
        this.salesForecast.byProduct = res?.data ?? null;
      } catch (e) {
        this.errors.salesByProduct = e.message;
      } finally {
        this.progress.salesByProduct = false;
      }
    },

    async fetchSalesAccuracy(params = {}) {
      this.progress.salesAccuracy = true;
      try {
        const res = await forecastAccuracyApi(params);
        this.salesForecast.accuracy = res?.data ?? null;
      } catch (e) {
        this.errors.salesAccuracy = e.message;
      } finally {
        this.progress.salesAccuracy = false;
      }
    },

    // ============ User Behavior Actions ============
    async fetchBehaviorOverview(params = {}) {
      this.progress.behaviorOverview = true;
      try {
        const res = await behaviorOverviewApi(params);
        this.userBehavior.overview = res?.data ?? null;
      } catch (e) {
        this.errors.behaviorOverview = e.message;
      } finally {
        this.progress.behaviorOverview = false;
      }
    },

    async fetchBehaviorTrend(params = {}) {
      this.progress.behaviorTrend = true;
      try {
        const res = await behaviorTrendApi(params);
        this.userBehavior.trend = res?.data ?? null;
      } catch (e) {
        this.errors.behaviorTrend = e.message;
      } finally {
        this.progress.behaviorTrend = false;
      }
    },

    async fetchBehaviorPersonal(params = {}) {
      this.progress.behaviorPersonal = true;
      try {
        const res = await personalRecommendApi(params);
        this.userBehavior.personal = res?.data ?? null;
      } catch (e) {
        this.errors.behaviorPersonal = e.message;
      } finally {
        this.progress.behaviorPersonal = false;
      }
    },

    async fetchBehaviorHot(params = {}) {
      this.progress.behaviorHot = true;
      try {
        const res = await hotRecommendApi(params);
        this.userBehavior.hot = res?.data ?? null;
      } catch (e) {
        this.errors.behaviorHot = e.message;
      } finally {
        this.progress.behaviorHot = false;
      }
    },

    async fetchBehaviorSimilar(params = {}) {
      this.progress.behaviorSimilar = true;
      try {
        const res = await similarItemsApi(params);
        this.userBehavior.similar = res?.data ?? null;
      } catch (e) {
        this.errors.behaviorSimilar = e.message;
      } finally {
        this.progress.behaviorSimilar = false;
      }
    },

    // ============ Preload All (核心功能) ============
    async preloadAllData() {
      if (this.preloadStarted && this.preloadFinished) {
        return; // 已经预加载过了
      }

      if (this.preloadStarted) {
        return; // 正在预加载中
      }

      this.preloadStarted = true;
      this.isPreloading = true;

      try {
        // 并行加载所有页面的数据
        await Promise.allSettled([
          // Dashboard (所有指标一起加载)
          this.fetchDashboardAll(),

          // RFM Analysis
          this.fetchRfmOverview(),
          this.fetchRfmSegments(),
          this.fetchRfmRanking({ topN: 500 }),

          // Sales Forecast
          this.fetchSalesOverview(),
          this.fetchSalesDaily(),
          this.fetchSalesByProduct(),
          this.fetchSalesAccuracy(),

          // User Behavior
          this.fetchBehaviorOverview(),
          this.fetchBehaviorTrend(),
          this.fetchBehaviorPersonal(),
          this.fetchBehaviorHot(),
          this.fetchBehaviorSimilar(),
        ]);

        this.preloadFinished = true;
      } catch (e) {
        console.error("[DataCache] Preload failed:", e);
      } finally {
        this.isPreloading = false;
      }
    },

    // ============ 后台静默刷新 (定时更新数据) ============
    async refreshAllData() {
      // 不显示 loading 状态，静默更新
      try {
        await Promise.allSettled([
          this.fetchDashboardAll(),
          this.fetchRfmOverview(),
          this.fetchRfmSegments(),
          this.fetchRfmRanking({ topN: 500 }),
          this.fetchSalesOverview(),
          this.fetchSalesDaily(),
          this.fetchSalesByProduct(),
          this.fetchSalesAccuracy(),
          this.fetchBehaviorOverview(),
          this.fetchBehaviorTrend(),
          this.fetchBehaviorPersonal(),
          this.fetchBehaviorHot(),
          this.fetchBehaviorSimilar(),
        ]);
      } catch (e) {
        console.error("[DataCache] Refresh failed:", e);
      }
    },

    // 清除所有缓存
    clearCache() {
      this.preloadStarted = false;
      this.preloadFinished = false;
      this.progress = {
        dashboard: false,
        rfmOverview: false,
        rfmSegments: false,
        rfmRanking: false,
        salesOverview: false,
        salesDaily: false,
        salesByProduct: false,
        salesAccuracy: false,
        behaviorOverview: false,
        behaviorTrend: false,
        behaviorPersonal: false,
        behaviorHot: false,
        behaviorSimilar: false,
      };
      this.dashboard = {
        overview: null,
        productInsight: null,
        reviewInsight: null,
        behaviorInsight: null,
        modelInsight: null,
        systemStatus: null,
      };
      this.rfmAnalysis = {
        overview: null,
        segments: null,
        ranking: null,
        customerDetails: {},
      };
      this.salesForecast = {
        overview: null,
        daily: null,
        byProduct: null,
        accuracy: null,
      };
      this.userBehavior = {
        overview: null,
        trend: null,
        personal: null,
        hot: null,
        similar: null,
      };
      this.errors = {};
    },
  },
});
