<template>
  <el-container
    direction="horizontal"
    class="layout-container"
    :class="{
      'layout-container--with-tags':  themeConfig.isTagsview,
      'layout-container--with-footer': themeConfig.isFooter,
    }"
  >
    <LayoutAside />
    <el-container
      direction="vertical"
      class="layout-container-view"
    >
      <LayoutHeader />
      <LayoutMain />
      <LayoutFooter v-if="themeConfig.isFooter" />
      <KFeedback />
      <!-- <FloatTool /> -->

    </el-container>
  </el-container>
</template>

<script setup>
import KFeedback from "@@/plugin-platform/components/feedback/index.vue";
import LayoutAside from "../components/aside.vue";
import LayoutHeader from "../components/header.vue";
import LayoutMain from "../components/main.vue";
import LayoutFooter from "../footer/index.vue";
import FloatTool from "@@/plugin-platform/components/float-tools/index.vue";
import { useLayoutStore } from "../store";

defineOptions({
  name: "LayoutDefaults",
});

const { config: themeConfig } = useLayoutStore();

</script>
