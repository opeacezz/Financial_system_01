<!-- eslint-disable vue/require-default-prop -->
<script lang="ts" setup>
import { useProcessStore } from "@kesplus/workflow/store";
// @ts-ignore
import OpinionDialog from "@kesplus/workflow/opinion-dialog";
// @ts-ignore
import OpinionContent from "@kesplus/workflow/opinion-content";
// @ts-ignore
import ConfigDialog from "@kesplus/workflow/config-dialog";
import { WorkflowAppronal, WorkflowPreview } from "@kesplus/workflow";

import { KBusinessLog } from "@@/plugin-platform/components/k-business-log/index.js";

import omit from "lodash-es/omit";
import isEmpty from "lodash-es/isEmpty";
import {
  ElAside,
  ElContainer,
  ElFooter,
  ElHeader,
  ElMain,
  ElSkeleton,
  ElSkeletonItem,
} from "element-plus";
import type { Ref } from "vue";
import {
  computed,
  defineAsyncComponent,
  inject,
  nextTick,
  onMounted,
  onScopeDispose,
  provide,
  ref,
  shallowRef,
  unref,
  useTemplateRef,
  watch,
} from "vue";
import { debounce } from "lodash-es";
import Workflow from "./workflow.svg";
import AA from "@/icons/financial-manage.svg?component";

defineOptions({
  inheritAttrs: false,
});
const models = import.meta.glob("/src/views/*/*/*.vue");
const popoverErrorShow = ref(false);
const {
  buttonsWithoutMain,
  workflow,
  mainButton,
  userNextTask,
  operationButtonChange,
  isStartEvent,
  processId,
  processDefId,
  isShowOpinion,
  isShowAppronal,
  loading,
} = useProcessStore() || {
  workflow: { processInstanceId: ref(""), formCode: "", title: "" },
};
const errors = shallowRef([]);
const workflowPreviewShow = ref(false);
const alsideShow = ref(true);
const formRef = ref();
const dataReady = ref(false);
const {
  buttonList,
  currentClickBtnLabel,
  headerId,
  dialogOptions,
  closeDialog,
} = inject<{
  buttonList: Ref<{ text: string; action: "string" }[]>;
  headerId: string;
  currentClickBtnLabel: Ref<string>;
  dialogOptions: Record<string, any>;
  closeDialog: () => void;
}>(Symbol.for("k-dialog-context"), {
  buttonList: ref([]),
  currentClickBtnLabel: ref(""),
  headerId: "",
  dialogOptions: {},
  closeDialog: () => {},
});

provide(Symbol.for("k-window-workflow-provier"), {
  onDataReady: (val) => {
    dataReady.value = val;
  },
  showValidateError: (args) => {
    errors.value = args;
    if (!isEmpty(args)) {
      popoverErrorShow.value = true;
    }
  },
  toggleWorkflow,
  workflowLoading: loading,
});

const FormComponent = defineAsyncComponent({
  loader: () => {
    return models[dialogOptions.component]();
  },
});
const loadingId = ref("");

function buttonWrap(btn) {
  async function onClick() {
    if (unref(loadingId)) {
      return;
    }
    if (Reflect.has(unref(formRef.value), btn.action)) {
      loadingId.value = btn.action;
      currentClickBtnLabel.value = btn.text;
      try {
        const result = await formRef.value[btn.action](btn?.args);
        if (btn.action === "submit") {
          await closeDialog();
        }
        return result;
      } catch (err) {
        console.error(err);
      } finally {
        loadingId.value = "";
      }
    } else if (import.meta.env.DEV) {
      console.error("未定义的action");
    }
  }
  return {
    onClick,
    ...omit(btn, ["text", "action"]),
  };
}

function workflowButtonWrap(key, label, action, ...args) {
  function onClick() {
    if (unref(loadingId.value)) {
      return;
    }
    currentClickBtnLabel.value = label;
    loadingId.value = key;
    return action(...args).finally(() => {
      loadingId.value = "";
    });
  }
  return {
    onClick,
  };
}
const alsideWith = computed(() => {
  if (unref(alsideShow)) {
    return 324;
  }
  return 42;
});

const showFormButton = computed(() => {
  if (dialogOptions.notUse) {
    return !isEmpty(unref(buttonList));
  }
  if (dialogOptions.formCode) {
    return false;
  }
  return !isEmpty(unref(buttonList));
});
const forceDisplayWorkflowInfo = ref(false);

const showAuditLog = ref(false);
const showAuditLogButtonShow = computed(() => {
  return false;
  return !isEmpty(
    dialogOptions.log && dialogOptions.props?.id && dialogOptions.moduleCode
  );
});
const showWorkflowInfo = computed(() => {
  if (isEmpty(dialogOptions.formCode)) {
    return false;
  }

  return true;
});
const displayWorkflowInfo = computed(() => {
  if (!dialogOptions.formCode) {
    return false;
  }
  if (!unref(processDefId) && !unref(processId)) {
    return false;
  }
  const bizId = dialogOptions.props?.id || workflow.bizId;

  if (unref(forceDisplayWorkflowInfo)) {
    if (!isEmpty(bizId)) {
      return /^[0-9a-f]{32}$/i.test(bizId);
    }
    return true;
  }
  if (dialogOptions.notUse) {
    return false;
  }
  return unref(showWorkflowInfo);
});

const displayWorkflowAppronal = computed(() => {
  const bizId = dialogOptions.props?.id || workflow.bizId;
  if (!bizId) {
    return false;
  }
  if (
    /^[0-9a-fA-F]{32}$/.test(bizId) &&
    isEmpty(unref(workflow.processInstanceId))
  ) {
    return false;
  }
  if (!dialogOptions.formCode) {
    return false;
  }
  if (unref(forceDisplayWorkflowInfo)) {
    return true;
  }

  if (dialogOptions.notUse) {
    return false;
  }
  return unref(showWorkflowInfo);
});

const useConfigDialog = computed(() => {
  if (dialogOptions.notUse) {
    return false;
  }
  if (!dialogOptions.formCode) {
    return false;
  }
  return true;
});

const containerRef = useTemplateRef("container");
// 动态缩短tabs标题长度
const activeTabObserver = new MutationObserver((e) => {
  const targets = Array.from(e).map((e) => e.target) as HTMLElement[];
  const activeTab = targets.find((target) =>
    target.classList.contains("el-tabs__active-bar")
  );
  if (!activeTab) return;
  if (activeTab.style.transform.includes("scaleX")) return;
  activeTab.style.transform += " scaleX(0.3)";
});
// 动态添加分割线
const blockObserver = new MutationObserver(
  debounce(() => {
    if (!containerRef.value) {
      return;
    }
    const childrenList = Array.from(
      containerRef.value!.$el.querySelectorAll(".k-design-block")
    ) as HTMLElement[];
    childrenList.forEach((e: HTMLElement, index) => {
      const { height } = e.getBoundingClientRect();
      if (
        height !== 0 &&
        // 已经加过的不加
        !e.classList.contains("k-design-block--seperator") &&
        // 最后一个不加
        ![childrenList.length - 1].includes(index) &&
        // 不为子集
        !e.querySelector(".k-design-block")
      ) {
        e.classList.add("k-design-block--seperator");
        const blockContent = e.querySelector(".k-design-block-content") || e;
        const child = Array.from(blockContent?.children ?? []).at(-1);
        // 看最后一个元素是否包含 el-form-item, 如果不包含大概率是 50
        if (!child?.querySelector?.(".el-form-item")) {
          e.classList.add("k-design-block--seperator__larger");
        }
      }
    });
  }, 0)
);

const dispose = watch(containerRef, (val) => {
  if (!val) return;
  dispose();
  activeTabObserver.observe(val.$el, {
    subtree: true,
    attributes: true,
    attributeFilter: ["style"],
  });
  blockObserver.observe(val.$el, {
    subtree: true,
    attributes: true,
    attributeFilter: ["style"],
  });
  onScopeDispose(() => {
    activeTabObserver.disconnect();
    blockObserver.disconnect();
  });
});

// function adjustViewport() {
//   const targetWidth = 1716; // 目标视口宽度
//   const scale = Math.min(window.innerWidth / targetWidth, 1); // 计算缩放比例
//   const meta =
//     document.querySelector('meta[name="viewport"]') ||
//     document.createElement("meta");
//   meta.setAttribute("name", "viewport");
//   meta.setAttribute(
//     "content",
//     "width=1716, initial-scale=1.0, user-scalable=no",
//   );
//   // 设置 viewport 标签
//   document.querySelector('meta[name="viewport"]').content =
//     `width=${targetWidth}, initial-scale=${scale}, user-scalable=no`;
// }
// // 初始加载时调整
// adjustViewport();
const scrollbarRef = useTemplateRef("scrollBar");
const maxContentHeight = ref(window.innerHeight);
function scrollToError(error) {
  const { $el } = error;
  // 如果元素处于可见tab
  if ($el.offsetParent !== null) {
    // eslint-disable-next-line ts/ban-ts-comment
    // @ts-expect-error
    scrollbarRef.value.scrollTo(
      {
        top: $el.offsetTop - Math.floor(maxContentHeight.value * 0.39),
        left: $el.offsetLeft,
        behavior: "smooth",
      },
      50
    );
    // scrollbarRef.value?.setScrollTop($el.offsetTop);
  } else {
    const paneId = $el
      .closest(".el-tab-pane")
      ?.getAttribute("id")
      .replace("pane-", "");
    const pane = document.querySelector(`#tab-${paneId}`);
    if ($el.offsetParent == null) {
      // eslint-disable-next-line ts/ban-ts-comment
      // @ts-expect-error
      pane.click();
      // @ts-expect-error
      scrollbarRef.value!.scrollTo(
        {
          top: $el.offsetTop - Math.floor(maxContentHeight.value * 0.39),
          left: $el.offsetLeft,
          behavior: "smooth",
        },
        50
      );
    } else {
      // eslint-disable-next-line ts/ban-ts-comment
      // @ts-expect-error
      scrollbarRef.value!.scrollTo(
        {
          top: $el.offsetTop - Math.floor(maxContentHeight.value * 0.39),
          left: $el.offsetLeft,
          behavior: "smooth",
        },
        50
      );
    }
  }
}

function toggleWorkflow(display?: boolean) {
  if (display === undefined) {
    forceDisplayWorkflowInfo.value = !unref(forceDisplayWorkflowInfo);
  } else {
    forceDisplayWorkflowInfo.value = Boolean(display);
  }
}
const container = ref();

function resizer() {
  const containerEl = container.value.$el;
  const content = containerEl.querySelector(".kesplus-form-content-main");
  let containerElWidth = containerEl.offsetWidth - 35;
  if (unref(alsideShow)) {
    containerElWidth = containerElWidth - unref(alsideWith);
  } else {
    containerElWidth = containerElWidth - 42;
  }
  if (content.offsetWidth > containerElWidth) {
    let scale = containerElWidth / content.offsetWidth;
    if (scale < 0.7) {
      scale = 0.7;
    }
    maxContentHeight.value = Math.floor(window.innerHeight / scale);
    content.style.transform = `scale(${scale})`;
    content.style.transformOrigin = `left top`;
  } else {
    maxContentHeight.value = Math.floor(window.innerHeight);
    content.style.transform = `scale(1)`;
    content.style.transformOrigin = `left top`;
  }
  scrollbarRef.value.update();
}
const resizeHandler = debounce(resizer, 0);

onMounted(() => {
  window.addEventListener("resize", resizeHandler);
});

watch(
  alsideShow,
  () => {
    nextTick(() => {
      resizeHandler();
    });
  },
  {
    immediate: true,
  }
);
</script>

<template>
  <ElContainer
    id="kesplus-form-content"
    ref="container"
    style="background-color: var(--el-bg-color-page)"
    class="w-full flex-row!"
    direction="horizontal"
  >
    <ConfigDialog v-if="useConfigDialog" />
    <ElContainer class="flex-1 content-center items-start !block">
      <div
        class="w-full m-r-0 kesplus-form-content-main overflow-auto"
        :style="{ height: `${maxContentHeight}px` }"
        :class="showFormButton ? 'p-b-54px' : 'p-b-0'"
      >
        <el-scrollbar
          ref="scrollBar"
          :max-height="maxContentHeight"
        >
          <ElHeader
            style="height: fit-content; background: var(--el-bg-color-page)"
            class="w-full p-b-20px! px-30px! mt-20px"
          >
            <div class="flex items-center header-container !gap-0">
              <slot><AA class="h-50px w-50px mr-20px" /></slot>
              <div class="flex-1 break-all overflow-hidden">
                <div class="flex justify-between">
                  <el-text
                    tag="span"
                    class="!font-size-24px !line-height-34px font-500"
                  >
                    {{ unref(workflow.title) || dialogOptions.title }}
                  </el-text>
                </div>
                <div class="p-t-10px flex justify-between">
                  <div
                    v-if="!dataReady"
                    class="w-full"
                  >
                    <ElSkeleton
                      class="w-100%"
                      :rows="1"
                      animated
                    >
                      <template #template>
                        <ElSkeletonItem
                          class="!w-33% !h-16px"
                          variant="text"
                        />
                      </template>
                    </ElSkeleton>
                  </div>
                  <div class="w-full">
                    <div :id="headerId" />
                    <div :id="`${headerId}-extra`" />
                  </div>
                </div>
              </div>
              <div class="self-end">
                <el-button
                  v-if="displayWorkflowInfo"
                  class="!px-10px !py-4px"
                  title="查看流程图"
                  @click="workflowPreviewShow = true"
                >
                  <Workflow
                    viewBox="0 0 19 17"
                    class="mr-2px"
                  />
                  流程图
                </el-button>
                <el-button
                  v-if="dialogOptions.props.printable"
                  :loading="loadingId === 'print'"
                  v-bind="
                    buttonWrap({
                      text: '打印',
                      action: 'print',
                    })
                  "
                >
                  <i
                    class="i-kp-print?bg text-18px w-18px h-18px cursor-pointer inline-block"
                  />
                  打印
                </el-button>
                <el-button
                  v-if="showAuditLogButtonShow"
                  @click="showAuditLog = true"
                >
                  <i
                    class="i-kp-logs?bg text-18px w-18px h-18px mr-4px cursor-pointer inline-block"
                  />
                  业务日志
                </el-button>
              </div>
            </div>
          </ElHeader>
          <div class="form-container">
            <Suspense>
              <FormComponent
                ref="formRef"
                v-bind="dialogOptions.props || {}"
              />
              <template #fallback>
                <ElSkeleton
                  :count="2"
                  style="width: 100%"
                >
                  <template #template>
                    <ElSkeletonItem
                      variant="p"
                      class="m-b-12px"
                    />
                    <ElSkeletonItem
                      variant="p"
                      class="m-b-12px"
                    />
                    <ElSkeletonItem
                      variant="p"
                      class="m-b-12px"
                      style="width: 50%"
                    />
                    <ElSkeletonItem
                      variant="image"
                      style="width: 100%; height: 350px"
                    />
                  </template>
                </ElSkeleton>
              </template>
            </Suspense>
          </div>
          <WorkflowAppronal
            v-if="displayWorkflowAppronal"
            class="w-full bg-surface p-12px"
            :process-id="unref(workflow.processInstanceId) || unref(processId)"
            :biz-id="workflow.bizId || dialogOptions.props.id"
          />
          <ElDrawer
            v-if="workflowPreviewShow"
            v-model="workflowPreviewShow"
            title="流程图"
            size="90%"
            append-to-body
          >
            <WorkflowPreview
              v-if="workflowPreviewShow"
              :process-id="
                unref(workflow.processInstanceId) || unref(processId)
              "
              :process-def-id="unref(processDefId)"
            />
          </ElDrawer>
          <ElDrawer
            v-model="showAuditLog"
            title="业务日志"
            append-to-body
            size="90%"
          >
            <KBusinessLog
              v-if="showAuditLog"
              v-bind="dialogOptions.props"
              :moduleCode="dialogOptions.moduleCode"
            />
          </ElDrawer>
        </el-scrollbar>
      </div>

      <ElFooter
        v-if="showFormButton"
        height="54px"
        class="w-full fixed bottom-0 left-0 z-9999 p-l-20px p-r-30px! p-t-12px p-b-12px flex bg-surface content-center justify-end items-center b-t-1px b-t-solid b-t-border"
      >
        <el-space alignment="center">
          <el-button
            v-for="btn in buttonList"
            :key="btn.action"
            :loading="loadingId === btn.action"
            v-bind="buttonWrap(btn)"
          >
            {{ btn.text }}
          </el-button>
        </el-space>
      </ElFooter>
    </ElContainer>
    <ElAside
      v-if="unref(isShowOpinion)"
      :width="`${alsideWith}px`"
      class="m-12px bg-surface rounded-8px relative !overflow-visible transition-all"
    >
      <div
        class="absolute transform translate-x--16px w-16px h-75px rd-l-15px left-0 lh-75px top-45vh bg-#cfd3dd cursor-pointer color-white text-center"
        :class="alsideShow ? 'right-366px' : 'right-58px'"
        @click="alsideShow = !alsideShow"
      >
        {{ alsideShow ? ">" : "<" }}
      </div>
      <div
        v-show="alsideShow"
        class="p-12px"
      >
        <div class="w-full title-block m-b-18px">协同</div>
        <OpinionContent />
        <OpinionDialog />
        <div class="w-full m-b-18px">
          <div class="items-end flex justify-end flex-wrap gap-3!">
            <el-button
              type="primary"
              :loading="loadingId === 'mainButton'"
              class="flex-grow-1 flex-shrink flex-basis-30% m-l-0!"
              v-bind="
                workflowButtonWrap(
                  'mainButton',
                  mainButton?.alias || mainButton?.label,
                  userNextTask
                )
              "
            >
              {{ mainButton?.alias || mainButton?.label }}
            </el-button>
            <template v-if="isStartEvent">
              <el-button
                v-for="btn in buttonList"
                :key="btn.action"
                :loading="loadingId === btn.action"
                class="flex-grow-1 flex-shrink flex-basis-30% m-l-0!"
                v-bind="buttonWrap(btn)"
              >
                {{ btn.text }}
              </el-button>
            </template>
          </div>
        </div>
        <div
          v-if="!unref(isStartEvent)"
          class="w-full"
        >
          <div class="items-end flex justify-end flex-wrap gap-3!">
            <el-button
              v-for="item in buttonsWithoutMain"
              :key="item.id"
              :loading="loadingId === item.id"
              class="flex-grow-1 flex-shrink flex-basis-25% m-l-0!"
              v-bind="
                workflowButtonWrap(
                  item.id,
                  item.alias || item.label,
                  operationButtonChange,
                  item.id
                )
              "
            >
              {{ item.alias || item.label }}
            </el-button>
          </div>
        </div>
      </div>
      <div
        v-show="!alsideShow"
        class="write-vertical-left w-full p-t-45vh cursor-pointer h-full flex items-center"
        @click="alsideShow = true"
      >
        <el-text type="info"> 处理意见 </el-text>
      </div>
    </ElAside>
    <el-popover
      v-model:visible="popoverErrorShow"
      popper-class="!bg-error-8"
      placement="right"
      :width="300"
      :show-arrow="false"
      trigger="click"
    >
      <template #reference>
        <div
          v-show="!isEmpty(errors)"
          class="!fixed bg-white rounded-tr-4px rounded-br-4px shadow-xl p-12px bottom-50px left-0px w-48px h-168px cursor-pointer write-vertical-left"
        >
          <el-icon
            :size="24"
            color="var(--el-color-primary)"
          >
            <Warning />
          </el-icon>
          <ElText> 表单校验失败 </ElText>
        </div>
      </template>
      <div>
        <el-text
          tag="h4"
          type="primary"
          class="!m-b-12px"
        >
          <el-icon
            color="var(--el-color-primary)"
            :size="14"
            class="m-r-12px"
          >
            <WarningFilled /> </el-icon
          >表单校验失败（可点击跳转）
        </el-text>
        <ElSpace
          alignment="flex-start"
          direction="vertical"
        >
          <el-text
            v-for="error in errors"
            :key="error.prop"
            tag="ins"
            class="!color-black cursor-pointer"
            @click="scrollToError(error)"
          >
            {{ [error.label, error.message].filter(Boolean).join("：") }}
          </el-text>
        </ElSpace>
      </div>
    </el-popover>
  </ElContainer>
</template>

<style lang="scss">
.title-block {
  padding-left: 12px;
  &:before {
    content: " ";
    border-right: 4px;
    border-right-color: var(--el-color-primary);
    position: relative;
    left: -8px;
    width: 2px;
    height: 15px;
    border-right-style: solid;
  }
}

#kesplus-form-content {
  // @media screen and (min-width: 769px) {
  // ::-webkit-scrollbar {
  //   position: fixed;
  //   height: 60px;
  //   width: 2px;
  // }
  // ::-webkit-scrollbar-thumb {
  //   position: fixed;
  //   background-color: #c1c1c1;
  //   border-radius: 0px;
  //   height: 60px;
  //   width: 2px;
  // }
  .kesplus-form-content-main {
    width: 1334px;
    margin: 0 auto;
    // overflow: hidden;
    .form-container {
      padding: 50px 30px;
      background-color: var(--el-bg-color);
      margin: 0 auto;
      box-sizing: border-box;
      border-radius: var(--el-border-radius-base);
    }
    .k-design-page-main {
      & > * {
        max-width: 1274px;
      }
    }
  }
}
</style>
