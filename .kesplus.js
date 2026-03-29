import { defineBuildConfig } from "@kesplus/kesplus";
/**
 * 定义KES Plus 配置
 * @type { import "@kesplus/kesplus".PluginBuildConfig }
 */
const buildConfig = {
  define: {
    __DEV__: true,
    __APP_PLACEHOLDER__: "--",
  },
  request: { timeout: 1e10 },
  title: "kesplus",
  router: {
    mode: "hash",
    routes: [
      // ── 商品销售预测 salesForecast ──────────────────────────────────────
      {
        path: "/salesForecast/overview",
        component: () => import("@/views/salesForecast/overview.vue"),
        meta: { title: "预测概览", icon: "TrendCharts" },
      },
      {
        path: "/salesForecast/daily",
        component: () => import("@/views/salesForecast/daily.vue"),
        meta: { title: "日粒度预测", icon: "Calendar" },
      },
      {
        path: "/salesForecast/by-product",
        component: () => import("@/views/salesForecast/by-product.vue"),
        meta: { title: "商品维预测", icon: "Goods" },
      },
      {
        path: "/salesForecast/accuracy",
        component: () => import("@/views/salesForecast/accuracy.vue"),
        meta: { title: "预测准确率", icon: "Finished" },
      },
      // ── RFM 客户分析 rfmAnalysis ────────────────────────────────────────
      {
        path: "/rfmAnalysis/overview",
        component: () => import("@/views/rfmAnalysis/overview.vue"),
        meta: { title: "RFM概览", icon: "User" },
      },
      {
        path: "/rfmAnalysis/segments",
        component: () => import("@/views/rfmAnalysis/segments.vue"),
        meta: { title: "客户分群", icon: "Grid" },
      },
      {
        path: "/rfmAnalysis/ranking",
        component: () => import("@/views/rfmAnalysis/ranking.vue"),
        meta: { title: "客户排名", icon: "Rank" },
      },
      {
        path: "/rfmAnalysis/customer",
        component: () => import("@/views/rfmAnalysis/customer.vue"),
        meta: { title: "客户详情", icon: "UserFilled" },
      },
      // ── 用户行为分析与推荐 userBehaviorRecommendation ───────────────────
      {
        path: "/userBehaviorRecommendation/overview",
        component: () => import("@/views/userBehaviorRecommendation/overview.vue"),
        meta: { title: "行为概览", icon: "DataAnalysis" },
      },
      {
        path: "/userBehaviorRecommendation/trend",
        component: () => import("@/views/userBehaviorRecommendation/trend.vue"),
        meta: { title: "行为趋势", icon: "TrendCharts" },
      },
      {
        path: "/userBehaviorRecommendation/personal",
        component: () => import("@/views/userBehaviorRecommendation/personal.vue"),
        meta: { title: "商品推荐", icon: "Goods" },
      },
      {
        path: "/userBehaviorRecommendation/hot",
        component: () => import("@/views/userBehaviorRecommendation/hot.vue"),
        meta: { title: "热门推荐", icon: "Star" },
      },
      {
        path: "/userBehaviorRecommendation/similar",
        component: () => import("@/views/userBehaviorRecommendation/similar.vue"),
        meta: { title: "相似商品", icon: "Connection" },
      },
    ],
  },
  access: {
    roles: {
      admin: ["*"],
    },
  },
};

export default defineBuildConfig(buildConfig);
