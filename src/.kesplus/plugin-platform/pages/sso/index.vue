<template>
  <div>
    <KQueryList>
      <KQueryForm>
        <el-form-item label="地址">
          <el-input
            v-model="queryForm.urls"
            placeholder="请输入地址"
            clearable
          />
        </el-form-item>
      </KQueryForm>
      <KQueryTable>
        <TableBar
          title="LDAP配置"
          :columns="columns"
          @refresh="fetchData"
        >
          <template #buttons>
            <el-button
              plain
              v-access="'ldap:add'"
              type="primary"
              :icon="Plus"
              @click="
                () => handleEdit({ title: '新增LDAP', effect: fetchData })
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
            >
              <template #enabled="{ row }">
                <el-switch
                  :disabled="!access.hasAccess('ldap:edit')"
                  :model-value="row.enabled == 1"
                  @update:model-value="
                    () => handleToggleEnabled(row, fetchData)
                  "
                />
              </template>
              <template #operation="{ row }">
                <el-space v-if="row.objType !== 'dir'">
                  <el-button
                    v-access="'ldap:edit'"
                    class="reset-margin"
                    link
                    type="primary"
                    :size="size"
                    :icon="EditPen"
                    @click="
                      () =>
                        handleEdit({
                          id: row.id,
                          title: '编辑LDAP',
                          row,
                          effect: fetchData,
                        })
                    "
                  >
                    编辑
                  </el-button>
                  <el-button
                    v-access="'ldap:delete'"
                    class="reset-margin"
                    link
                    type="danger"
                    :size="size"
                    :icon="Delete"
                    @click="() => handleDelete(row.id, fetchData)"
                  >
                    删除
                  </el-button>
                </el-space>
              </template>
            </k-table>
          </template>
        </TableBar>
      </KQueryTable>
    </KQueryList>
  </div>
</template>

<script setup>
import { access } from "@kesplus/kesplus";
import { onMounted } from "vue";
import { TableBar } from "../../components/table-bar";
import {
  useTableColumns,
  usePagination,
  handleEdit,
  handleDelete,
  handleToggleEnabled,
} from "./utils/hook";
import {
  KQueryList,
  KQueryForm,
  KQueryTable,
} from "../../components/query-list";
import { Delete, EditPen, Plus } from "@element-plus/icons-vue";
defineOptions({
  name: "LoginSSOList",
});
const { columns, handleSelectionChange } = useTableColumns();
const {
  queryForm,
  loading,
  listData,
  pagination,
  handlePageSizeChange,
  handleCurrentPageChange,
  fetchData,
} = usePagination();
access.hasAccess("ldap:status") && fetchData();
</script>
