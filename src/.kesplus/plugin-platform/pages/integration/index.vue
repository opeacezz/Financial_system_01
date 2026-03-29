<template>
  <div>
    <KQueryList>
      <KQueryForm>
        <el-form-item label="名称">
          <el-input
            v-model="queryForm.blurry"
            placeholder="请输入名称搜索"
            clearable
          />
        </el-form-item>
        <el-form-item label="状态">
          <el-select-v2
            v-model="queryForm.enabled"
            clearable
            :options="[
              { label: '启用', value: 1 },
              { label: '禁用', value: 2 },
            ]"
            placeholder="状态"
          />
        </el-form-item>
        <el-form-item label="类型">
          <el-select-v2
            v-model="queryForm.configType"
            clearable
            :options="[
              { label: '客户端', value: 1 },
              { label: '服务端', value: 0 },
            ]"
            placeholder="请选择类型"
          />
        </el-form-item>
      </KQueryForm>
      <KQueryTable>
        <KTableBar
          title="系统集成"
          :columns="columns"
          @refresh="fetchData"
        >
          <template #buttons>
            <el-button
              plain
              v-access="'sso:POST:system'"
              type="primary"
              :icon="useRenderIcon('Plus')"
              @click="
                () => handleEdit({ title: '新增集成策略', effect: fetchData })
              "
            >
              新增
            </el-button>
          </template>
          <template #default="{ size, dynamicColumns }">
            <k-table
              border
              row-key="id"
              align-whole="center"
              show-overflow-tooltip
              table-layout="auto"
              :loading="loading"
              :size="size"
              height="100%"
              :data="listData"
              :columns="dynamicColumns"
              :pagination="pagination"
              :pagination-small="size === 'small' ? true : false"
              @selection-change="handleSelectionChange"
              @page-size-change="handlePageSizeChange"
              @page-current-change="handleCurrentPageChange"
              @sort-change="handelSortChange"
            >
              <template #enabled="{ row }">
                <el-switch
                  :disabled="!access.hasAccess('sso:PUT:system')"
                  :model-value="row.enabled == 1"
                  @update:model-value="
                    () => handleToggleEnabled(row, fetchData)
                  "
                />
              </template>
              <template #operation="{ row }">
                <el-space v-if="row.objType !== 'dir'">
                  <el-button
                    v-access="'sso:PUT:system'"
                    class="reset-margin"
                    link
                    type="primary"
                    :size="size"
                    :icon="useRenderIcon('EditPen')"
                    @click="
                      () =>
                        handleEdit({
                          id: row.id,
                          title: '编辑集成策略',
                          row,
                          effect: fetchData,
                        })
                    "
                  >
                    编辑
                  </el-button>
                  <el-button
                    v-access="'sso:DELETE:system'"
                    class="reset-margin"
                    link
                    type="danger"
                    :size="size"
                    :icon="useRenderIcon('Delete')"
                    @click="() => handleDelete(row.id, fetchData)"
                  >
                    删除
                  </el-button>
                </el-space>
              </template>
            </k-table>
          </template>
        </KTableBar>
      </KQueryTable>
    </KQueryList>
  </div>
</template>

<script setup>
import { useRenderIcon, access } from "@kesplus/kesplus";
import {
  useTableColumns,
  usePagination,
  handleEdit,
  handleDelete,
  handleToggleEnabled,
} from "./utils/hook";
defineOptions({
  name: "PlatformIntegration",
});
const { columns, handleSelectionChange } = useTableColumns();
const {
  queryForm,
  loading,
  listData,
  pagination,
  handlePageSizeChange,
  handleCurrentPageChange,
  handelSortChange,
  fetchData,
} = usePagination();
access.hasAccess("sso:GET:system") && fetchData();
</script>
