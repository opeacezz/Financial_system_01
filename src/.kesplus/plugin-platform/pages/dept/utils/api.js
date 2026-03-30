import { request } from "@kesplus/kesplus";

const crudRoot = "/system/dept";

export const addApi = (params) => {
  if (!params.pid) {
    params.pid = "0";
  }
  return request.post(crudRoot, params, {
    appPrefix: true,
  });
};

export const updateApi = (params) => {
  if (!params.pid) {
    params.pid = "0";
  }
  return request.put(crudRoot, params, {
    appPrefix: true,
  });
};

export const deleteApi = (params) => {
  return request.delete(crudRoot, { params, appPrefix: true });
};

export const detailApi = (params) => {
  return request
    .get(crudRoot, {
      params,
      appPrefix: true,
    })
    .then((detial) => {
      if (!detial.pid || detial.pid === "0") {
        detial.pid = "";
      }
      return detial;
    });
};

export const pageApi = (params) => {
  return request.get(crudRoot.concat("/tree"), {
    params,
    appPrefix: true,
  });
};

export const getDeptInfoById = (id) => {
  return request.get('/system/dept', {
    params: { id },
    appPrefix: true,
  });
}
export const getDeptLazyTreeV2 = (params) => {
  return request.get('/system/dept/trees', { params, appPrefix: true })
  // .then((res) => {
  //   return res.sort((a, b) => {
  //     if (a.hasChildren && !b.hasChildren) {
  //       return -1;
  //     }
  //     if (!a.hasChildren && b.hasChildren) {
  //       return 1;
  //     }
  //     return b.sort - a.sort;
  //   });
  // });
}
export const enableApi = (params) => {
  return request.put(crudRoot.concat("/enable"), params, { appPrefix: true });
};

export const queryDeptTree = (queryForm) => {
  return request.get(crudRoot.concat("/tree"), {
    params: queryForm,
    appPrefix: true,
  });
};

export const queryDeptLazyTree = (queryForm) => {
  return request.get(crudRoot.concat("/trees"), {
    params: queryForm,
    appPrefix: true,
  });
};

export const lazyQueryDeptTree = (queryForm) => {
  return request.get(crudRoot.concat("/tree/lazy"), {
    params: queryForm,
    appPrefix: true,
  });
};

export const lazyQueryDeptLeaderTree = (pid) => {
  return request.get(`/system/user/dept/child/${pid}`, {
    appPrefix: true,
  });
};
