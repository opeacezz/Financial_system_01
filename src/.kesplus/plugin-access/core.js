import { reactive, unref, computed, inject } from "vue";
import createDirective from "./createDirective";
import createComponent from "./createComponent";
import {isPlainObject} from "lodash-es";

function isPromise(obj) {
    return (
        !!obj &&
        (typeof obj === "object" || typeof obj === "function") &&
        typeof obj.then === "function"
    );
}

const state = reactive({
    roles: {"admin":["*"]},
    currentRoleId: "",
    currentAccessIds: [],
});

const rolePromiseList = [];
const accessPromiseList = [];

const getAllowAccessIds = () => {
    const roleAccessIds = state.roles[state.currentRoleId];
    if (Array.isArray(roleAccessIds) && roleAccessIds.length > 0) {
        return state.currentAccessIds.concat(roleAccessIds);
    }
    return state.currentAccessIds;
};

const _syncSetAccessIds = (promise) => {
    accessPromiseList.push(promise);
    promise
        .then((accessIds) => {
            setAccess(accessIds);
        })
        .then(() => {
            const index = accessPromiseList.indexOf(promise);
            if (index !== -1) {
                accessPromiseList.splice(index, 1);
            }
        })
        .catch((e) => {
            console.error(e);
        });
};
/**
 * 只应该和用户数据进行同步
 * @deprecated 直接设置用户数据即可，不能手动调用
 * @param {*} accessIds
 * @returns
 */
export const setAccess = (accessIds) => {
    if (isPromise(accessIds)) {
        return _syncSetAccessIds(accessIds);
    }
    if(isPlainObject(accessIds)){
        if(accessIds.accessIds){
            setAccess(accessIds.accessIds);
        }
        if(accessIds.roleId){
            setRole(accessIds.roleId);
        }
        return
    }
    if (!Array.isArray(accessIds)) {
        throw new Error("[plugin-access]: argument to the setAccess() must be array or promise or object");
    }
    state.currentAccessIds = accessIds;
};

const _syncSetRoleId = (promise) => {
    rolePromiseList.push(promise);
    promise
        .then((roleId) => {
            setRole(roleId);
        })
        .then(() => {
            const index = rolePromiseList.indexOf(promise);
            if (index !== -1) {
                rolePromiseList.splice(index, 1);
            }
        })
        .catch((e) => {
            console.error(e);
        })
};

/**
 * 只应该和用户数据进行同步
 * @deprecated 直接设置用户数据即可，不能手动调用
 * @param {*} roleId
 * @returns
 */
export const setRole = (roleId) => {
    if (isPromise(roleId)) {
        return _syncSetRoleId(roleId);
    }
    // todo::need fix
    if (Array.isArray(roleId)) {
        roleId = roleId.at(0) ?? ''
    }
    if (typeof roleId !== "string") {
        throw new Error("[plugin-access]: argument to the setRole() must be string or promise");
    }
    state.currentRoleId = roleId;
};

const match = (path, accessIds) => {
  if (path === null || path === undefined) {
    return false;
  }
  if (!Array.isArray(accessIds) || accessIds.length === 0) {
    return false;
  }
  path = path.split("?")[0];
  // 进入"/"路由时，此时path为“”
  if (path === "") {
    path = "/";
  }
  const len = accessIds.length;
  for (let i = 0; i < len; i++) {
    const currentAccessId = accessIds?.at(i)?.toLocaleLowerCase?.()
    if (path.toLocaleLowerCase() === currentAccessId) {
      return true;
    }
    // 支持*匹配
    const reg = new RegExp(`^${currentAccessId?.replace?.("*", ".+")}$`);
    if (reg.test(path?.toLocaleLowerCase())) {
      return true;
    }
  }
  return false;
};

const isDataReady = () => {
    return rolePromiseList.length || accessPromiseList.length;
};

export const hasAccess = async (path) => {
    await Promise.all([...rolePromiseList,...accessPromiseList]);
    return match(path, getAllowAccessIds());
};

export const install = (app) => {
    app.directive("access", createDirective(useAccess));
    app.directive("auth", createDirective(useAccess));
    app.component("Access", createComponent(useAccess));
};

export const hasAccessSync = (path) => {
    return match(unref(path), getAllowAccessIds());
}

export const useAccess = (path) => {
    const allowPageIds = computed(getAllowAccessIds);
    const result = computed(() => {
        return match(unref(path), allowPageIds.value);
    });
    return result;
};

export const access = {
    isDataReady,
    // 用于直接匹配地址
    match,
    // 判断权限
    hasAccess: hasAccessSync,
    getRole: () =>  state.currentRoleId,
    getAccess: getAllowAccessIds,
    setRole,
    setAccess,
};
