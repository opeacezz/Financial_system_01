import { request } from "@kesplus/kesplus";

const root = "/decision";

export const overviewApi = (params = {}) => request.get(`${root}/overview`, { params, appPrefix: true });
export const productInsightApi = (params = {}) => request.get(`${root}/product-insight`, { params, appPrefix: true });
export const reviewInsightApi = (params = {}) => request.get(`${root}/review-insight`, { params, appPrefix: true });
export const behaviorInsightApi = (params = {}) => request.get(`${root}/behavior-insight`, { params, appPrefix: true });
export const modelInsightApi = (params = {}) => request.get(`${root}/model-insight`, { params, appPrefix: true });
export const systemStatusApi = (params = {}) => request.get(`${root}/system-status`, { params, appPrefix: true });
