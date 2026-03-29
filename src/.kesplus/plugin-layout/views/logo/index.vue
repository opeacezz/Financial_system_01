<template>
  <div v-if="setShowLogo" class="layout-logo">
    <img :src="icon" class="layout-logo-medium-img" />
    <span>{{ globalModel.name }}</span>
  </div>
  <div v-else class="layout-logo-size">
    <img :src="icon" class="layout-logo-size-img" />
  </div>
</template>
<script setup>
import { computed, watch } from "vue";
import { useLocalStorage } from "@vueuse/core";
import { useLayoutStore } from "../store";
import { initialState } from "@@/initialState";

defineOptions({
  name: "LayoutLogo",
});
const globalModel = initialState
const icon = useLocalStorage(`icon-${globalModel.appInfo.id}`, "");
watch(
  () => [globalModel.icon],
  () => {
    if (globalModel.icon && icon.value != globalModel.icon) {
      icon.value = globalModel.icon;
    }
  },
  {
    immediate: true,
  }
);

const { config: themeConfig } = useLayoutStore();
const setShowLogo = computed(() => {
  const { isCollapse, layout } = themeConfig.value;
  return (
    !isCollapse || layout === "classic" || document.body.clientWidth < 1000
  );
});
</script>
<style lang="scss">
.layout-logo {
  width: var(--layout-aside-pc-220, 220px);
  height: var(--page-header-height);
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--page-header-text-color);
  background-color: var(--page-header-primary-color, var(--el-bg-color));
  font-size: 16px;
  animation: logoAnimation 0.3s ease-in-out;

  span {
    white-space: nowrap;
    display: inline-block;
  }

  &:hover {
    span {
      color: var(--page-header-text-color-lighter);
    }
  }

  &-medium-img {
    width: 20px;
    margin-right: 5px;
  }
}

.layout-logo-size {
  width: 100%;
  height: var(--page-header-height);
  display: flex;
  cursor: pointer;
  animation: logoAnimation 0.3s ease-in-out;

  &-img {
    width: 20px;
    margin: auto;
  }

  &:hover {
    img {
      animation: logoAnimation 0.3s ease-in-out;
    }
  }
}
</style>
