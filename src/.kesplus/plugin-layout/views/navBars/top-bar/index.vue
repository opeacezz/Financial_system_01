<template>
  <div class="layout-navbars-breadcrumb-index">
    <Logo v-if="setIsShowLogo" />
    <Breadcrumb />
    <Horizontal v-if="isLayoutTransverse" :menu-list="state.menuList" />
    <div class="layout-navbars-breadcrumb-message">
      <Msg></Msg>
    </div>
    <User />
  </div>
</template>

<script setup name="layoutBreadcrumbIndex">
import { computed, reactive, onMounted, onUnmounted } from "vue";
import { useRoute } from "@kesplus/kesplus";
import { useRoutesList, useLayoutStore } from "../../store";
import { emitter as mittBus } from "../../utils";
import { cloneDeep } from "lodash-es";
import Breadcrumb from "./breadcrumb.vue";
import User from "./user.vue";
import Logo from "../../logo/index.vue";
import Horizontal from "../../nav-menu/horizontal.vue";
import Msg from "./message.vue";
defineOptions({
  name: "LayoutBreadcrumbIndex",
});

// 定义变量内容
const { config: themeConfig, menus } = useLayoutStore();
const { routesList } = useRoutesList();
const route = useRoute();
const state = reactive({
  menuList: menus.value,
});

// 设置 logo 显示/隐藏
const setIsShowLogo = computed(() => {
  const { isShowLogo, layout } = themeConfig.value;
  return (
    (isShowLogo && layout === "classic") ||
    (isShowLogo && layout === "transverse")
  );
});
// 设置是否显示横向导航菜单
const isLayoutTransverse = computed(() => {
  const { layout, isClassicSplitMenu } = themeConfig.value;
  return (
    layout === "transverse" || (isClassicSplitMenu && layout === "classic")
  );
});
// 设置/过滤路由（非静态路由/是否显示在菜单中）
const setFilterRoutes = () => {
  const { layout, isClassicSplitMenu } = themeConfig.value;
  if (layout === "classic" && isClassicSplitMenu) {
    state.menuList = delClassicChildren(menus.value);
    const resData = setSendClassicChildren(route.path);
    mittBus.emit("setSendClassicChildren", resData);
  } else {
    state.menuList = menus.value;
  }
};

// 设置了分割菜单时，删除底下 children
const delClassicChildren = (arr) => {
  const clonedArr = cloneDeep(arr);
  clonedArr.map((v) => {
    if (v.children) delete v.children;
  });
  return clonedArr;
};
// 路由过滤递归函数
const filterRoutesFun = (arr) => {
  return arr
    .filter((item) => !item.meta?.isHide)
    .map((item) => {
      item = Object.assign({}, item);
      if (item.children) item.children = filterRoutesFun(item.children);
      return item;
    });
};
// 传送当前子级数据到菜单中
const setSendClassicChildren = (path) => {
  const currentPathSplit = path.split("/");
  const currentData = { children: [] };
  filterRoutesFun(routesList.value).map((v, k) => {
    if (v.path === `/${currentPathSplit[1]}`) {
      v.k = k;
      currentData.item = { ...v };
      currentData.children = [{ ...v }];
      if (v.children) currentData.children = v.children;
    }
  });
  return currentData;
};

// 页面加载时
onMounted(async () => {
  setFilterRoutes();

  mittBus.on("getBreadcrumbIndexSetFilterRoutes", () => {
    setFilterRoutes();
  });
});
// 页面卸载时
onUnmounted(() => {
  mittBus.off("getBreadcrumbIndexSetFilterRoutes", () => { });
});
</script>

<style lang="scss">
.layout-navbars-breadcrumb-index {
  height: var(--page-header-height);
  color: var(--page-header-text-color);
  --el-text-color-regular: var(--page-header-text-color);
  display: flex;
  align-items: center;
  background: var(--page-header-primary-color, var(--el-bg-color));
  border-bottom: 1px solid var(--page-header-primary-color-darker-3, var(--el-border-color-light, #ebeef5));
  padding-left: var(--el-form-padding);
}

.layout-navbars-breadcrumb-user-link {
  cursor: pointer;
}

.layout-navbars-breadcrumb-index {
  color: var(--page-header-text-color);
}

.layout-navbars-breadcrumb-message {
  z-index: 999;
  font-size: 16px;
  display: flex;
  align-items: center;
  width: 36px;
  height: 36px;
  border-radius: 50%;
  transition: all 0.2s;
  margin-right: var(--page-padding-lr);

  .el-badge {
    display: flex;
  }
}
</style>
