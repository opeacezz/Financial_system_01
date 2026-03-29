<template>
  <div>
    <KQueryList>
      <KQueryForm>
        <el-form-item label="模板名称">
          <el-input
            v-model="queryForm.name"
            placeholder="请输入模板名称"
            clearable
          />
        </el-form-item>
        <el-form-item label="编码">
          <el-input
            v-model="queryForm.code"
            placeholder="请输入编码"
            clearable
          />
        </el-form-item>
      </KQueryForm>
      <KQueryTable>
        <KTableBar
          title="流水号模板"
          :columns="columns"
          @refresh="fetchData"
        >
          <template #buttons>
            <el-button
              plain
              v-access="'serialNumbers_add:POST:system'"
              type="primary"
              :icon="useRenderIcon('Plus')"
              @click="
                () =>
                  handleEdit({ title: '新增流水号模板管理', effect: fetchData })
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
              <template #operation="{ row }">
                <el-button
                  v-access="'serialNumbers_update:PUT:system'"
                  class="reset-margin"
                  link
                  type="primary"
                  :size="size"
                  :icon="useRenderIcon('EditPen')"
                  @click="
                    () =>
                      handleEdit({
                        id: row.id,
                        title: '编辑流水号模板',
                        row,
                        effect: fetchData,
                      })
                  "
                >
                  编辑
                </el-button>
                <el-button
                  v-access="'serialNumbers_del:DELETE:system'"
                  class="reset-margin"
                  link
                  type="danger"
                  :size="size"
                  :icon="useRenderIcon('Delete')"
                  @click="() => handleDelete(row.id, fetchData)"
                >
                  删除
                </el-button>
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
} from "./utils/hook";
defineOptions({
  name: "PlatformSerial",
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
access.hasAccess("serialNumbers_get:GET:system") && fetchData();
</script>
