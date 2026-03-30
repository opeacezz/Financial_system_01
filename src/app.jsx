import { defineRuntimeConfig } from "@kesplus/kesplus";

// 定义需要登录，但是不需要权限点的路由（与 .kesplus.js router.routes 中自定义页面一致）
export function defineAccessConfig(memo) {
  memo.ignoreAccess ??= [];
  // 与脚手架生成路由一致：@kesplus/preset-built-in 会将 path 转为小写
  const extra = [
    "/home",
    "/salesforecast/overview",
    "/salesforecast/daily",
    "/salesforecast/by-product",
    "/salesforecast/accuracy",
    "/rfmanalysis/overview",
    "/rfmanalysis/segments",
    "/rfmanalysis/ranking",
    "/rfmanalysis/customer",
    "/userbehaviorrecommendation/overview",
    "/userbehaviorrecommendation/trend",
    "/userbehaviorrecommendation/personal",
    "/userbehaviorrecommendation/hot",
    "/userbehaviorrecommendation/similar",
  ];
  extra.forEach((p) => {
    if (!memo.ignoreAccess.includes(p)) memo.ignoreAccess.push(p);
  });
  return memo;
}

export default defineRuntimeConfig({});

export function onAppCreated({ app }) { }
