import { Comment, inject, mergeProps, reactive, ref } from "vue";
import { useTimeoutFn } from "@vueuse/core";
import { withInstall } from "element-plus/es/utils/vue/install.mjs";
import { omit, pick, uniqueId } from "lodash-es";
import KDialog from "./dialog.vue";
import dialog from "./index.vue";

const dialogMap = reactive(new Map());

const dialogStore = ref([]);

/** 打开弹框 */
const addDialog = (options = {}) => {
  const id = uniqueId("dialog");
  const open = () => {
    const mergedOptions = mergeProps(
      { closeOnClickModal: false },
      options,
      options.props,
      {
        visible: false,
        dialogTitle: options.title || options.props.title,
      },
    );
    const keys = Object.keys(KDialog.props);
    const dialogProps = omit(pick(mergedOptions, keys), ["title"]);
    const extendProps = omit(mergedOptions, keys);
    // window.open("/#/window");
    dialogMap.set(id, { dialogProps, extendProps });
  };

  if (options?.openDelay) {
    useTimeoutFn(() => {
      open();
    }, options.openDelay);
  } else {
    open();
  }
  options.uuid = id;
  return options;
};

function getId(indexOrId) {
  const arr = [...dialogMap.keys()];
  if (indexOrId === null || indexOrId === undefined) {
    indexOrId = arr.length - 1;
  }
  if (typeof indexOrId === "number") {
    return arr[indexOrId];
  }
  return indexOrId;
}

/** 关闭弹框 */
const closeDialog = (options, indexOrId, args) => {
  const id = options.uuid || getId(indexOrId);
  dialogMap.delete(id);
  const cb = options.closeCallBack ?? options.props?.closeCallBack;
  // 执行回调
  cb?.({ options, uuid: id, args });
  if (args && args.command === "close") {
    return;
  }
  options.effect?.(args);
};

/**
 * @description 更改弹框自身属性值
 * @param value 属性值
 * @param key 属性，默认`title`
 * @param {string|number} indexOrId 弹框索引（默认`0`，代表只有一个弹框，对于嵌套弹框要改哪个弹框的属性值就把该弹框索引赋给`index`）
 */
const updateDialog = (value, key = "title", indexOrId = 0) => {
  const id = getId(indexOrId);
  const { dialogProps, extendProps } = dialogMap.get(id);
  if (key in dialogProps) {
    dialogProps[key] = value;
  }
  if (key in extendProps) {
    extendProps[key] = value;
  }
};

/** 关闭所有弹框 */
const closeAllDialog = () => {
  dialogMap.clear();
};

/**
 * 千万别忘了在下面这三处引入并注册下，放心注册，不使用`addDialog`调用就不会被挂载
 */
const Dialog = withInstall(dialog);

function useDialogContext() {
  return inject(Symbol.for("k-dialog-context"), {
    ButtonsTemplate: Comment,
    closeDialog: () => { },
    options: {},
    toggleFooter: () => { },
    showValidateError: () => { },
    uid: uniqueId("dialog"),
  });
}

export {
  Dialog,
  dialogMap,
  dialogStore,
  addDialog,
  closeDialog,
  updateDialog,
  closeAllDialog,
  useDialogContext,
};
