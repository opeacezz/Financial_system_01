<template>
  <div class="layout-parent">
    <router-view v-slot="{ Component }">
      <transition
        :name="setTransitionName"
        mode="out-in"
      >
        <div
          v-show="!isIframePage"
          class="contents"
        >
          <keep-alive :include="getKeepAliveNames">
            <component
              :is="Component"
              class="w100"
            />
          </keep-alive>
        </div>
      </transition>
    </router-view>
    <transition
      :name="setTransitionName"
      mode="out-in"
    >
      <div
        v-show="isIframePage"
        class="contents"
      >
        <Iframes
          class="w100"
          :refresh-key="state.iframeRefreshKey"
          :name="setTransitionName"
          :list="state.iframeList"
        />
      </div>
    </transition>
  </div>
</template>

<script setup>
import {
  computed,
  reactive,
  onBeforeMount,
  onUnmounted,
  nextTick,
  watch,
  onMounted,
} from "vue";
import { useRoute, useRouter } from "@kesplus/kesplus";
import { useKeepALiveNames, useLayoutStore } from "../store";
import { emitter as mittBus } from "../utils";
import Iframes from "./iframes.vue";
defineOptions({
  name: "LayoutParentView",
});
// 定义变量内容
const route = useRoute();
const router = useRouter();
const { keepAliveNames, cachedViews } = useKeepALiveNames();
const { config: themeConfig } = useLayoutStore();
const state = reactive({
  refreshRouterViewKey: "", // 非 iframe tagsview 右键菜单刷新时
  iframeRefreshKey: "", // iframe tagsview 右键菜单刷新时
  keepAliveNameList: [],
  iframeList: [],
});

// 设置主界面切换动画
const setTransitionName = computed(() => {
  return themeConfig.value.animation;
});
// 获取组件缓存列表(name值)
const getKeepAliveNames = computed(() => {
  return themeConfig.value.isTagsview
    ? cachedViews.value
    : state.keepAliveNameList;
});
// 设置 iframe 显示/隐藏
const isIframePage = computed(() => {
  return route.meta.isIframe;
});
// 获取 iframe 组件列表(未进行渲染)
const getIframeListRoutes = async () => {
  router.getRoutes().forEach((v) => {
    if (v.meta.isIframe) {
      v.meta.isIframeOpen = false;
      v.meta.loading = true;
      state.iframeList.push({ ...v });
    }
  });
};
const key = ref(0);
// 页面加载前，处理缓存，页面刷新时路由缓存处理
onBeforeMount(() => {
  state.keepAliveNameList = keepAliveNames.value;
  mittBus.on("onTagsViewRefreshRouterView", (fullPath) => {
    state.keepAliveNameList = keepAliveNames.value.filter(
      (name) => route.name !== name
    );
    // state.refreshRouterViewKey = "";
    // state.iframeRefreshKey = "";
    key.value++;
    // nextTick(() => {
    state.refreshRouterViewKey = fullPath;
    state.iframeRefreshKey = fullPath;
    state.keepAliveNameList = keepAliveNames.value;
    // });
  });
});
// 页面加载时
onMounted(() => {
  getIframeListRoutes();
  nextTick(() => {
    setTimeout(() => {
      if (themeConfig.value.isCacheTagsView) {
        const tagsViewArr = sessionStorage.getItem("tagsViewList") || [];
        cachedViews.value = tagsViewArr
          .filter((item) => item.meta?.isKeepAlive)
          .map((item) => item.name);
      }
    }, 0);
  });
});
// 页面卸载时
onUnmounted(() => {
  mittBus.off("onTagsViewRefreshRouterView", () => {});
});
watch(
  () => route.fullPath,
  () => {
    state.refreshRouterViewKey = decodeURI(route.fullPath);
  },
  {
    immediate: true,
  }
);
</script>
