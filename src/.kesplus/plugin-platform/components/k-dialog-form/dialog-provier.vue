<script setup lang="ts">
import { computed, provide, unref, ref, defineAsyncComponent } from "vue";
import { useProcessStore } from "@kesplus/workflow/store";
//@ts-ignore
import OpinionDialog from "@kesplus/workflow/opinion-dialog";
//@ts-ignore
import OpinionContent from "@kesplus/workflow/opinion-content";

import { WorkflowAppronal, WorkflowPreview } from "@kesplus/workflow";
import { DialogManager } from "@@/plugin-layout/views/dialog/dialog-manager.ts";
import omit from "lodash-es/omit";
import uniqueId from "lodash-es/uniqueId";
import { ElMain, ElDialog, ElDrawer } from "element-plus";
defineOptions({
  inheritAttrs: false,
});
const models = import.meta.glob("/src/views/*/*/*.vue");

const props = defineProps({
  dialogId: { type: String, required: true },
});
const dialogOptions = computed(() => {
  return DialogManager.dialogs.value.find(
    (item) => item.dialogId === props.dialogId
  );
});
const workflowPreviewShow = ref(false);
const formRef = ref();
const refHeaderId = uniqueId("k-dialog");
const currentClickBtnLabel = ref();
function closeDialog() {
  DialogManager.closeDialog(props.dialogId);
}
provide(Symbol.for("k-dialog-context"), {
  closeDialog,
  headerId: `${refHeaderId}`,
  mode: dialogOptions.value?.mode,
  currentClickBtnLabel,
  dialogOptions: dialogOptions,
  showValidateError: (err) => {},
});
const {
  buttonsWithoutMain,
  workflow,
  bizId,
  mainButton,
  userNextTask,
  operationButtonChange,
  isStartEvent,
  processId,
  processDefId,
} = useProcessStore() || {
  workflow: { processInstanceId: ref(""), formCode: "", title: "" },
};

async function buttonClickWrap(btn: { text: string; action: "string" }) {
  currentClickBtnLabel.value = btn.text;
  //@ts-ignore
  if (btn.action === "close") {
    closeDialog();
  }
  if (Reflect.has(unref(formRef.value), btn.action)) {
    await formRef.value[btn.action]();
  }
}
const FormComponent = defineAsyncComponent({
  loader: () => {
    return models[unref(dialogOptions).component]();
  },
});
</script>

<template>
  <div>
    <Component
      :is="dialogOptions.mode === 'dialog' ? ElDialog : ElDrawer"
      v-bind="dialogOptions.dialogProps"
      :size="dialogOptions.dialogProps.width"
      :model-value="true"
      class="kesplus-dialog"
    >
      <template #header>
        <div class="flex p-l-12px">
          <div class="flex"></div>
          <div class="flex-1">
            <div class="flex justify-between">
              <el-text
                size="large"
                tag="b"
              >
                {{ unref(workflow.title) || dialogOptions.title }}
              </el-text>
              <i
                v-if="dialogOptions.formCode"
                title="查看流程图"
                class="i-kp-workflow?bg text-24px w-32px h-32px cursor-pointer"
                @click="workflowPreviewShow = true"
              ></i>
            </div>
            <div class="p-t-6px flex justify-between">
              <div :id="refHeaderId"></div>
              <div :id="`${refHeaderId}-extra`"></div>
            </div>
          </div>
        </div>
      </template>
      <ElContainer>
        <ElMain class="!p-l-0 !p-r-0">
          <Suspense>
            <FormComponent
              ref="formRef"
              class="bg-white p-t-30px p-b-30px"
              v-bind="dialogOptions.props"
            />
          </Suspense>
          <WorkflowAppronal
            v-if="workflow?.processInstanceId.value"
            class="w-full bg-white p-t-12px"
            :process-id="workflow.processInstanceId.value!"
            :biz-id="bizId!"
          />
          <ElDrawer
            v-model="workflowPreviewShow"
            title="流程图"
            size="90%"
          >
            <WorkflowPreview
              :process-id="unref(processId)"
              :process-def-id="unref(processDefId)"
            />
          </ElDrawer>
        </ElMain>
        <ElAside
          v-if="mainButton"
          width="350px"
          class="m-12px bg-white"
        >
          <div class="p-12px">
            <div class="w-full title-block m-b-18px">协同</div>
            <OpinionContent />
            <OpinionDialog />
            <div class="w-full m-b-18px">
              <div class="items-end flex justify-end flex-wrap gap-3!">
                <el-button
                  type="primary"
                  class="flex-grow-1 flex-shrink flex-basis-30% m-l-0!"
                  @click="
                    () => {
                      userNextTask!();
                    }
                  "
                >
                  {{ mainButton?.alias || mainButton?.label }}
                </el-button>
                <template v-if="isStartEvent">
                  <el-button
                    v-for="btn in dialogOptions?.buttons || []"
                    :key="btn.action"
                    class="flex-grow-1 flex-shrink flex-basis-30% m-l-0!"
                    v-bind="omit(btn, ['text', 'action'])"
                    @click="buttonClickWrap(btn)"
                  >
                    {{ btn.text }}
                  </el-button>
                </template>
              </div>
            </div>
            <div class="w-full">
              <div class="items-end flex justify-end flex-wrap gap-3!">
                <el-button
                  v-for="item in buttonsWithoutMain"
                  :key="item.id"
                  size="small"
                  class="flex-grow-1 flex-shrink flex-basis-25% m-l-0!"
                  @click="operationButtonChange!(item.id)"
                >
                  {{ item.alias || item.label }}
                </el-button>
              </div>
            </div>
          </div>
        </ElAside>
      </ElContainer>
      <template #footer>
        <el-space
          alignment="center"
          class="m-b-10px"
        >
          <el-button
            v-for="btn in dialogOptions?.buttons"
            :key="btn.action"
            v-bind="omit(btn, ['text', 'action'])"
            @click="buttonClickWrap(btn)"
          >
            {{ btn.text }}
          </el-button>
        </el-space>
      </template>
    </Component>
  </div>
</template>
