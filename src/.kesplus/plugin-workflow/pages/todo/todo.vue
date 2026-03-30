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
        title="我的待办"
        :columns="columns"
        class="p-[0_var(--el-form-padding)]"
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
                办理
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
import { usePageModel } from "@@/plugin-platform/utils/hooks";
import { todoList } from "../../utils/api";
import { useWorkflow, useWorkflowWorkspace } from "../../utils/hooks";

defineRouteMeta({
  name: "待办事宜",
});
const columns = [
  {
    label: "标题",
    prop: "title",
    align: "left",
    headerAlign: "left",
  },
  {
    label: "流程类型",
    prop: "processTypeName",
    align: "center",
    hide: true,
  },
  {
    label: "当前办理人",
    prop: "currentAssignee",
    align: "center",
    hide: true,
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
    hide: true,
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
    width: 60,
    fixed: "right",
  },
];

const { queryForm, pagination, fetchData, listData } = usePageModel({
  queryForm: {
    title: "",
  },
  pageSize: 10,
  fetch: async (_pager) => {
    const callback = await todoList({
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
</script>
