import { request } from "@kesplus/kesplus";

export const addApi = (params) => {
  return request.post("/system/serialNumbers/add", params, {
    appPrefix: true,
  });
};

export const updateApi = (params) => {
  return request.put("/system/serialNumbers/update", params, {
    appPrefix: true,
  });
};

export const deleteApi = (params) => {
  return request.delete("/system/serialNumbers/del", {
    params,
    appPrefix: true,
  });
};

export const pageApi = (params) => {
  return request.get("/system/serialNumbers/page", { params, appPrefix: true });
};
