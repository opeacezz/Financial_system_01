<template>
  <el-config-provider
    :locale="elLocaleRef"
    :size="sizeRef"
  >
    <component :is="layouts[layout]" />
    <Dialog />
    <DialogWrapper />
  </el-config-provider>
</template>

<script setup>
import { onBeforeMount, onUnmounted, computed, watch, ref } from "vue";
import { useLayoutStore } from "./store";
import { emitter as mittBus } from "./utils";
import { useRoute, locale } from "@kesplus/kesplus";
import DialogWrapper from "./dialog/dialog-wrapper.vue";
import { Dialog } from "@@/plugin-platform/components/dialog/hook";
import zhCn from "element-plus/dist/locale/zh-cn.mjs";
import en from "element-plus/dist/locale/en.mjs";
import RouterView from "./page.vue";
import defaults from "./main/defaults.vue";
import classic from "./main/classic.vue";
import transverse from "./main/transverse.vue";
const router = useRoute();
defineOptions({
  name: "AppLayout",
});
// 引入组件
const layouts = {
  defaults,
  classic,
  transverse,
  RouterView,
};
// 定义变量内容
const { config: themeConfig } = useLayoutStore();

// 窗口大小改变时(适配移动端)
const onLayoutResize = () => {
  if (!localStorage.getItem("oldLayout"))
    localStorage.setItem("oldLayout", themeConfig.value.layout);
  const clientWidth = document.body.clientWidth;
  if (clientWidth < 1000) {
    themeConfig.value.isCollapse = false;
    mittBus.emit("layoutMobileResize", {
      layout: "defaults",
      clientWidth,
    });
  } else {
    mittBus.emit("layoutMobileResize", {
      layout: localStorage.getItem("oldLayout")
        ? localStorage.getItem("oldLayout")
        : themeConfig.value.layout,
      clientWidth,
    });
  }
};
// 页面加载前
onBeforeMount(() => {
  onLayoutResize();
  window.addEventListener("resize", onLayoutResize);
});
// 页面卸载时
onUnmounted(() => {
  window.removeEventListener("resize", onLayoutResize);
  mittBus.off("layoutMobileResize", handleClientWidthResize);
});
const layout = computed(() => {
  if (router.meta?.layout?.navigation === null) {
    return "RouterView";
  }
  return themeConfig.value.layout;
});
/* 组件大小 */

const sizeRef = ref(themeConfig.value.size ?? "default");
function handleClientWidthResize({ clientWidth }) {
  if (clientWidth < 760) {
    sizeRef.value = "small";
    return;
  }
  sizeRef.value = themeConfig.value.size;
}
mittBus.on("layoutMobileResize", handleClientWidthResize);
/* i18n */
const elLocaleRef = ref(zhCn);
watch(
  () => locale.getLocale(),
  (value) => {
    if (value === "zh-CN") {
      elLocaleRef.value = zhCn;
    } else {
      elLocaleRef.value = en;
    }
  }
);
</script>
