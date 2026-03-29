import { defineRuntimeConfig } from "@kesplus/kesplus";

// 定义需要登录，但是不需要权限点的路由（与 .kesplus.js router.routes 中自定义页面一致）
export function defineAccessConfig(memo) {
  memo.ignoreAccess ??= [];
  const extra = [
    "/home",
    "/salesForecast/overview",
    "/salesForecast/daily",
    "/salesForecast/by-product",
    "/salesForecast/accuracy",
    "/rfmAnalysis/overview",
    "/rfmAnalysis/segments",
    "/rfmAnalysis/ranking",
    "/rfmAnalysis/customer",
    "/userBehaviorRecommendation/overview",
    "/userBehaviorRecommendation/trend",
    "/userBehaviorRecommendation/personal",
    "/userBehaviorRecommendation/hot",
    "/userBehaviorRecommendation/similar",
  ];
  extra.forEach((p) => {
    if (!memo.ignoreAccess.includes(p)) memo.ignoreAccess.push(p);
  });
  return memo;
}

export default defineRuntimeConfig({});

export function onAppCreated({ app }) { }
