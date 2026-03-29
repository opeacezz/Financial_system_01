<!-- eslint-disable vue/require-v-for-key -->
<template>
  <component
    v-bind="$props"
    :is="component === 'el-dialog' ? ElDialog : ElDrawer"
    overflow
    draggable
    :lock-scroll="false"
    :model-value="true"
    :class="component === 'el-dialog' ? 'kesplus-dialog' : 'kesplus-drawer'"
    :size="width"
    :style="styles"
    @closed="handleClose()"
    @opened="eventsCallBack('open')"
    @open-auto-focus="eventsCallBack('openAutoFocus')"
    @close-auto-focus="eventsCallBack('closeAutoFocus')"
  >
    <template #header>
      <div class="flex justify-between p-r-12px line-height-32px">
        <template v-if="options.headerRenderer">
          <Component
            :is="options.headerRenderer()"
            v-if="options.uncache"
          />
          <Component
            :is="options.headerRenderer()"
            v-else
            v-memo="[options.headerRenderer]"
          />
        </template>

        <div v-else class="text-16px font-600">
          {{ props.dialogTitle }}
        </div>
        <div v-if="options.hiddenTopButton">
          <el-space>
            <el-button
              v-if="workflowShow"
              title="流程图"
              plain
              class="!bg-white"
              type="primary"
              @click="
                () => {
                  currentTabName = 'flow';
                }
              "
            >
              流程图
            </el-button>
            <el-button
              v-if="workflowInfo?.isShowAppronal?.value"
              class="!bg-white"
              title="审批记录"
              plain
              type="primary"
              @click="currentTabName = 'flow-log'"
            >
              审批日志
            </el-button>
            <el-button
              v-if="bizLogShow"
              title="业务日志"
              plain
              class="!bg-white"
              type="primary"
              @click="currentTabName = 'biz-log'"
            >
              业务日志
            </el-button>
            <el-button
              v-if="printShow"
              title="打印"
              plain
              class="!bg-white"
              type="primary"
              @click="print"
            >
              打印
            </el-button>
          </el-space>
        </div>
      </div>
    </template>
    <div class="flex-1 k-dialog-body k-dialog-body--bottom">
      <Component
        v-bind="options?.props"
        :is="options.contentRenderer()"
        :is-readonly="true"
        :module-code="options.moduleCode"
        :current-tab-name="currentTabName"
        :dialog-uuid="props.uuid"
        :class="
          options.component === 'el-dialog'
            ? 'kesplus-dialog'
            : 'kesplus-drawer'
        "
        @loaded="showDialog"
        @close="(args) => handleClose(args)"
      />
    </div>
    <template #footer>
      <slot name="footer">
        <div class="flex justify-between w-full !flex-row">
          <div class="ml-6px">
            <el-popover
              v-if="Object.keys(formErrors).length"
              v-model:visible="formErrorPopperRef"
              trigger="click"
              width="300px"
              :persistent="false"
              placement="top-start"
            >
              <template #reference>
                <el-icon
                  class="cursor-pointer"
                  size="24px"
                  color="var(--el-color-error)"
                >
                  <Warning />
                </el-icon>
              </template>
              <el-text size="large" tag="b" type="danger">
                <el-icon><WarningFilled /></el-icon>
                表单校验失败
              </el-text>
              <div class="mt-8px">
                <p v-for="val in Object.values(formErrors)" class="mt-4px">
                  <el-text class="text-12px color-black">
                    {{
                      [val.label, val.message].filter(Boolean).join("：")
                    }}
                  </el-text>
                </p>
              </div>
            </el-popover>
          </div>
          <div>
            <el-button
              v-for="(btn, id) in buttonList"
              v-bind="btn"
              :key="id"
              :loading="
                typeof btn.loading === 'function'
                  ? btn.loading()
                  : unref(btn.loading)
              "
            >
              {{ btn.label }}
            </el-button>
          </div>
        </div>
      </slot>
    </template>
    <!-- footer -->
  </component>
</template>

<script setup>
import { computed, onBeforeMount, provide, reactive, ref, unref } from "vue";
import { isFunction } from "lodash-es";
import { ElDialog, ElDrawer } from "element-plus";

import { useProcessStore } from "@kesplus/workflow";
import { closeDialog, dialogMap } from "./hook";

// import WorkflowProvider from "./workflow";

const props = defineProps({
  ...ElDialog.props,
  dialogTitle: { type: String, default: "" },
  component: { type: String, default: "el-drawer" },
  middle: { type: Boolean, default: false },
  visible: { type: Boolean, default: true },
  uuid: { type: String },
});
const currentTabName = ref("form");
const dialogVisible = ref(false);
const options = dialogMap.get(props.uuid)?.extendProps || {};

function print() {
  options.printRef?.print();
}
const workflowInfo = useProcessStore();
const buttonList = computed(() => {
  const { footerButtons: bizButtons } = options;
  let bizButtnRender = (bizButtons || []).map((item) => {
    const { btnClick, ...reset } = item;
    return {
      ...reset,
      onClick: () => wrapLoading(btnClick, item),
    };
  });
  // 业务按钮不存在，不在流程的情况下降级默认按钮
  if (!bizButtnRender.length && !options.notUse && !options.formCode) {
    bizButtnRender = [
      {
        label: "取消",
        type: "info",
        onClick: () => {
          const callback = new Promise((ok, fail) => {
            const done = (result) => {
              if (result === false) {
                // eslint-disable-next-line prefer-promise-reject-errors
                return fail();
              }
              closeDialog(options, props.uuid, { command: "cancel" });
              ok(true);
            };
            if (options?.beforeCancel && isFunction(options?.beforeCancel)) {
              options.beforeCancel(done, { options, uuid: props.uuid });
            } else {
              done();
            }
          });
          const timeout = new Promise((ok) => {
            setTimeout(ok, 5000);
          });
          return Promise.race([callback, timeout]);
        },
      },
      {
        label: "确定",
        type: "primary",
        onClick: () => {
          const callback = new Promise((ok, fail) => {
            const done = (result) => {
              if (result === false) {
                // eslint-disable-next-line prefer-promise-reject-errors
                return fail();
              }
              closeDialog(options, props.uuid, { command: "sure" });
              ok(true);
            };
            if (options?.beforeSure && isFunction(options?.beforeSure)) {
              options.beforeSure(done, { options, uuid: props.uuid });
            } else {
              done();
            }
          });
          const timeout = new Promise((ok) => {
            setTimeout(ok, 5000);
          });
          return Promise.race([callback, timeout]);
        },
      },
    ];
  }

  if (!options.formCode) {
    return bizButtnRender;
  }

  if (options.notUse) {
    return [
      {
        label: "关闭",
        id: "close",
        onClick: () => handleClose(),
      },
    ].concat(bizButtnRender);
  }
  const { mainButton, btnClick, isStartEvent, formReadOnly }
    = workflowInfo || {};
  const processButtons = [];

  if (unref(mainButton)) {
    processButtons.push({
      id: unref(mainButton).id,
      type: "primary",
      label: unref(mainButton).alias || unref(mainButton).label,
      onClick: () => wrapLoading(btnClick, unref(mainButton)),
    });
  }

  if (unref(isStartEvent)) {
    return bizButtnRender.concat(processButtons);
  }
  if (unref(formReadOnly)) {
    return [
      {
        label: "关闭",
        id: "close",
        onClick: () => handleClose(),
      },
    ];
  }
  if (!unref(processButtons)?.length) {
    return [
      {
        label: "关闭",
        id: "close",
        onClick: () => handleClose(),
      },
    ];
  }
  return processButtons;
});

const workflowShow = computed(() => {
  return options.formCode;
});

const bizLogShow = computed(() => {
  return options.moduleCode && options.logs && options.id;
});

const printShow = computed(() => {
  return options.printable;
});

const styles = reactive({
  right: undefined,
});
const formErrors = ref({});
const formErrorPopperRef = ref(true);
function showValidateError(errorObject) {
  formErrors.value = errorObject;
  formErrorPopperRef.value = true;
}

const currentClickBtnLabel = ref("");

provide(Symbol.for("k-dialog-context"), {
  buttonList,
  currentTabName,
  closeDialog: (...args) => {
    closeDialog(options, props.uuid, ...args);
  },
  showValidateError,
  width: props.width,
  options,
  currentClickBtnLabel,
});

// const title = computed(() => {
//   if (!options.formCode) {
//     return props.title;
//   }
//   if (!workflowInfo.workflow.processId) {
//     return props.title;
//   }
//   return workflowInfo.workflow.title;
// });

function eventsCallBack(event) {
  if (options?.[event] && isFunction(options?.[event])) {
    return options?.[event]({ options, uuid: props.uuid });
  }
}
function showDialog() {
  dialogVisible.value = true;
}

function handleClose(args = { command: "close" }) {
  closeDialog(options, props.uuid, args);
  // 回调options.close
  eventsCallBack("close");
}

const loading = ref(false);
async function wrapLoading(func, args) {
  try {
    currentClickBtnLabel.value = args?.label || "操作";
    loading.value = true;
    await func(args);
  } catch (error) {
    console.error(error);
  } finally {
    currentClickBtnLabel.value = "";
    loading.value = false;
  }
}

onBeforeMount(() => {
  if (props.middle === false) {
    return;
  }
  if (props.component !== "el-dialog") {
    return;
  }
  const drawer = document.querySelectorAll(".kesplus-drawer");
  if (!drawer.length) {
    styles.right = undefined;
    return;
  }
  drawer.forEach((node) => {
    const dialogWidth = props.width;
    const drawerWith = node.clientWidth;
    const right = `calc((${drawerWith}px - ${dialogWidth})/2)`;
    styles.right = right;
  });
});
</script>
