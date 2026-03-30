import { request } from "@kesplus/kesplus";
const userCrudRootUrl = "/system/user";

/** 获取用户管理列表 */
function getUserList(queryForm) {
    return request
        .get(userCrudRootUrl.concat("/page"), {
            params: { ...queryForm },
            appPrefix: true,
        })
        .then((res) => {
            if (res.content) {
                res.content.forEach((item) => {
                    if (item.enabled === undefined) {
                        item.enabled = 1;
                    }
                });
            }
            return res;
        });
}
function getUserListById(id) {
    return request.get(userCrudRootUrl, {
        params: { id },
        appPrefix: true,
    });
}
function save(model) {
    if (model.id) {
        return request.put("/system/user", model, { appPrefix: true });
    }
    return request.post("/system/user", model, { appPrefix: true });
}
function savev2(model) {
    if (model.id) {
        return request.put("/system/v2/user", model, { appPrefix: true });
    }
    return request.post("/system/v2/user", model, { appPrefix: true });
}
function deleteUserv2(ids) {
    return request.delete(userCrudRootUrl, {
        params: { id: ids },
        appPrefix: true,
    });
}
function relateDept(model) {
    if (model.deptId) {
        return request.post(userCrudRootUrl.concat("/dept"), model, {
            appPrefix: true,
        });
    }
    return request.delete(userCrudRootUrl.concat("/dept"), {
        params: model,
        appPrefix: true,
    });
}
/**
 *
 * @param {{id:string,deptId:string,enabled:boolean}} model
 * @returns
 */
/** 改变用户状态 */
function changeStatus(model) {
    return request.put(userCrudRootUrl.concat("/enable"), model, {
        appPrefix: true,
    });
}
/**
 *
 * @param {{id:string,pwd:string}} form
 * @returns
 */
function resetPassword(form) {
    return request.put("/system/user/pwd/reset", form, {
        appPrefix: true,
    });
}

/**
 *
 * @param {{id:string,pwd:string}} form
 * @returns
 */
function resetPasswordv2(form) {
    return request.put("/system/v2/user/pwd/reset", form, {
        appPrefix: true,
    });
}

function getUserById(id) {
    return request.get("/system/user", { params: { id }, appPrefix: true });
}

function editCurrentUser(model) {
    return request.put("/system/edit_current_user", model, { appPrefix: true });
}

export const UserApi = {
    getUserList,
    getUserListById,
    save,
    delete: deleteUserv2,
    relateDept,
    changeStatus,
    resetPassword,
    getUserById,
    editCurrentUser,
    resetPasswordv2,
    savev2
};
