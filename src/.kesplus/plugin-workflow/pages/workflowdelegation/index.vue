<template>
  <KQueryList>
    <KQueryForm>
      <el-form-item label="流程名称">
        <el-input
          v-model="queryForm.title"
          clearable
        />
      </el-form-item>
    </KQueryForm>
    <KQueryTable>
      <KTableBar
        title="代理配置"
        :columns="columns"
        class="p-[0_var(--el-form-padding)]"
        @refresh="fetchData"
      >
        <template #buttons>
          <el-button
            plain
            type="primary"
            :icon="Plus"
            @click="() => handleEdit({ title: '新增代理', effect: fetchData })"
          >
            新增代理
          </el-button>
        </template>
        <template #default="{ size, dynamicColumns }">
          <KTable
            :key="processTypes"
            border
            row-key="id"
            :show-overflow-tooltip="false"
            table-layout="fixed"
            :size="size"
            height="100%"
            :data="tableData"
            :columns="dynamicColumns"
            :pagination="pagination"
            :pagination-small="size"
          >
            <template #enabled="{ row }">
              <el-switch
                v-model="row.enabled"
                :active-value="1"
                :inactive-value="0"
                @change="
                  (val) => {
                    row.enabled = val;
                    updateApi(row)
                      .then(() => {
                        ElMessage.success(val === 0 ? '禁用成功' : '启用成功');
                      })
                      .catch(() => {
                        row.enabled = val === 0 ? 0 : 1;
                      });
                  }
                "
              ></el-switch>
            </template>
            <template #operation="{ row }">
              <el-space>
                <el-button
                  class="reset-margin"
                  link
                  type="primary"
                  :size="size"
                  :icon="Edit"
                  @click.stop="
                    () =>
                      handleEdit({
                        id: row.id,
                        title: '编辑代理配置',
                        row,
                        effect: fetchData,
                      })
                  "
                >
                  编辑
                </el-button>
                <el-button
                  v-if="row.enabled === 0"
                  link
                  type="danger"
                  :size="size"
                  :icon="Delete"
                  @click.stop="() => handleDelete(row.id, fetchData)"
                >
                  删除
                </el-button>
              </el-space>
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
import { delegationPage } from "../../utils/api";
import { updateApi } from "./utils/api";
import { useWorkflow } from "../../utils/hooks";
import { handleEdit, handleDelete } from "./utils/hooks";
import daysjs from "dayjs";
import { Delete, Edit, Plus } from "@element-plus/icons-vue";
import { ElMessage } from "element-plus";

defineRouteMeta({
  name: "代理配置",
});
const columns = [
  {
    label: "流程名称",
    prop: "processName",
    align: "left",
    minWidth: 360,
  },
  {
    label: "委托人",
    prop: "ownerName",
    align: "left",
    minWidth: 120,
  },
  {
    label: "代理人",
    prop: "delegationName",
    align: "left",
    minWidth: 120,
  },
  {
    label: "状态",
    prop: "enabled",
    slot: "enabled",
    align: "left",
    minWidth: 120,
  },
  {
    label: "开始时间",
    prop: "startTime",
    align: "right",
    minWidth: 120,
    headerAlign: "center",
    formatter: (_, __, cellValue) => {
      return daysjs(cellValue).format("YYYY-MM-DD HH:mm:ss");
    },
  },
  {
    label: "结束时间",
    prop: "endTime",
    align: "right",
    minWidth: 120,
    headerAlign: "center",
    formatter: (_, __, cellValue) => {
      return daysjs(cellValue).format("YYYY-MM-DD HH:mm:ss");
    },
  },
  {
    label: "操作",
    prop: "path",
    align: "center",
    slot: "operation",
    width: 160,
    fixed: "right",
  },
];

const { queryForm, pagination, fetchData, listData } = usePageModel({
  queryForm: {
    title: "",
  },
  pageSize: 10,
  fetch: async (_pager) => {
    const callback = await delegationPage({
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
