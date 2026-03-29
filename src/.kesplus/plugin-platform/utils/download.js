import { request } from "@kesplus/kesplus";
import { initialState } from "@@/initialState";

export async function download(id, name) {
  const model = initialState;
  const url = `/file/download?fid=${id}&appCode=${model.appCode}&appId=${model?.appInfo.id}`;
  const res = await request.get(url, {
    appPrefix: false,
    responseInfo: true,
    responseType: "blob",
  });
  const fileName = decodeURIComponent(
    res.headers["content-disposition"].split("filename=").pop()
  );
  const b_url = URL.createObjectURL(res.data);
  const link = globalThis.document.createElement("a");
  link.href = b_url;
  link.download = encodeURIComponent(name || fileName);
  document.body.appendChild(link);
  link.click();
  // 释放资源并移除节点
  URL.revokeObjectURL(b_url);
  document.body.removeChild(link);
}
