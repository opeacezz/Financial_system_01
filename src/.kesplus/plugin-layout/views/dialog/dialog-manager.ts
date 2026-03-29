/* eslint-disable ts/ban-ts-comment */
import { computed, mergeProps, reactive, unref } from "vue";
import omit from "lodash-es/omit";
import uniqueId from "lodash-es/uniqueId";
import pick from "lodash-es/pick";
import { ElDialog } from "element-plus";
import { useWindowSize } from "@vueuse/core";
// @ts-expect-error
import { getRouter } from "@kesplus/kesplus";

type DialogProps = InstanceType<typeof ElDialog>["$props"]["props"];

// **Dialog 选项**
type DialogOptions = DialogProps & {
  title: string;
  mode: "drawer" | "dialog" | "window";
  component: string;
  workflow?: Record<string, any>;
  props?: Record<string, any>;
  /**
   * 值是true时不调用工作流计算
   */
  notUse?: boolean;
  /**
   * 生成唯一的winId需要添加的字符串，目前是根据 `component,options?.props?.id, options.formCode` 生成的。其实可以考虑把title加上，怕影响现有功能，就先这样吧
   * @warning 仅限mode为window时有用
   */
  winIdAppendKey?: string;
  disabled?: boolean;
  whenRunEffect?: "never" | "always" | "changed";
  formCode?: string; // 需要加载流程信息
  dialogId?: string; // 记录唯一标识
  processId?: string; // 流程 ID（可能初始为空）
  buttons?: Array<{ text: string; action: string; type?: string }>; // 传入的按钮列表
  effect?: () => void;
  id?: string;
};
const windows: { id: string; win: Window | null }[] = [];
// **全局 Dialog 列表**
const dialogs = reactive<DialogOptions[]>([]);

// **抽屉（Drawer）策略**
class DrawerStrategy {
  async open(options: DialogOptions) {
    const dialogId = uniqueId("dialog-");
    const modulePath = options.component;
    const defaultOption = {
      dialogId,
      title: options.title,
      mode: "drawer" as any,
      component: modulePath,
      formCode: options.formCode,
      processId: options.processId,
      data: null, // 用于存储表单详情
      buttons: options.buttons || [],
      effect: options.effect,
      props: {
        id: options.id,
      },
    };
    const mergedOptions = mergeProps(
      { closeOnClickModal: false, width: "61.8%" },
      omit(options, ["id"]),
      {
        visible: false,
      },
    );
    const keys = Object.keys(ElDialog.props);
    const dialogProps = pick(mergedOptions, keys);
    const extendProps = omit(mergedOptions, keys);

    Object.assign(defaultOption, omit(options, ["component"]), {
      dialogProps,
      extendProps,
    });
    dialogs.push(defaultOption);
  }

  close(id: string) {
    const index = dialogs.findIndex((d) => d.dialogId === id);
    if (index !== -1) {
      dialogs[index].effect?.();
      dialogs.splice(index, 1);
    }
  }
}

class WindowStrategy {
  async open(options: DialogOptions & { newWindow?: boolean }) {
    const dialogId = uniqueId("dialog-");
    const router = getRouter();
    const modulePath = options.component;
    const newWindow = options.newWindow;
    const defaultOption: Record<string, any> = {
      dialogId,
      title: options.title,
      mode: "drawer",
      component: modulePath,
      formCode: options.formCode,
      processId: options.processId,
      data: null, // 用于存储表单详情
      buttons: options.buttons || [],
      effect: options.effect,
      whenRunEffect: "changed",
      visible: true,
      props: {
        id: options.id,
      },
    };
    const { query } = router.resolve(
      `${window.location.hash.replace("#/", "")}`,
    );
    // 继承当前 params 上面的 workflow 参数配置
    // 没有id则代表新增，需要走业务权限不走表单权限
    if (query.params && options.id) {
      const originParams = JSON.parse(query.params as any);
      if (Reflect.has(originParams, "workflow")) {
        if (!defaultOption.workflow) {
          defaultOption.workflow = {};
        }
        Reflect.set(
          defaultOption.workflow,
          "taskId",
          originParams.workflow.taskId || originParams.workflow.doneTaskId,
        );
        Reflect.set(
          defaultOption.workflow,
          "taskType",
          originParams.workflow.taskType,
        );
      }
    }
    // 赋值参数 omit 没用
    const op = Object.assign(defaultOption, omit(options, ["component"]));
    if (op.workflow) {
      op.workflow.queryTitle = options.title || "";
    }
    const winId = [op.component, options?.props?.id, options.formCode, options.winIdAppendKey]
      .filter(Boolean)
      .join("-");
    const { href, path, query: _query } = router.resolve(
      `/window?params=${encodeURIComponent(JSON.stringify(op))}`,
    );
    const mURL = new URL(location.href);
    router.options.history.base ? mURL.hash = href : mURL.pathname = path, mURL.search = new URLSearchParams(_query as Record<string, string>).toString()
    // 机器人账号特殊处理
    if (newWindow) {
      const newWin = window.open(mURL.toString());
      newWin!.addEventListener("unload", () => {
        op.effect?.();
      });
      return;
    }
    // @ts-expect-error
    if (import.meta.env.BUILD_FLAVOR.includes("mobile")) {
      getRouter().push(
        `/mobile/window?params=${encodeURIComponent(JSON.stringify(op))}`,
      );
      return;
    }
    const { width, height } = useWindowSize();
    const win = window.open(
      "",
      winId,
      `popup=yes,width=${unref(width)},height=${unref(height)},location=no,menubar=no,toolbar=no,centerscreen=yes`,
    );
    win?.document.write(
      `<body style="margin:0;padding:0;height:100vh;width:100vw"><iframe style="width:100vw;height:100vh;border:0px" src="${mURL.toString()}"></body>`,
    );
    windows.push({
      id: dialogId,
      win,
    });
    if (!win) {
      return dialogId;
    }
    if (!op.effect) {
      return dialogId;
    }
    if (op.whenRunEffect === "never") {
      return dialogId;
    }
    if (op.whenRunEffect === "always") {
      win.addEventListener("beforeunload", () => {
        op.effect?.();
      });
      return dialogId;
    }
    if (op.whenRunEffect === "changed") {
      win.addEventListener("message", ({ data }) => {
        if (data === "runEffect") {
          op.effect?.();
        }
      });
      return dialogId;
    }
  }

  close(id: string) {
    const index = windows.findIndex((item) => item.id === id);
    windows[index].win?.close();
    windows.splice(index, 1);
  }
}

/**
 * 策略映射
 */
const strategies = {
  drawer: new DrawerStrategy(),
  dialog: new DrawerStrategy(),
  window: new WindowStrategy(), // 复用 `DrawerStrategy`
};

export const DialogManager = {
  dialogs: computed(() => dialogs.filter((d) => d.mode !== "window")),
  openDialog: (options: DialogOptions) => {
    return strategies.window.open(options);
    // return strategies[options.mode].open(options);
  },
  closeDialog: (id: string) => {
    return strategies.window.close(id);
    // const key = dialogs.find((d) => d.dialogId === id)?.mode ?? "dialog";
    // return strategies[key].close(id);
  },
};
