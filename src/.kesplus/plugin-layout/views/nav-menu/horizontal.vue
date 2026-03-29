<template>
  <div class="el-menu-horizontal-warp">
    <el-menu
      router
      :default-active="state.defaultActive"
      background-color="transparent"
      mode="horizontal"
    >
      <template v-for="val in menuLists">
        <el-sub-menu
          v-if="val.children && val.children.length > 0"
          :key="val.url?.toLocaleLowerCase() || val.id"
          :index="val.id"
        >
          <template #title>
            <el-icon :size="14">
              <component :is="val.icon"></component>
            </el-icon>
            <span>{{ val.name }}</span>
          </template>
          <SubItem :chil="val.children" />
        </el-sub-menu>
        <template v-else>
          <el-menu-item
            :key="val.url?.toLocaleLowerCase()"
            :index="val.url"
          >
            <template
              v-if="!val.isLink || (val.isLink && val.isIframe)"
              #title
            >
              <el-icon :size="14">
                <component :is="val.icon"></component>
              </el-icon>
              {{ val.name }}
            </template>
            <template
              v-else
              #title
            >
              <a
                class="w100"
                @click="onALinkClick(val.url?.toLocaleLowerCase())"
              >
                <el-icon :size="14">
                  <component :is="val.icon"></component>
                </el-icon>
                {{ val.name }}
              </a>
            </template>
          </el-menu-item>
        </template>
      </template>
    </el-menu>
  </div>
</template>

<script setup name="navMenuHorizontal">
import { reactive, computed, onBeforeMount } from "vue";
import { useRoute, onBeforeRouteUpdate } from "@kesplus/kesplus";
import { useRoutesList, useLayoutStore } from "../store";
import { emitter as mittBus, handleOpenLink } from "../utils";
import SubItem from "./sub-item.vue";
defineOptions({
  name: "NavMenuHorizontal",
});


// 定义父组件传过来的值
const props = defineProps({
  // 菜单列表
  menuList: {
    type: Array,
    default: () => [],
  },
});

// 定义变量内容
const { routesList } = useRoutesList();
const { config: themeConfig } = useLayoutStore();
const route = useRoute();
const state = reactive({
  defaultActive: "",
});

// 获取父级菜单数据
const menuLists = computed(() => {
  return props.menuList;
});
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
// 设置页面当前路由高亮
const setCurrentRouterHighlight = (currentRoute) => {
  const { path, meta } = currentRoute;
  if (themeConfig.value.layout === "classic") {
    state.defaultActive = `/${path?.split("/")[1]}`;
  } else {
    const pathSplit = meta?.isDynamic
      ? meta.isDynamicPath.split("/")
      : path.split("/");
    if (pathSplit.length >= 4 && meta?.isHide)
      state.defaultActive = pathSplit.splice(0, 3).join("/");
    else state.defaultActive = path;
  }
};
// 打开外部链接
const onALinkClick = (val) => {
  handleOpenLink(val);
};
// 页面加载前
onBeforeMount(() => {
  setCurrentRouterHighlight(route);
});
// 路由更新时
onBeforeRouteUpdate((to) => {
  setCurrentRouterHighlight(to);
  const { layout, isClassicSplitMenu } = themeConfig.value;
  if (layout === "classic" && isClassicSplitMenu) {
    mittBus.emit("setSendClassicChildren", setSendClassicChildren(to.path));
  }
});
</script>

<style scoped lang="scss">
.el-menu-horizontal-warp {
  flex: 1;
  overflow: hidden;
  margin-right: 30px;
  :deep(.el-scrollbar__bar.is-vertical) {
    display: none;
  }
  :deep(a) {
    width: 100%;
  }
  .el-menu.el-menu--horizontal {
    display: flex;
    height: 100%;
    width: 100%;
    box-sizing: border-box;
  }
}
</style>
