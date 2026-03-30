import { request } from "@kesplus/kesplus";

export const lazyQueryDeptTree = (params) => {
  return request.get(`/system/dept/tree/lazy`, { params, appPrefix: true });
};
export const getModules = (params) => {
  return request.get("/kesplus/app/modules", {
    params,
    appPrefix: true,
  });
};
export const getRowColPolicy = (params) => {
  return request.get("/system/policy/define/tree", { params, appPrefix: true });
};
export function query(params) {
  return request.get("/kesplus/app/getJson", { appPrefix: true, params });
}

export const getRowColPolicyAll = (params) => {
  return request.get("/system/policy/define/tree/all", {
    params,
    appPrefix: true,
  });
};
