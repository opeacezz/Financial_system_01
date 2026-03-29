import { watch } from "vue";
import { setAccess } from "@@/plugin-access/core";
import { request } from "@kesplus/kesplus";
import { createGlobalState, useLocalStorage } from "@vueuse/core";
import treeTool from "tree-tool";

export const useUserInfo = createGlobalState(() => {
  const userInfo = useLocalStorage("userInfo", {
    menus: [],
    permission: [],
    roles: "",
    realName: "",
    // token: "",
    // refreshToken: "",
    // tokenCreateTime: 0
  });
  watch(
    () => userInfo.value.permission,
    (val) => {
      if (val) {
        setAccess(val);
      }
    },
    {
      immediate: true,
    }
  );
  return userInfo;
});

export const getApiUserInfo = async () => {
  const userInfo = useUserInfo();

  if (!userInfo.value.token) {
    throw new Error("未登录");
  }
  // 如果是在新窗口中打开的，直接取缓存。
  if (window.top !== window) {
    return userInfo.value;
  }

  const menusRequest = request.get("/system/menu/owner/tree", {
    params: { timespan: Date.now().toString() },
    appPrefix: true,
  });

  const permissionRequest = request.get("/system/operation/owner/list", {
    params: { timespan: Date.now().toString() },
    appPrefix: true,
  });

  let [menus, permission] = await Promise.all([
    menusRequest,
    permissionRequest,
  ]);
  menus = menus.filter((menu) => Boolean(menu.children));

  const pageIds =
    treeTool.toList(menus || []).map((i) => {
      i.isLink = i.outerLink;
      if (i.isLink) i.isIframe = false;
      return i.url?.toLowerCase?.();
    }) ?? [];
  const accessIds = [...pageIds, ...permission].filter(Boolean);

  Object.assign(userInfo.value, {
    menus: menus || [],
    permission: accessIds,
  });
  return userInfo.value;
};
