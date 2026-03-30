<template>
  <!-- warning 暂时去掉可能会引起别的布局样式问题 -->
  <!-- :style="{ flex: layoutUserFlexNum }" -->
  <div class="layout-navbars-breadcrumb-user pr15">
    <dark-toggle v-if="false" />
    <locale-view v-if="false" />
    <el-dropdown
      class="ml-15px"
      :show-timeout="70"
      :hide-timeout="50"
      trigger="click"
      @command="onHandleCommandClick"
    >
      <span class="layout-navbars-breadcrumb-user-link">
        <el-avatar
          :src="formatUrl(userInfos.avatarPath)"
          icon="UserFilled"
          class="layout-navbars-breadcrumb-user-link-photo mr5"
        />
        {{ userInfos.realName ? userInfos.realName : "--" }}
        <el-icon class="el-icon--right">
          <component :is="'ArrowDown'" />
        </el-icon>
      </span>
      <template #dropdown>
        <el-dropdown-menu>
          <el-dropdown-item
            command="changeTheme"
            v-if="themeConfig.themes?.length > 1"
          >
            <el-popover
              placement="left"
              ref="themePopoverRef"
            >
              <el-radio-group
                v-model="themeRef"
                @change="$refs.themePopoverRef?.hide"
              >
                <el-radio
                  v-for="theme in themeConfig.themes"
                  :key="theme.value"
                  :value="theme.value"
                >
                  {{ theme.label }}
                </el-radio>
              </el-radio-group>
              <template #reference>
                <el-button link>
                  <el-icon>
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      xmlns:xlink="http://www.w3.org/1999.xlink"
                      preserveAspectRatio="xMidYMid meet"
                      viewBox="0 0 48 48"
                    >
                      <g
                        fill="none"
                        stroke="currentColor"
                        stroke-linecap="round"
                        stroke-linejoin="round"
                        stroke-width="4"
                      >
                        <path
                          d="M37 22v15m-26 0v7h26v-7m-26 0H4V22c0-3 2-6.5 5-9s7-3 7-3l8 8M11 37V22m26 15h7V22c0-3-2-6.5-5-9s-7-3-7-3l-8 8m0 0v9"
                        />
                        <path
                          d="M9 13c3-2.5 7-3 7-3l8 8l8-8s4 .5 7 3l2-4.5L39 4H9L7 8.5L9 13Z"
                        />
                      </g>
                    </svg>
                  </el-icon>
                  主题
                </el-button>
              </template>
            </el-popover>
          </el-dropdown-item>
          <el-dropdown-item command="avatar"> 个人中心 </el-dropdown-item>
          <el-dropdown-item command="message"> 消息中心 </el-dropdown-item>
          <el-dropdown-item
            divided
            command="logout"
          >
            {{ $t("message.user.dropdown5") }}
          </el-dropdown-item>
        </el-dropdown-menu>
      </template>
    </el-dropdown>
  </div>
</template>

<script setup lang="jsx">
import { computed } from "vue";
import {
  useUserInfo,
  LocaleView,
  DarkToggle,
  useRouter,
  logout,
} from "@kesplus/kesplus";
import { useLayoutStore } from "../../store";
import { changePass } from "./hooks";
import { initialState } from "@@/initialState";

const themeRef = inject(Symbol.for("kesplus-theme"), ref("light"));

function formatUrl(id) {
  if (!id) return "";
  if (id.startsWith("http:")) return id;
  if (/\//.test(id)) return id;
  const { id: appId, appCode, baseUrl } = initialState ?? {};
  return `${baseUrl}/file/download?fid=${id}&appId=${appId}&appCode=${appCode}`;
}

defineOptions({
  name: "LayoutBreadcrumbUser",
});
const router = useRouter();
const userInfos = useUserInfo();
function avatar() {
  router.push({ path: "/avatar" });
}
function message() {
  router.push({ path: "/message" });
}
const { config: themeConfig } = useLayoutStore();
// 设置分割样式
const layoutUserFlexNum = computed(() => {
  let num = "";
  const { layout, isClassicSplitMenu } = themeConfig.value;
  const layoutArr = ["defaults", "columns"];
  if (
    layoutArr.includes(layout) ||
    (layout === "classic" && !isClassicSplitMenu)
  )
    num = "1";
  else num = "";
  return num;
});
// 下拉菜单点击时
const onHandleCommandClick = (path) => {
  const commands = { logout, changePass, avatar, message };
  commands[path]?.call();
};
</script>

<style scoped lang="scss">
.layout-navbars-breadcrumb-user {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  &-link {
    height: 100%;
    display: flex;
    align-items: center;
    white-space: nowrap;
    &-photo {
      width: 25px;
      height: 25px;
      border-radius: 100%;
    }
  }
  &-icon {
    padding: 0 10px;
    cursor: pointer;
    color: var(--kesplus-bg-topBarColor);
    height: 50px;
    line-height: 50px;
    display: flex;
    align-items: center;
    &:hover {
      background: var(--kesplus-color-user-hover);
      i {
        display: inline-block;
        animation: logoAnimation 0.3s ease-in-out;
      }
    }
  }
  :deep(.el-dropdown) {
    color: var(--kesplus-bg-topBarColor);
  }
  :deep(.el-badge) {
    height: 40px;
    line-height: 40px;
    display: flex;
    align-items: center;
  }
  :deep(.el-badge__content.is-fixed) {
    top: 12px;
  }
}
</style>
