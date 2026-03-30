<script setup>
import { onMounted, reactive, ref } from "vue";
import { access, useRenderIcon } from "@kesplus/kesplus";
import { ElAutoResizer, ElSwitch } from "element-plus";
import {
  handleEdit,
  usePagination,
  handleToggleEnabled,
  handleDelete,
} from "./utils/hook";
import { getDeptLazyTreeV2 } from "./utils/api";

import { VxeGrid } from "vxe-table";
import "vxe-table/lib/index.css";

defineOptions({
  name: "PlatformDept",
});
const tableRef = ref();
const { queryForm, loading, listData, fetchData } = usePagination(() => {
  nextTick(() => {
    listData.value.forEach((dept) => {
      dept.hasChildren && tableRef.value.reloadTreeExpand(dept);
    });
  });
});

async function load({ row }) {
  return await getDeptLazyTreeV2({ pid: row.id }).then((res) => {
    return res?.map((item) => {
      return {
        ...item,
        children: (item.children ?? item?.hasChildren) ? true : false,
      };
    });
  });
}

const gridOptions = reactive({
  border: true,
  columnConfig: {
    resizeable: true,
  },
  rowConfig: {
    keyField: "id",
  },
  treeConfig: {
    transform: true,
    rowField: "id",
    parentField: "pid",
    lazy: true,
    hasChild: "hasChildren",
    loadMethod: load,
  },
  columns: [
    {
      field: "name",
      title: "名称",
      treeNode: true,
      slots: {
        default: "name",
      },
    },
    { field: "code", title: "编码", width: "15%" },
    { field: "type", title: "类型", width: "100px" },
    {
      field: "enabled",
      title: "状态",
      slots: {
        default: "enabled",
      },
      width: "120px",
    },
    {
      title: "操作",
      width: "100px",
      slots: {
        default: "operation",
      },
    },
  ],
  "virtual-y-config": {
    enabled: true,
    gt: 0,
  },
});

onMounted(() => {
  if (access.hasAccess("dept:GET:system")) {
    fetchData();
  }
});
</script>

<template>
  <KQueryList>
    <KQueryForm>
      <el-form-item label="名称关键字">
        <el-input
          v-model="queryForm.deptName"
          v-datasource="{}"
          placeholder="名称关键字"
          clearable
        />
      </el-form-item>
      <el-form-item label="状态">
        <el-select-v2
          v-model="queryForm.status"
          v-datasource="{}"
          :options="[
            { label: '启用', value: 1 },
            { label: '禁用', value: 0 },
          ]"
          placeholder="状态"
          clearable
        />
      </el-form-item>
    </KQueryForm>
    <KQueryTable>
      <KTableBar
        title="组织管理"
        @refresh="fetchData"
      >
        <template #buttons>
          <el-button
            plain
            v-access="'dept:POST:system'"
            type="primary"
            :icon="useRenderIcon('Plus')"
            @click="() => handleEdit({ title: '新增部门', effect: fetchData })"
          >
            {{ $t("buttons.hsadd") }}
          </el-button>
        </template>

        <template #default="{ size, dynamicColumns }">
          <ElAutoResizer v-slot="{ width, height }">
            <VxeGrid
              class="el-table"
              :style="{
                '--vxe-ui-table-header-background-color':
                  'var(--el-table-header-bg-color)',
                '--vxe-ui-layout-background-color': 'var(--el-table-bg-color)',
                '--vxe-ui-table-border-color': 'var(--el-table-border-color)',
                '--vxe-ui-font-color': 'var(--el-table-text-color)',
              }"
              ref="tableRef"
              v-bind="gridOptions"
              :data="listData"
              :width="width"
              :height="`${height}px`"
            >
              <template #name="{ row }">
                <ElSpace>
                  <el-icon
                    color="var(--el-color-warning)"
                    v-if="row.hasChildren"
                  >
                    <OfficeBuilding />
                  </el-icon>
                  <el-icon
                    color="var(--el-color-warning)"
                    v-else
                  >
                    <Memo />
                  </el-icon>
                  <el-text> {{ row.name }} </el-text>
                </ElSpace>
              </template>
              <template #enabled="{ row }">
                <ElSwitch
                  :active-value="1"
                  :inactive-value="0"
                  :before-change="
                    () => {
                      return handleToggleEnabled(row, fetchData);
                    }
                  "
                  v-model="row.enabled"
                ></ElSwitch>
              </template>
              <template #operation="{ row }">
                <ElSpace>
                  <ElButton
                    link
                    @click="
                      () => {
                        handleEdit({
                          id: row.id,
                          title: '编辑部门',
                          row: row,
                          effect: fetchData,
                        });
                      }
                    "
                    v-if="access.hasAccess('dept:PUT:system')"
                    type="primary"
                  >
                    编辑
                  </ElButton>
                  <ElButton
                    link
                    type="danger"
                    :disabled="row.enabled === 1"
                    @click="() => handleDelete(row.id, fetchData)"
                    v-if="access.hasAccess('dept:DELETE:system')"
                  >
                    删除
                  </ElButton>
                </ElSpace>
              </template>
            </VxeGrid>
          </ElAutoResizer>
        </template>
      </KTableBar>
    </KQueryTable>
  </KQueryList>
</template>
