import { request } from "@kesplus/kesplus";

export const getModlueSelectOptions = (params) => {
  return request.get("/kesplus/app/modules", {
    appPrefix: true,
    params,
  });
};

export const uploadBugFile = (file, moduleInfo) => {
  const formData = new FormData();
  formData.append("fileName", file.name);
  formData.append("file", file);
  return request.post("/file/upload", formData, {
    headers: {
      "Content-type": "multipart/form-data",
      moduleId: moduleInfo.moduleId,
      moduleCode: moduleInfo.moduleCode,
    },
  });
};

export const saveBugInfo = (data) => {
  return request.post("/kesplus/bugs/add", data, {
    appPrefix: true,
  });
};
