import { request } from "@kesplus/kesplus";

/**
 *
 * @param {string} processInstanceId
 * @returns
 */
export const cancelApi = (processInstanceId) => {
  return request.post(
    `/kesplus_workflow/cancel`,
    { processInstanceId },
    { appPrefix: true }
  );
};
/**
 *
 * @param {string} taskOpId
 * @param {string} reason
 * @param {string} op
 * @returns
 */
export const taskOp = (taskOpId, op, reason) => {
  return request.post(
    `/kesplus_workflow/task/op`,
    { taskOpId, op, reason: reason },
    { appPrefix: true }
  );
};

/**
 *
 * @param {import('./types').IProcessParams} params
 * @returns
 */
export const todoList = (params) => {
  return request
    .get("/kesplus_workflow/pending/current/todo/page", {
      params,
      appPrefix: true,
    })
    .then((res) => {
      return {
        ...(res || {}),
        content: res?.content?.map((item) => {
          return {
            ...item,
            taskType: 0,
          };
        }),
      };
    });
};

export const delegationPage = (params) => {
  return request.get("/kesplus_workflow/settingDelegation/page", { params });
};

export const doneList = (params) => {
  return request
    .get(`/kesplus_workflow/pending/current/done/page`, {
      params,
      appPrefix: true,
    })
    .then((res) => {
      return {
        ...(res || {}),
        content: res?.content?.map((item) => {
          return {
            ...item,
            taskType: 1,
          };
        }),
      };
    });
};

export const launchList = (params) => {
  return request
    .get(`/kesplus_workflow/starter/page`, {
      params,
      appPrefix: true,
    })
    .then((data) => {
      data.content =
        data.content?.map((item) => {
          const btn = item.btn;
          item.buttons = [];
          if (btn) {
            const buttonsObj = JSON.parse(btn.value);
            Object.keys(buttonsObj).forEach((key) => {
              item.buttons.push(buttonsObj[key]);
            });
          }
          return item;
        }) || [];
      return data;
    });
};

export const processOperation = (params) => {
  return request.post(`/kesplus_workflow/process/op`, params, {
    appPrefix: true,
  });
};

export const processList = () => {
  return request.get("/kesplus_workflow/modeler/simple/page", {
    params: {
      pageSize: 99999
    }
  })
}
export const opsList = (params) => {
  return request
    .get(`/kesplus_workflow/ops/page`, {
      params,
      appPrefix: true,
    })
    .then((data) => {
      data.content =
        data.content?.map((item) => {
          const btn = item.btn;
          item.buttons = [];
          if (btn) {
            const buttonsObj = JSON.parse(btn.value);
            Object.keys(buttonsObj).forEach((key) => {
              item.buttons.push(buttonsObj[key]);
            });
          }
          return item;
        }) || [];
      return data;
    });
};
