<template>
  <div class="h100">
    <el-aside
      class="layout-aside"
      :class="setCollapseStyle"
    >
      <Logo v-if="setShowLogo" />
      <el-scrollbar
        ref="layoutAsideScrollbarRef"
        class="flex-auto aside"
        @mouseenter="onAsideEnterLeave(true)"
        @mouseleave="onAsideEnterLeave(false)"
      >
        <Vertical :menu-list="state.menuList" />
      </el-scrollbar>
    </el-aside>
  </div>
</template>
<script setup>
import { reactive, computed, watch, onBeforeMount, ref, nextTick } from "vue";
import { useLayoutStore } from "../store";
import { emitter as mittBus } from "../utils";
import Logo from "../logo/index.vue";
import Vertical from "../nav-menu/vertical.vue";
defineOptions({
  name: "LayoutAside",
});
const layoutAsideScrollbarRef = ref();
const { config: themeConfig, menus } = useLayoutStore();
const state = reactive({
  menuList: [],
  clientWidth: 0,
});

// 设置菜单展开/收起时的宽度
const setCollapseStyle = computed(() => {
  const { layout, isCollapse, menuBar } = themeConfig.value;
  const asideBrTheme = ["#FFFFFF", "#FFF", "#fff", "#ffffff"];
  const asideBrColor = asideBrTheme.includes(menuBar)
    ? "layout-el-aside-br-color"
    : "";
  // 判断是否是手机端
  if (state.clientWidth <= 1000) {
    if (isCollapse) {
      document.body.setAttribute("class", "el-popup-parent--hidden");
      const asideEle = document.querySelector(".layout-container");
      const modeDivs = document.createElement("div");
      modeDivs.setAttribute("class", "layout-aside-mobile-mode");
      nextTick(() => {
        asideEle.appendChild(modeDivs);
      });
      modeDivs.addEventListener("click", closeLayoutAsideMobileMode);
      return [asideBrColor, "layout-aside-mobile", "layout-aside-mobile-open"];
    } else {
      // 关闭弹窗
      closeLayoutAsideMobileMode();
      return [asideBrColor, "layout-aside-mobile", "layout-aside-mobile-close"];
    }
  } else {
    if (layout === "columns" || layout === "classic") {
      // 分栏布局、经典布局，菜单收起时宽度给 1px，防止切换动画消失
      if (isCollapse) return [asideBrColor, "layout-aside-pc-1"];
      else return [asideBrColor, "layout-aside-pc-220"];
    } else {
      // 其它布局给 64px
      if (isCollapse) return [asideBrColor, "layout-aside-pc-64"];
      else return [asideBrColor, "layout-aside-pc-220"];
    }
  }
});
// 设置显示/隐藏 logo
const setShowLogo = computed(() => {
  const { layout, isShowLogo } = themeConfig.value;
  return (
    (isShowLogo && layout === "defaults") ||
    (isShowLogo && layout === "columns")
  );
});
// 关闭移动端蒙版
const closeLayoutAsideMobileMode = () => {
  const el = document.querySelector(".layout-aside-mobile-mode");
  el?.setAttribute("style", "animation: error-img-two 0.3s");
  setTimeout(() => {
    el?.parentNode?.removeChild(el);
  }, 300);
  const clientWidth = document.body.clientWidth;
  if (clientWidth < 1000) themeConfig.value.isCollapse = false;
  document.body.setAttribute("class", "");
};
// 设置/过滤路由（非静态路由/是否显示在菜单中）
const setFilterRoutes = () => {
  if (themeConfig.value.layout === "columns") return false;
  state.menuList = menus.value;
};
// 设置菜单导航是否固定（移动端）
const initMenuFixed = (clientWidth) => {
  state.clientWidth = clientWidth;
};
// 鼠标移入、移出
const onAsideEnterLeave = (bool) => {
  const { layout } = themeConfig.value;
  if (layout !== "columns") return false;
  if (!bool) mittBus.emit("restoreDefault");
};
// 页面加载前
onBeforeMount(() => {
  initMenuFixed(document.body.clientWidth);
  setFilterRoutes();
  // 此界面不需要取消监听(mittBus.off('setSendColumnsChildren))
  // 因为切换布局时有的监听需要使用，取消了监听，某些操作将不生效
  mittBus.on("setSendColumnsChildren", (res) => {
    state.menuList = res.children;
  });
  // 开启经典布局分割菜单时，设置菜单数据
  mittBus.on("setSendClassicChildren", (res) => {
    const { layout, isClassicSplitMenu } = themeConfig.value;
    if (layout === "classic" && isClassicSplitMenu) {
      // 经典布局分割菜单只要一项子级时，收起左侧导航菜单
      res.children.length <= 1
        ? (themeConfig.value.isCollapse = true)
        : (themeConfig.value.isCollapse = false);
      state.menuList = res.children || [];
    }
  });
  // 开启经典布局分割菜单时，重新处理菜单数据
  mittBus.on("getBreadcrumbIndexSetFilterRoutes", () => {
    setFilterRoutes();
  });
  // 监听窗口大小改变时(适配移动端)
  mittBus.on("layoutMobileResize", (res) => {
    initMenuFixed(res.clientWidth);
    closeLayoutAsideMobileMode();
  });
});
// 监听 themeConfig 配置文件的变化，更新菜单 el-scrollbar 的高度
watch(
  () => [
    themeConfig.value.isShowLogoChange,
    themeConfig.value.isShowLogo,
    themeConfig.value.layout,
    themeConfig.value.isClassicSplitMenu,
  ],
  ([isShowLogoChange, isShowLogo, layout, isClassicSplitMenu]) => {
    if (isShowLogoChange !== isShowLogo) {
      if (layoutAsideScrollbarRef.value) layoutAsideScrollbarRef.value.update();
    }
    if (layout === "classic" && isClassicSplitMenu) return false;
  }
);
// watch(() => menus.value, setFilterRoutes, {
//   deep: true,
// });
</script>
<style>
.layout-aside-mobile-open {
  background-color: var(--el-bg-color);
}
</style>
