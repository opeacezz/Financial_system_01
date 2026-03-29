<template>
  <KQueryList>
    <KQueryForm>
      <el-form-item label="标题">
        <el-input
          v-model="queryForm.title"
          clearable
        />
      </el-form-item>
    </KQueryForm>
    <KQueryTable>
      <KTableBar
        title="流程运维"
        :columns="columns"
        @refresh="fetchData"
      >
        <template #default="{ size, dynamicColumns }">
          <KTable
            :key="processTypes"
            border
            row-key="id"
            align-whole="center"
            :show-overflow-tooltip="false"
            table-layout="auto"
            :size="size"
            height="100%"
            :data="tableData"
            :columns="dynamicColumns"
            :pagination="pagination"
            :pagination-small="size"
          >
            <template #operation="{ row }">
              <el-button
                link
                type="primary"
                target="_blank"
                @click.stop="handleClick(row)"
              >
                查看
              </el-button>
              <template
                v-for="button in row.buttons"
                :key="button.id"
              >
                <el-button
                  link
                  type="primary"
                  target="_blank"
                  @click.stop="handleProcessOperation(button, row)"
                >
                  {{ button.label }}
                </el-button>
              </template>
            </template>
          </KTable>
        </template>
      </KTableBar>
    </KQueryTable>
  </KQueryList>
</template>

<script setup lang="jsx">
import { computed, defineComponent, watch } from "vue";
import { defineRouteMeta, addDialog, closeDialog } from "@kesplus/kesplus";
import { usePageModel } from "@@/plugin-platform/utils/hooks";
import { opsList } from "../../utils/api";
import { useWorkflow } from "../../utils/hooks";
import { WorkflowContext } from "@@/plugin-workflow/components/workflow-context";
import OpinionDialog from "@kesplus/workflow/opinion-dialog";
import { useProcessStore } from "@kesplus/workflow";

defineRouteMeta({
  name: "已发申请",
});
const columns = [
  {
    label: "标题",
    prop: "title",
    align: "left",
  },
  {
    label: "流程类型",
    prop: "processTypeName",
    align: "center",
    hide: true,
    width: 120,
  },
  {
    label: "状态",
    prop: "processStatusText",
    align: "center",
    width: 120,
  },
  {
    label: "当前办理人",
    prop: "currentAssignee",
    align: "center",
    width: 120,
  },
  {
    label: "当前环节",
    prop: "crruentTask",
    align: "center",
    hide: true,
    width: 160,
  },
  {
    label: "发起人",
    prop: "submitUser",
    align: "center",
    hide: true,
    width: 120,
  },
  {
    label: "发起时间",
    prop: "submitTime",
    align: "center",
    width: 180,
  },
  {
    label: "操作",
    prop: "path",
    align: "center",
    slot: "operation",
    width: 235,
    showOverflowTooltip: false,
  },
];

const { queryForm, pagination, fetchData, listData } = usePageModel({
  queryForm: {
    title: "",
    type: "",
  },
  pageSize: 10,
  fetch: async (_pager) => {
    const callback = await opsList({
      ...queryForm,
      pageIndex: _pager.currentPage,
      pageSize: _pager.pageSize,
      timestamp: Date.now(),
    });
    return {
      totalElements: callback?.totalElements ?? 0,
      content: callback?.content ?? [],
    };
  },
});
fetchData();

const tableData = computed(() => {
  return listData.value;
});

function handleProcessOperation(button, row) {
  const Dc = defineComponent(() => {
    const store = useProcessStore();
    store.workflowInit(row.processInstanceId).then(() => {
      store.workflow.nextTasksDef = {
        nodeId: "operation",
      };
      store.workflow.currentTaskDef = {
        nodeId: "operation",
      };
      store.nextTaskState.nodeId = "operation";
      store.defineSubmit(() => {
        return Promise.reject(new Error("暂不支持改类型运维"));
      });
      store
        .operationButtonChange(button.id)
        .then(() => {
          fetchData();
        })
        .catch(() => {
          closeDialog(dOption);
        });
      const unwatch = watch(store.currentOperateButton, (btnId) => {
        if (btnId) return;
        closeDialog(dOption);
        fetchData();
        unwatch();
      });
    });
    return () => {
      return <OpinionDialog />;
    };
  }, {});
  const dOption = addDialog({
    title: "流程运维",
    component: "el-dialog",
    contentRenderer() {
      const params = new URLSearchParams(row.path);
      return (
        <WorkflowContext
          formCode={row.formType}
          taskId={row.taskId}
          processId={params.get("process_id")}
          bizId={params.get("biz_id")}
          pendingType={params.get("type")}
          {...{ row }}
        >
          <Dc />
          <el-empty description="流程运维">
            {{
              image: () => {
                return (
                  <svg
                    viewBox="0 0 100 100"
                    width="75"
                    height="75"
                  >
                    <g>
                      <circle
                        cx="50"
                        cy="50"
                        r="32"
                        stroke-width="8"
                        stroke="var(--vscode-progressBar-background, var(--el-color-primary-light-3))"
                        stroke-dasharray="50.26548245743669 50.26548245743669"
                        fill="none"
                        stroke-linecap="round"
                      >
                        <animateTransform
                          attributeName="transform"
                          type="rotate"
                          dur="1s"
                          repeatCount="indefinite"
                          keyTimes="0;1"
                          values="0 50 50;360 50 50"
                        ></animateTransform>
                      </circle>
                      <circle
                        cx="50"
                        cy="50"
                        r="23"
                        stroke-width="8"
                        stroke="var(--vscode-editorWarning-foreground, var(--el-color-warning-light-3))"
                        stroke-dasharray="36.12831551628262 36.12831551628262"
                        stroke-dashoffset="36.12831551628262"
                        fill="none"
                        stroke-linecap="round"
                      >
                        <animateTransform
                          attributeName="transform"
                          type="rotate"
                          dur="1s"
                          repeatCount="indefinite"
                          keyTimes="0;1"
                          values="0 50 50;-360 50 50"
                        ></animateTransform>
                      </circle>
                      <polygon
                        fill="#c7161d"
                        points="59.5 43.8171875 59.5 39.5 48.19375 45.153125 48.19375 39.5 44.1421875 39.5 44.1421875 47.17890625 39.5 49.5 43.8625 51.6734375 43.8625 51.6734375 44.1421875 51.81328125 44.1421875 59.5 48.19375 59.5 48.19375 53.83203125 59.5 59.46640625 59.5 55.14921875 48.19375 49.503125 48.19375 49.49765625 59.5 43.8171875"
                      />
                    </g>
                  </svg>
                );
              },
            }}
          </el-empty>
        </WorkflowContext>
      );
    },
    footerButtons: [{ label: "关闭", loading: true }],
  });
}

const { handleClick } = useWorkflow({ effect: fetchData });
</script>
