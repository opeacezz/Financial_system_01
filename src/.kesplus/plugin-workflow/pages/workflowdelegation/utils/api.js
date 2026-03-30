import { request } from "@kesplus/kesplus";

export const detailApi = (params) => {
  return request.get(`/kesplus_workflow/settingDelegation/detail`, { params });
};
export const updateApi = (data) => {
  return request.put(`/kesplus_workflow/settingDelegation/update`, data);
};

export const addApi = (data) => {
  return request.post(`/kesplus_workflow/settingDelegation/add`, data);
};

export const deleteApi = (ids) => {
  return request.post(`/kesplus_workflow/settingDelegation/del`, { ids });
};
