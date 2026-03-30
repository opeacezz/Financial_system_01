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
        title="我的已阅"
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
            </template>
          </KTable>
        </template>
      </KTableBar>
    </KQueryTable>
  </KQueryList>
</template>

<script setup lang="js">
import { computed, ref } from "vue";
import { defineRouteMeta } from "@kesplus/kesplus";
import { doneList } from "../../utils/api";
import { usePageModel } from "@@/plugin-platform/utils/hooks";
import { useWorkflow, useWorkflowWorkspace } from "../../utils/hooks";

defineRouteMeta({
  name: "已阅事宜",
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
    hide: true,
    width: 160,
  },
  {
    label: "接收时间",
    prop: "createTime",
    align: "center",
    hide: true,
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
    width: 160,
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
      category: "message",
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

// const doRetracthander = ({ taskOpId }) => {
//   taskRetrack(taskOpId).then(() => {
//     ElMessage.success("撤回成功");
//     fetchData();
//   });
// };
</script>
