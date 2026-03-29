<script setup>
import { defineRouteMeta, useRoute } from "@kesplus/kesplus";
import {
  provide,
  ref,
  reactive,
  onBeforeUnmount,
  onMounted,
  onBeforeMount,
} from "vue";
import WorkflowProvider from "@@/plugin-workflow/components/workflow-provider.vue";
// import WorkflowWrapper from "@@/plugin-workflow/components/workflow.jsx";
import { WorkflowContext } from "@@/plugin-workflow/components/workflow-context.ts";
import uniqueId from "lodash-es/uniqueId";
import { request } from "@kesplus/kesplus";
import DialogWrapper from "@@/plugin-layout/views/dialog/dialog-wrapper.vue";
import { Dialog } from "@@/plugin-platform/components/dialog/hook";
import { Refresh } from "@element-plus/icons-vue";
defineRouteMeta({
  layout: {
    navigation: null,
  },
});

const {
  query: { params },
} = useRoute();
const dialogOptions = JSON.parse(decodeURIComponent(params)) || {};
Object.assign(dialogOptions, dialogOptions?.workflow || {});
const {
  title,
  formCode,
  disabled,
  workflow,
  props,
  buttons,
  notUse,
  processId,
  taskId,
  taskType,
} = dialogOptions;

window.top.document.title = title;
let runDirtyFlag = true;
if (taskId) {
  request.interceptors.request.use((cfg) => {
    cfg.headers["taskId"] = taskId;
    cfg.headers["taskType"] = taskType;
    return cfg;
  });
}

const formOptions = reactive({});

function defineFormOptions(value) {
  Object.assign(formOptions, value);
}
const formRef = ref();

async function cloaseDialog(action) {
  // 代码手动调用的一定会去触发副作用
  window.top.postMessage("runEffect");
  runDirtyFlag = false;
  if (action === "afterAddUser") {
    return;
  }
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve(window.top.close());
    }, 2000);
  });
}

provide(Symbol.for("k-dialog-context"), {
  buttonList: ref(buttons),
  formRef: formRef,
  defineFormOptions,
  closeDialog: cloaseDialog,
  version: "2",
  defineIsDirty: (fn) => {
    if (disabled) {
      return;
    }
    window.addEventListener("beforeunload", (e) => {
      if (!runDirtyFlag) {
        return;
      }
      if (disabled) {
        return;
      }
      if (fn()) {
        e.preventDefault();
        return "";
      }
    });
  },
  showValidateError: () => {},
  currentClickBtnLabel: ref(),
  dialogOptions: dialogOptions,
  headerId: uniqueId("kes-plus-window-new-"),
});
function reload() {
  runDirtyFlag = false;
  window.location.reload();
}
/**
 * 在组件销毁时关闭弹窗。
 * 不进行数据保存的提醒。
 */
onBeforeUnmount(() => {
  runDirtyFlag = false;
  window.top.close();
});
</script>

<template>
  <div class="h-full">
    <DialogWrapper />
    <Dialog />
    <WorkflowContext
      v-if="formCode"
      :disabled="disabled"
      :process-id="processId"
      :biz-id="props?.id"
      :form-code="formCode"
      :not-use="notUse"
      :on-success="cloaseDialog"
      v-bind="workflow"
    >
      <WorkflowProvider :title="title" />
    </WorkflowContext>
    <WorkflowProvider v-else />
    <!-- 后续整合进销管工具条 -->
    <el-button
      :icon="Refresh"
      title="刷新"
      plain
      circle
      class="fixed top-12px left-12px"
      @click="reload"
    />
  </div>
</template>

<style>
.k-design-block {
  box-shadow: none !important;
}
.kDialogForm {
  height: auto !important;
}
</style>
