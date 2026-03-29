<template>
  <el-container class="layout-container flex-center layout-backtop" :class="{
      'layout-container--with-tags': isTagsview,
    }">
    <LayoutHeader />
    <LayoutMain ref="layoutMainRef" />
    <KFeedback />
  </el-container>
</template>

<script setup name="layoutTransverse">
import { ref, watch, nextTick, onMounted } from "vue";
import KFeedback from "@@/plugin-platform/components/feedback/index.vue";
import { useRoute } from "@kesplus/kesplus";
import { useLayoutStore } from "../store";
import LayoutHeader from "../components/header.vue";
import LayoutMain from "../components/main.vue";
defineOptions({
  name: "LayoutTransverse",
});

// 定义变量内容
const layoutMainRef = ref();
const { config: themeConfig } = useLayoutStore();
const route = useRoute();

// 重置滚动条高度，更新子级 scrollbar
const updateScrollbar = () => {
  if (layoutMainRef.value) {
    layoutMainRef.value.layoutMainScrollbarRef.update();
  }
};
// 重置滚动条高度，由于组件是异步引入的
const initScrollBarHeight = () => {
  nextTick(() => {
    setTimeout(() => {
      updateScrollbar();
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
  () => themeConfig.value.isTagsview,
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
