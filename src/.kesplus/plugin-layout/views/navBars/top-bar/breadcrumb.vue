<template>
  <div v-if="isShowBreadcrumb" class="layout-navbars-breadcrumb">
    <el-icon :size="18" class="layout-navbars-breadcrumb-icon" @click="onThemeConfigChange">
      <component :is="themeConfig.isCollapse ? 'Expand' : 'Fold'"></component>
    </el-icon>
    <el-breadcrumb class="layout-navbars-breadcrumb-hide">
      <transition-group name="breadcrumb">
        <el-breadcrumb-item v-for="v in breadcrumbList.slice(0, -1)" :key="v.id">
          <a @click.prevent="onBreadcrumbClick(v)">
            {{ v.meta.title }}
          </a>
        </el-breadcrumb-item>
        <el-breadcrumb-item key="breadcurbfirst">
          <span class="layout-navbars-breadcrumb-span">
            <div>
              {{
                breadcrumbList.at(-1)?.route?.meta?.title ??
                breadcrumbList.at(-1)?.meta?.title ??
                "工作台"
              }}
            </div>
          </span>
        </el-breadcrumb-item>
      </transition-group>
    </el-breadcrumb>
  </div>
</template>

<script setup name="layoutBreadcrumb">
import { computed } from "vue";
import { useRoute, useRouter, useUserInfo } from "@kesplus/kesplus";
import { useLayoutStore } from "../../store";
import { kebabCase, cloneDeep } from "lodash-es";
defineOptions({
  name: "LayoutBreadcrumb",
});
const { config: themeConfig } = useLayoutStore();

const route = useRoute();
const router = useRouter();
const userInfo = useUserInfo();

// 动态设置经典、横向布局不显示
const isShowBreadcrumb = computed(() => {
  const { layout, isBreadcrumb } = themeConfig.value;
  if (layout === "classic" || layout === "transverse") return false;
  else return !!isBreadcrumb;
});

// 面包屑点击时
const onBreadcrumbClick = (v) => {
  router.push(v.route);
};

// 展开/收起左侧菜单点击
const onThemeConfigChange = () => {
  themeConfig.value.isCollapse = !themeConfig.value.isCollapse;
};

const systemConfigedRoute = computed(() => {
  const result = {};
  function flatTree(menus, result, parent) {
    if (!menus) return;
    menus.forEach((menu) => {
      const url = menu.url ?? "/".concat(kebabCase(menu.moduleCode));
      let route = router.resolve(url);
      // 向上赋值
      if (
        route.matched.filter((route) => route.path !== "/:pathMatch(.*)")
          .length > 0
      ) {
        let temp = parent;
        while (temp) {
          temp.route ??= route;
          temp = temp.parent;
        }
      } else {
        route = void 0;
      }
      // 构造菜单结构
      menu = {
        ...menu,
        parent,
        meta: {
          title: menu.name,
          url: url,
        },
        route,
      };
      // 映射url结构
      result["".concat(url).toLowerCase()] = menu;
      flatTree(menu.children, result, menu);
    });
  }
  flatTree(cloneDeep(userInfo.value.menus), result);
  return result;
});

const breadcrumbList = computed(() => {
  let item = systemConfigedRoute.value["".concat(route.path).toLowerCase()];
  const cb = [];
  while (item) {
    cb.unshift(item);
    item = item.parent;
  }
  if (cb.length > 0) return cb;
  else return [{ route: router.resolve(route.path) }];
});
</script>

<style scoped lang="scss">
.layout-navbars-breadcrumb {
  flex: 1;
  height: inherit;
  display: flex;
  align-items: center;

  .layout-navbars-breadcrumb-icon {
    cursor: pointer;
    font-size: 18px;
    color: var(--kesplus-bg-topBarColor);
    height: 100%;
    width: 40px;
    opacity: 0.8;

    &:hover {
      opacity: 1;
    }
  }

  .layout-navbars-breadcrumb-span {
    display: flex;
    opacity: 0.7;
    color: var(--kesplus-bg-topBarColor);
  }

  .layout-navbars-breadcrumb-iconfont {
    font-size: 14px;
    margin-right: 5px;
  }

  :deep(.el-breadcrumb__separator) {
    opacity: 0.7;
    color: var(--kesplus-bg-topBarColor);
  }

  :deep(.el-breadcrumb__inner a, .el-breadcrumb__inner.is-link) {
    font-weight: unset !important;
    color: var(--kesplus-bg-topBarColor);

    &:hover {
      color: var(--page-header-text-color, var(--el-color-primary)) !important;
    }
  }
}
</style>
