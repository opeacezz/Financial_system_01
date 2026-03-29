import { request } from "@kesplus/kesplus";

const crudRoot = "/system/dictionary";

export const addApi = (params) => {
  return request.post(crudRoot, params, {
    appPrefix: true,
    withoutModuleCode: true,
  });
};

export const updateApi = (params) => {
  return request.put(crudRoot, params, {
    appPrefix: true,
    withoutModuleCode: true,
  });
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

// export const pageApi = (params: IDictionaryQueryform) => {
//   return request.get<
//     IDictionaryQueryform,
//     { totalElements: number; content: IDictionary[] }
//   >(crudRoot.concat("/tree"), { params, appPrefix: true });
// };

export const pageApi = (params) => {
  return request.get(crudRoot.concat("/page"), { params, appPrefix: true });
};

export const queryDictTree = (queryForm) => {
  return request.get(crudRoot.concat("/search/tree"), {
    params: queryForm,
    appPrefix: true,
  })
};

// 下载导入模板
export const downloadTemplate = () => {
  return request.get("/dictionary/download/template", {
    responseType: "arraybuffer",
    appPrefix: false,
  });
};

// 导入字典数据
export const importDic = (file) => {
  const formData = new FormData();
  formData.append("fileName", file.name);
  formData.append("file", file);
  return request.post("/dictionary/import", formData, {
    headers: {
      "Content-type": "multipart/form-data",
    },
    appPrefix: false,
  });
};
/**
 * 获取字典对应的描述
 * @param code 字典code
 * @param val 字典值
 * @returns
 */
export const queryDescription = (code, val) => {
  // if (!code || !val) return Promise.resolve("");
  return request.get(crudRoot.concat("/name"), {
    params: { code, val },
    appPrefix: true,
    ignoreError: true,
  });
};

export const queryDictParent = (code) => {
  return request.get("/system/dictionary/list/parent", {
    params: { code },
    appPrefix: true,
  });
};
export const getDictionaryByCode = (code) => {
  return request.get(crudRoot.concat(`/list/parent`), {
    params: {
      code,
    },
    appPrefix: true,
  });
};
export const getDicPathById = (id) => {
  return request.get("/system/dictionary/path/tree", {
    params: {
      id,
    },
    appPrefix: true,
  });
};
