<template>
  <el-container class="layout-container" :class="{
      'layout-container--with-tags': themeConfig.isTagsview,
    }">
    <ColumnsAside />
    <el-container class="layout-columns-warp layout-container-view h100">
      <LayoutAside />
      <el-scrollbar
        ref="layoutScrollbarRef"
        class="layout-backtop"
      >
        <LayoutHeader />
        <LayoutMain ref="layoutMainRef" />
        <KFeedback />
      </el-scrollbar>
    </el-container>
  </el-container>
</template>

<script setup name="layoutColumns">
import { watch, onMounted, nextTick, ref } from "vue";
import KFeedback from "@@/plugin-platform/components/feedback/index.vue";
import { useRoute } from "@kesplus/kesplus";
import { useLayoutStore } from "../store";
import ColumnsAside from "../components/columns-aside.vue";
import LayoutAside from "../components/aside.vue";
import LayoutHeader from "../components/header.vue";
import LayoutMain from "../components/main.vue";
defineOptions({
  name: "LayoutColumns",
});

// 定义变量内容
const layoutScrollbarRef = ref();
const layoutMainRef = ref();
const route = useRoute();
const { config: themeConfig } = useLayoutStore();

// 重置滚动条高度
const updateScrollbar = () => {
  // 更新父级 scrollbar
  layoutScrollbarRef.value?.update();
  // 更新子级 scrollbar
  layoutMainRef.value && layoutMainRef.value.layoutMainScrollbarRef.update();
};
// 重置滚动条高度，由于组件是异步引入的
const initScrollBarHeight = () => {
  nextTick(() => {
    setTimeout(() => {
      updateScrollbar();
      if (layoutScrollbarRef.value) {
        layoutScrollbarRef.value.wrapRef.scrollTop = 0;
      }
      if (layoutMainRef.value) {
        layoutMainRef.value.layoutMainScrollbarRef.wrapRef.scrollTop = 0;
      }
    }, 500);
  });
};
// 页面加载时
onMounted(() => {
  initScrollBarHeight();
});
// 监听路由的变化，切换界面时，滚动条置顶
watch(
  () => route.path,
  () => {
    initScrollBarHeight();
  }
);
// 监听 themeConfig 配置文件的变化，更新菜单 el-scrollbar 的高度
watch(
  () => [themeConfig.value.isTagsview, themeConfig.value.isFixedHeader],
  () => {
    nextTick(() => {
      updateScrollbar();
    });
  },
  {
    deep: true,
  }
);
</script>
