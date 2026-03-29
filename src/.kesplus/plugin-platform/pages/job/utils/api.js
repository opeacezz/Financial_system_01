import { request } from "@kesplus/kesplus";

const crudRoot = "/system/job";

export const addApi = (params) => {
  return request.post(crudRoot, params, { appPrefix: true });
};

export const updateApi = (params) => {
  return request.put(crudRoot, params, { appPrefix: true });
};

export const deleteApi = (params) => {
  return request.delete(crudRoot, { params, appPrefix: true });
};

export const detailApi = (params) => {
  return request.get(crudRoot, {
    params,
    appPrefix: true,
  });
};

export const enabledApi = (params) => {
  return request.put(crudRoot.concat("/enabled"), params, { appPrefix: true });
};

export const pageApi = (params) => {
  return request.get(crudRoot.concat("/page"), { params, appPrefix: true });
};
export const listApi = (blurry) => {
  return request.get(crudRoot.concat("/list"), {
    params: { blurry, enabled: 1 },
    appPrefix: true,
  });
};
