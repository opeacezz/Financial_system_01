<template>
  <el-main id="k-layout-main" class="layout-main">
    <LayoutParentView class="min-w-[1000px]" />
  </el-main>
</template>

<script setup name="layoutMain">
import { ref } from "vue";
import LayoutParentView from "../router-view/parent.vue";

defineOptions({
  name: "LayoutMain",
});

// 定义变量内容
const layoutMainScrollbarRef = ref();

// 暴露变量
defineExpose({
  layoutMainScrollbarRef,
});
</script>
