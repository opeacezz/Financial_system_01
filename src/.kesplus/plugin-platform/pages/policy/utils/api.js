import { request } from "@kesplus/kesplus";

const crudRoot = "/system/policy/instance";
/**
 *
 * @param {{blurry:string,defineId:string,moduleId:string}} queryForm
 */
function query(queryForm) {
  return request.get(crudRoot.concat("/page"), {
    params: queryForm,
    appPrefix: true,
  });
}

function list(queryForm) {
  return request.get("/system/policy/tree", {
    params: queryForm,
    appPrefix: true,
  });
}

function queryById(id) {
  return request.get(crudRoot, {
    params: { id },
    appPrefix: true,
  });
}

function save(model) {
  const method = model.id ? request.put : request.post;
  return method.call(request, crudRoot, model, { appPrefix: true });
}

/**
 *
 * @param {string} ids 多个使用逗号隔开
 * @returns
 */
function deletePolicy(ids) {
  return request.delete(crudRoot, { params: { id: ids }, appPrefix: true });
}

/**
 *
 * @param {{moduleId:string}} params
 * @returns
 */
export function queryPolicyTree(params) {
  return request.get("/system/policy/define/tree", { params, appPrefix: true });
}

export function queryPolicyById(id) {
  return request.get("/system/policy/define", {
    params: { id },
    appPrefix: true,
  });
}
export function policyStatus(data) {
  return request.put("/system/policy/instance/enabled", data, {
    appPrefix: true,
  });
}
export const PolicyInstanceApi = {
  list,
  query,
  queryById,
  save,
  delete: deletePolicy,
};

export const PolicyApi = {
  queryTree: queryPolicyTree,
  queryById: queryPolicyById,
};
