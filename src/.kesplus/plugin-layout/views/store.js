import { createGlobalState } from "@vueuse/core";
import { plugin, ApplyPluginsType } from "@@/core/coreExports";
import { ref, computed, unref, isRef, triggerRef, watch } from "vue";
import getConfig from "../helpers/getConfig";
import fillMenu from "../helpers/fillMenu";
import { useUserInfo } from "@kesplus/kesplus";
import { getRoutes } from "@@/core/routes/routes";
import { initialState } from "@@/initialState";

const layoutMap = new Map();
layoutMap.set("1", "defaults");
layoutMap.set("2", "classic");
layoutMap.set("3", "transverse");
export const useLayoutStore = createGlobalState(() => {
  const config = ref({
    ...getConfig(),
    layout: layoutMap.get(String(initialState.layout)) || "defaults",
  });

  const userInfo = useUserInfo();
  const menus = computed(() => {
    const res =
      typeof config.value.menus === "function"
        ? config.value.menus()
        : config.value.menus;
    const total = Array.prototype.concat(
      isRef(res) ? res.value : res,
      userInfo.value.menus
    );
    return plugin.applyPlugins({
      key: "onBeforeMenuMount",
      type: ApplyPluginsType.modify,
      initialValue: total,
      args: { total },
    });
  });

  let routes = getRoutes();

  // 把路由的 meta 合并到 menu 配置中
  const filledMenuRef = computed(() => fillMenu(unref(menus) ?? [], routes));

  const localeShared = plugin.getShared("locale");

  const refreshRoutes = () => {
    routes = getRoutes();
  };

  return {
    config,
    routes,
    menus,
    filledMenuRef,
    localeShared,
    refreshRoutes,
  };
});
export const useTagsViewRoutes = createGlobalState(() => {
  const tagsViewRoutes = ref([]);
  const isTagsViewCurrenFull = ref(false);
  const setTagsViewRoutes = (data) => {
    tagsViewRoutes.value = data;
  };
  const setCurrenFullscreen = (bool) => {
    isTagsViewCurrenFull.value = bool;
  };
  return {
    tagsViewRoutes,
    isTagsViewCurrenFull,
    setTagsViewRoutes,
    setCurrenFullscreen,
  };
});

export const useKeepALiveNames = createGlobalState(() => {
  const keepAliveNames = ref([]);
  const cachedViews = ref([]);
  const setCacheKeepAlive = (data) => {
    keepAliveNames.value = data || [];
  };
  const addCachedView = (view) => {
    if (view.meta.isKeepAlive) cachedViews.value?.push(view.name);
  };
  const delCachedView = (view) => {
    const index = cachedViews.value.indexOf(view.name);
    index > -1 && cachedViews.value.splice(index, 1);
  };
  const delOthersCachedViews = (view) => {
    if (view.meta.isKeepAlive) cachedViews.value = [view.name];
    else cachedViews.value = [];
  };
  const delAllCachedViews = () => {
    cachedViews.value = [];
  };
  return {
    keepAliveNames,
    cachedViews,
    setCacheKeepAlive,
    addCachedView,
    delCachedView,
    delOthersCachedViews,
    delAllCachedViews,
  };
});
export const useRoutesList = createGlobalState(() => {
  const routesList = ref([]);
  const isColumnsMenuHover = ref(false);
  const isColumnsNavHover = ref([]);
  const setRoutesList = (data) => {
    routesList.value = data;
  };
  const setColumnsMenuHover = (bool) => {
    isColumnsMenuHover.value = bool;
  };
  const setColumnsNavHover = (bool) => {
    isColumnsNavHover.value = bool;
  };
  return {
    routesList,
    isColumnsMenuHover,
    isColumnsNavHover,
    setRoutesList,
    setColumnsMenuHover,
    setColumnsNavHover,
  };
});
