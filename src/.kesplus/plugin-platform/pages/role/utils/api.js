import { request } from "@kesplus/kesplus";
const crudRoot = "/system/role";

export function addRole(params) {
  return request.post(crudRoot, params, { appPrefix: true });
}

export function editRole(params) {
  return request.put(crudRoot, params, { appPrefix: true });
}

function deleteRole(id) {
  return request.delete(crudRoot, { params: { id }, appPrefix: true });
}

function queryRoleTree(queryForm) {
  const hasModule = !!queryForm.moduleId;
  return request.get(
    crudRoot.concat(hasModule ? `/tree/module` : "/tree/all"),
    {
      params: queryForm,
      appPrefix: true,
    }
  );
}

function queryRoleById(id) {
  return request.get(crudRoot, { params: { id }, appPrefix: true });
}

function relateRole2Resources(form) {
  return request.put(crudRoot.concat("/relate"), form, { appPrefix: true });
}

export function loadPermissos() {
  return request.get("/system/operation/tree", { appPrefix: true });
}

export function loadOwnerPermissions() {
  return request.get("/system/operation/owner/list", { appPrefix: true });
}

/**
 *
 * @param {{moduleId:string}} params
 * @returns
 */
export function queryRestfulTree(params) {
  return request.get("/system/restful/tree", {
    params,
    appPrefix: true,
  });
}

export function saveMenuPermission(params) {
  return request.put("/system/roles/menu/permission", params, {
    appPrefix: true,
  });
}

export function getFullTree(params) {
  return request.get("/system/depts/tree", { params, appPrefix: true });
}

/**
 *
 * @param queryForm
 * @returns
 */
function queryUsersByRoleId(queryForm) {
  return request.get(crudRoot.concat("/list/user"), {
    params: queryForm,
    appPrefix: true,
  });
}
/**
 *
 * @param {{id:string, users: IUser[]}} form
 * @returns
 */
function assignUser(form) {
  return request.put(crudRoot.concat("/users"), form, { appPrefix: true });
}
/**
 *
 * @param {{id:string,userId:string,deptId:string}} form
 * @returns
 */
function unsignUser(form) {
  return request.delete(crudRoot.concat("/user"), {
    params: form,
    appPrefix: true,
  });
}

export const operationAdd = (data) => {
  return request.post("/system/operation", data, { appPrefix: true });
};
export const operationPut = (data) => {
  return request.put("/system/operation", data, { appPrefix: true });
};
export const operationDel = (ids) => {
  return request.delete("/system/operation", { params: ids, appPrefix: true });
};
export const operationGet = (params) => {
  return request.get("/system/operation", {
    params,
    appPrefix: true,
  });
};

export const getAllRoleTree = () => {
  return request.get("/system/role/tree/classify", {
    appPrefix: true,
  });
};
export const getPermissionList = (id = "0") => {
  return request.get("/system/kesPermission/fullTreeByPid", {
    params: { parentId: id },
    appPrefix: true,
  });
};

export const RoleApi = {
  post: addRole,
  put: editRole,
  delete: deleteRole,
  query: queryRoleTree,
  queryById: queryRoleById,
  relate: relateRole2Resources,
  queryUsersByRoleId,
  assignUser,
  unsignUser,
  getAllRoleTree,
};
