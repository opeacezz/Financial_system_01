<template>
  <div class="layout-navbars-container">
    <BreadcrumbIndex />
    <TagsView v-if="setShowTagsView" />
  </div>
</template>

<script setup name="layoutNavBars">
import { computed } from "vue";
import { useLayoutStore } from "../store";
import BreadcrumbIndex from "./top-bar/index.vue";
import TagsView from "./tags-view/tagsView.vue";
defineOptions({
  name: "LayoutHeader",
});
// 定义变量内容
const { config: themeConfig } = useLayoutStore();

// 是否显示 tagsView
const setShowTagsView = computed(() => {
  const { layout, isTagsview } = themeConfig.value;
  return layout !== "classic" && isTagsview;
});
</script>

