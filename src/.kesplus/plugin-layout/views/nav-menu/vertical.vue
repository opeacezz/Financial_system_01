<template>
  <el-menu
    router
    :default-active="state.defaultActive"
    :collapse="state.isCollapse"
    :unique-opened="getThemeConfig.isUniqueOpened"
    :collapse-transition="false"
  >
    <template v-for="val in menuLists">
      <el-sub-menu
        v-if="val.children && val.children.length > 0"
        :key="val.url?.toLocaleLowerCase() || val.id"
        :index="val.id"
        :title="val.name"
      >
        <template #title>
          <el-icon :size="14">
            <component
              :is="val.icon === 'img_round_1.png' ? 'Folder' : val.icon"
            ></component>
          </el-icon>
          <span>{{ val.name }}</span>
        </template>
        <SubItem :chil="val.children" />
      </el-sub-menu>

      <template v-else>
        <el-menu-item
          :key="val.url?.toLocaleLowerCase()"
          :index="val.url?.toLocaleLowerCase()"
        >
          <template #title>
            <span>{{ val.name }}</span>
          </template>
          <el-icon :size="14">
            <component
              :is="val.icon === 'img_round_1.png' ? 'Folder' : val.icon"
            ></component>
          </el-icon>
        </el-menu-item>
      </template>
    </template>
  </el-menu>
</template>

<script setup>
import { reactive, computed, onMounted, watch, unref } from "vue";
import { useRoute, onBeforeRouteUpdate } from "@kesplus/kesplus";
import { useLayoutStore } from "../store";
import SubItem from "./sub-item.vue";
defineOptions({
  name: "NavMenuVertical",
});
// import other from '/@/utils/other';

// 引入组件

// 定义父组件传过来的值
const props = defineProps({
  // 菜单列表
  menuList: {
    type: Array,
    default: () => [],
  },
});

// 定义变量内容
const { config: themeConfig } = useLayoutStore();
const route = useRoute();
const state = reactive({
  defaultActive: route.meta.isDynamic ? route.meta.isDynamicPath : route.path,
  isCollapse: false,
});

// 获取父级菜单数据
const menuLists = computed(() => {
  return props.menuList || [];
});
// 获取布局配置信息
const getThemeConfig = computed(() => {
  return themeConfig.value;
});
// 菜单高亮（详情时，父级高亮）
const setParentHighlight = (currentRoute) => {
  const { path, meta } = currentRoute;
  const pathSplit = meta?.isDynamic
    ? meta.isDynamicPath.split("/")
    : path.split("/");
  if (pathSplit.length >= 4 && meta?.isHide)
    return pathSplit.splice(0, 3).join("/");
  else return path;
};
// 页面加载时
onMounted(() => {
  state.defaultActive = setParentHighlight(route);
});
// 路由更新时
onBeforeRouteUpdate((to) => {
  state.defaultActive = setParentHighlight(to);
  const clientWidth = document.body.clientWidth;
  if (clientWidth < 1000) themeConfig.value.isCollapse = false;
});
// 设置菜单的收起/展开
watch(
  () => themeConfig.value.isCollapse,
  (isCollapse) => {
    document.body.clientWidth <= 1000
      ? (state.isCollapse = false)
      : (state.isCollapse = isCollapse);
  },
  {
    immediate: true,
  }
);
</script>
