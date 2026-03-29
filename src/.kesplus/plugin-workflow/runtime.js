import "@kesplus/workflow/dist/style.css";
import "./style/index.scss";
import { i18n } from "@kesplus/kesplus";
import { useProcessDesigner, processEn, processZh } from "@kesplus/workflow";
/**
 *
 * @param {Object} param
 * @param {import('vue').App} param.app
 */
export function onAppCreated({ app }) {
  app.use(useProcessDesigner);
  const i18nGlobal = i18n.global;
  i18nGlobal.setLocaleMessage("zh-CN", {
    ...i18nGlobal.getLocaleMessage("zh-CN"),
    ...processZh,
  });
  i18nGlobal.setLocaleMessage("zh-US", {
    ...i18nGlobal.getLocaleMessage("zh-US"),
    ...processEn,
  });
}

export function modifyRoute(memo) {
  const { base, routes } = memo;
  const root = routes.find((route) => route.path === base);
  root.children ??= [];
  root.children.push(
    {
      path: "/workflowdelegation",
      component: () => import("@@/plugin-workflow/pages/workflowdelegation/index.vue"),
      meta: {
        title: "代理配置",
        icon: "Grid",
      },
    },
    {
      path: "/workflowops",
      component: () => import("@@/plugin-workflow/pages/workflowops/index.vue"),
      meta: {
        title: "流程运维",
        icon: "Money",
      },
    },
    {
      path: "/workflowdesign",
      component: () => import("@@/plugin-workflow/pages/index.vue"),
      meta: {
        title: "流程建模",
        icon: "Histogram",
      },
    },
    {
      path: "/workflowdone",
      component: () => import("@@/plugin-workflow/pages/finished/finished.vue"),
      meta: {
        title: "我的已办",
        icon: "FolderChecked",
      },
    },
    {
      path: "/workflowlaunch",
      component: () => import("@@/plugin-workflow/pages/launch/launch.vue"),
      meta: {
        title: "我的申请",
        icon: "Stopwatch",
      },
    },
    {
      path: "/workflowtodo",
      component: () => import("@@/plugin-workflow/pages/todo/todo.vue"),
      meta: {
        title: "我的待办",
        icon: "Folder",
      },
    },
    {
      path: "/workflowreview",
      component: () => import("@@/plugin-workflow/pages/review/review.vue"),
      meta: {
        title: "我的待阅",
        icon: "Message",
      },
    },
    {
      path: "/workflowread",
      component: () => import("@@/plugin-workflow/pages/read/read.vue"),
      meta: {
        title: "我的已阅",
        icon: "MessageBox",
      },
    },
    {
      path: "/workflowdefinition",
      component: () => import("@@/plugin-workflow/pages/construction.vue"),
      meta: {
        title: "流程定义",
        icon: "Discount",
      },
    },
    {
      path: "/workflowcopyto",
      component: () => import("@@/plugin-workflow/pages/construction.vue"),
      meta: {
        title: "抄送给我",
        icon: "Promotion",
      },
    },
    {
      path: "/workflowentrust",
      component: () => import("@@/plugin-workflow/pages/construction.vue"),
      meta: {
        title: "流程委托",
        icon: "UserFilled",
      },
    },
    {
      path: "/workflowmonitor",
      component: () => import("@@/plugin-workflow/pages/construction.vue"),
      meta: {
        title: "流程监控",
        icon: "DataAnalysis",
      },
    }
  );
  return memo;
}
