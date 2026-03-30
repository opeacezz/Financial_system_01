import { useComponents, useMobileComponents } from "./core";
import Print from "./utils/print/index";

/**
 *
 * @param {Object} params
 * @param {import('vue').App} params.app
 */
export async function onAppCreated({ app }) {
  app.use(useComponents);
  app.use(useMobileComponents);
  app.use(Print);
}

export function defineAccessConfig(memo) {
  memo.ignoreAccess = (memo.ignoreAccess || []).concat(["/avatar", "/message"]);
  return memo;
}

export function modifyRoute(memo) {
  const { base, routes } = memo;
  const root = routes.find((route) => route.path === base);
  root.children ??= [];
  root.children.push(
    {
      path: "/message",
      component: () =>
        import("@@/plugin-platform/pages/message/self-message/index.vue"),
      meta: {
        title: "我的消息",
        icon: "Files",
      },
    },
    {
      path: "/system/message/template",
      component: () =>
        import("@@/plugin-platform/pages/message/template/index.vue"),
      meta: {
        title: "模板管理",
        icon: "Files",
      },
    },
    {
      path: "/system/message/register",
      component: () => import("@@/plugin-platform/pages/message/msg/index.vue"),
      meta: {
        title: "消息注册",
        icon: "Flag",
      },
    },
    {
      path: "/system/config/sso",
      component: () => import("@@/plugin-platform/pages/sso/index.vue"),
      meta: {
        title: "LDAP配置",
        icon: "Coordinate",
      },
    },
    {
      path: "/system/config/audit",
      component: () => import("@@/plugin-platform/pages/audit/index.vue"),
      meta: {
        title: "审计日志配置",
        icon: "Coordinate",
      },
    },
    {
      path: "/system/user",
      component: () => import("@@/plugin-platform/pages/user/index.vue"),
      meta: {
        title: "用户管理",
        icon: "User",
      },
    },
    {
      path: "/system/dept",
      component: () => import("@@/plugin-platform/pages/dept/index.vue"),
      meta: {
        title: "组织管理",
        icon: "Ship",
      },
    },
    {
      path: "/system/role",
      component: () => import("@@/plugin-platform/pages/role/index.vue"),
      meta: {
        title: "角色管理",
        icon: "UserFilled",
      },
    },
    {
      path: "/system/job",
      component: () => import("@@/plugin-platform/pages/job/index.vue"),
      meta: {
        title: "岗位管理",
        icon: "Place",
      },
    },
    {
      path: "/system/config/serialNumber",
      component: () => import("@@/plugin-platform/pages/serial/index.vue"),
      meta: {
        title: "流水号配置",
        icon: "Operation",
      },
    },
    {
      path: "/sys/dict",
      component: () => import("@@/plugin-platform/pages/dict/index.vue"),
      meta: {
        title: "字典配置",
        icon: "List",
      },
    },
    {
      path: "/system/integration",
      component: () => import("@@/plugin-platform/pages/integration/index.vue"),
      meta: {
        title: "系统集成",
        icon: "Link",
      },
    },
    {
      path: "/avatar",
      component: () => import("@@/plugin-platform/pages/avatar/index.vue"),
      meta: {
        title: "个人中心",
        icon: "avatar",
      },
    }
  );
  routes.push({
    path: "/window",
    component: () => import("@@/plugin-platform/pages/window/index.vue"),
    meta: {
      title: "新窗口",
      icon: "avatar",
      anonymous: true,
      layout: {
        navigation: null,
      },
    },
  });
  return memo;
}
