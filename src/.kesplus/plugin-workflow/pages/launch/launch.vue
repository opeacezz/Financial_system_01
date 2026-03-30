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
        title="我的申请"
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
                  @click.stop="doProcessOp(button, row)"
                >
                  {{ button.label }}
                </el-button>
              </template>
            </template>
          </KTable>
        </template>
      </KTableBar>
    </KQueryTable>
    <el-dialog
      v-model="buttonDialogState.visiable"
      :title="buttonDialogState.button?.label"
      :close-on-click-modal="false"
      width="500"
    >
      <div style="display: flex">
        <div style="width: 80px">意见：</div>
        <el-input
          v-model="buttonDialogState.reason"
          :rows="2"
          type="textarea"
        ></el-input>
      </div>
      <template #footer>
        <el-button
          type="primary"
          @click="doSubmit"
          >确定</el-button
        >
        <el-button @click="buttonDialogState.visiable = false">取消</el-button>
      </template>
    </el-dialog>
  </KQueryList>
</template>

<script setup lang="js">
import { computed, reactive } from "vue";
import { ElMessage } from "element-plus";
import { defineRouteMeta } from "@kesplus/kesplus";
import { usePageModel } from "@@/plugin-platform/utils/hooks";
import { launchList, processOperation } from "../../utils/api";
import { useWorkflow, useWorkflowWorkspace } from "../../utils/hooks";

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
    const callback = await launchList({
      ...queryForm,
      pageIndex: _pager.currentPage,
      pageSize: _pager.pageSize,
    });
    return {
      totalElements: callback?.totalElements ?? 0,
      content: callback?.content ?? [],
    };
  },
});
fetchData();
useWorkflowWorkspace(fetchData);

// const processTypes = ref([]);
// watch(processTypes, () => {
//   fetchData();
// });
// const processStatus = {
//   0: "已发起",
//   1: "审核通过",
//   2: "审批驳回",
//   8: "审核中",
//   9: "已撤回",
// };

const tableData = computed(() => {
  return listData.value;
  //   .map((item) => {
  //     item.type =
  //       processTypes.value.find((type) => type.val === item.type)?.name ??
  //       item.type;
  //     // item.status = processStatus[item.processResult];
  //     return item;
  //   });
});

// const doCancelhander = ({ processInstanceId }) => {
//   cancelApi(processInstanceId).then(() => {
//     ElMessage.success("撤销成功");
//     fetchData();
//   });
// };
const buttonDialogState = reactive({
  visiable: false,
  button: undefined,
  reason: "",
  processInstanceId: "",
});
const doProcessOp = (button, row) => {
  if (button.id === "reSubmit") {
    return handleClick({ ...row, op: button.id });
  }
  buttonDialogState.visiable = true;
  buttonDialogState.button = button;
  buttonDialogState.reason = "";
  buttonDialogState.processInstanceId = row.processInstanceId;
};
const doSubmit = () => {
  processOperation({
    processInstanceId: buttonDialogState.processInstanceId,
    op: buttonDialogState.button.id,
    reason: buttonDialogState.reason,
  }).then(() => {
    ElMessage.success("操作成功");
    buttonDialogState.visiable = false;
    fetchData();
  });
};
const { handleClick } = useWorkflow({ effect: fetchData });
</script>
