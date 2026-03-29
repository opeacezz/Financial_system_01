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
        title="我的已办"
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
                @click.stop="handleClick(row)"
              >
                查看
              </el-button>
              <el-popconfirm
                v-if="row.retractFlag"
                title="确定要撤回吗？"
                @confirm="doRetracthander(row)"
              >
                <template #reference>
                  <el-button
                    link
                    type="primary"
                    target="_blank"
                    @click.stop
                  >
                    撤回
                  </el-button>
                </template>
              </el-popconfirm>
            </template>
          </KTable>
        </template>
      </KTableBar>
    </KQueryTable>
    <el-dialog
      v-model="buttonDialogState.visiable"
      title="撤回"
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
import { computed, ref, reactive } from "vue";
import { defineRouteMeta } from "@kesplus/kesplus";
import { taskOp, doneList } from "../../utils/api";
import { ElMessage } from "element-plus";
import { usePageModel } from "@@/plugin-platform/utils/hooks";
import { useWorkflow, useWorkflowWorkspace } from "../../utils/hooks";

defineRouteMeta({
  name: "已办事宜",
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
    label: "当前办理人",
    prop: "currentAssignee",
    align: "center",
    width: 120,
  },
  {
    label: "当前环节",
    prop: "currentTask",
    align: "center",
    width: 160,
  },
  {
    label: "接收时间",
    prop: "createTime",
    align: "center",
    width: 160,
  },
  {
    label: "完成时间",
    prop: "completeTime",
    align: "center",
    width: 160,
  },
  {
    label: "发起人",
    prop: "submitUser",
    align: "center",
    width: 120,
  },
  {
    label: "发起时间",
    prop: "submitTime",
    align: "center",
    width: 160,
  },
  {
    label: "操作",
    prop: "path",
    align: "center",
    slot: "operation",
    showOverflowTooltip: false,
  },
];

const { queryForm, pagination, fetchData, listData } = usePageModel({
  queryForm: {
    title: "",
  },
  pageSize: 10,
  fetch: async (_pager) => {
    const callback = await doneList({
      ...queryForm,
      category: "task",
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
const processTypes = ref([]);
const tableData = computed(() => {
  return listData.value.map((item) => {
    item.type =
      processTypes.value.find((type) => type.val === item.type)?.name ??
      item.type;
    return item;
  });
});

const { handleClick } = useWorkflow({ effect: fetchData });

const doRetracthander = ({ taskOpId }) => {
  buttonDialogState.visiable = true;
  buttonDialogState.reason = "";
  buttonDialogState.taskOpId = taskOpId;
};

const buttonDialogState = reactive({
  visiable: false,
  reason: "",
  taskOpId: "",
});
const doSubmit = () => {
  taskOp(buttonDialogState.taskOpId, "retract", buttonDialogState.reason).then(
    () => {
      ElMessage.success("撤回成功");
      fetchData();
      buttonDialogState.visiable = false;
    }
  );
};
</script>
