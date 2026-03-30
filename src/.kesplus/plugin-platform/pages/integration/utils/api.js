import { request } from "@kesplus/kesplus";

const crudRoot = "/system/sso";

export const updateApi = (params) => {
  return request.put(crudRoot, params, { appPrefix: true });
};

export const addApi = (params) => {
  return request.post(crudRoot, params, { appPrefix: true });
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
export const schameListApi = () => {
  return request.get(crudRoot.concat("/schema/list"), {
    appPrefix: true,
  });
};
export const packageListApi = (schemaName, configType) => {
  if (!schemaName) {
    return Promise.resolve([]);
  }
  return request.get(crudRoot.concat("/pkg/list"), {
    params: { schemaName, configType },
    appPrefix: true,
  });
};
export const functionListApi = (params) => {
  if (!params.schemaName || !params.schemaName) {
    return Promise.resolve([]);
  }
  return request.get(crudRoot.concat("/fun/list"), {
    params,
    appPrefix: true,
  });
};
