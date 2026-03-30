<script setup>
import { provide, ref } from "vue";
import {
  useUser,
  handleResetPassword as _handleResetPassword,
} from "./utils/hook";
import { useRenderIcon, access } from "@kesplus/kesplus";
import { ElMessageBox, ElMessage, ElRow, ElInput } from "element-plus";
import { UserApi } from "../user/utils/api";
import { queryDeptTree, lazyQueryDeptTree } from "../dept/utils/api";
import { PAGE_INJECTION_KEY } from "@@/plugin-platform/utils/hooks";

defineOptions({
  name: "PlateformUser",
});

const {
  form,
  loading,
  columns,
  dataList,
  pagination,
  buttonClass,
  deletable,
  onSearch,
  handleUpdate,
  handleDelete,
  handleSizeChange,
  handleCurrentChange,
  handelSortChange,
  openDialog,
  handleSelectionChange,
  // changePass,
  ldapEnabled,
  clearSort,
  asyncLdap,
  isSelf,
} = useUser();

provide(PAGE_INJECTION_KEY, {
  queryForm: form,
  resetForm: () => {
    Object.assign(form, {
      blurry: "",
      deptId: "",
      createTime: undefined,
      startTime: "",
      endTime: "",
      cascade: true,
      orderColumns: "",
    });
    clearSort();
    onSearch();
  },
  fetchData: onSearch,
  loading,
  hasPermission: () => access.hasAccess("user_username:GET:system"),
});

const handleResetPassword = (row) => {
  _handleResetPassword({
    id: row.id,
    effect: () => {},
  });
};

// 部门树相关配置及逻辑
const treeProps = { label: "deptName" };
const enabledStatus = ref(false);

const depTreeRef = ref("");

function deptToggle() {
  depTreeRef.value?.initTree();
}

const handleLazy = (id) => {
  return lazyQueryDeptTree({
    id,
    simple: false,
    enabled: unref(enabledStatus) === false ? 1 : undefined,
  });
};

const handelSearch = (value) => {
  return queryDeptTree({
    blurry: value,
    simple: false,
    enabled: unref(enabledStatus) === false ? 1 : undefined,
  });
};
const handleNodeClick = (node) => {
  form.deptId = node?.id;
  pagination.currentPage = 1;
  onSearch();
};
</script>

<template>
  <KQueryList class="k-user-ma">
    <KQueryNav>
      <div class="h-full">
        <k-lazy-search-tree
          ref="depTreeRef"
          placeholder="请输入部门名称"
          :tree-props="treeProps"
          :default-expand-next-level="true"
          :lazy-request-method="(id) => handleLazy(id)"
          :search-request-method="(value) => handelSearch(value)"
          @node-click="handleNodeClick"
        >
          包含历史组织：<el-switch
            v-model="enabledStatus"
            @change="deptToggle"
          >
          </el-switch>
        </k-lazy-search-tree>
      </div>
    </KQueryNav>
    <KQueryForm>
      <el-form-item
        label="关键字"
        prop="blurry"
      >
        <el-input
          v-model="form.blurry"
          clearable
          placeholder="输入姓名或者邮箱搜索"
        />
      </el-form-item>
      <el-form-item
        label=""
        prop="cascade"
      >
        <el-checkbox
          v-model="form.cascade"
          :value="true"
          >包含下级</el-checkbox
        >
      </el-form-item>
    </KQueryForm>
    <KQueryTable>
      <KTableBar
        title="用户管理"
        :columns="columns"
        :data="dataList"
        @refresh="onSearch"
      >
        <template #buttons>
          <el-button
            v-if="ldapEnabled"
            plain
            v-access="'ldap:async'"
            type="primary"
            :icon="useRenderIcon('Refresh')"
            @click="asyncLdap"
          >
            同步LDAP
          </el-button>
          <el-button
            plain
            v-access="'user:POST:system'"
            type="primary"
            :icon="useRenderIcon('Plus')"
            @click="openDialog('新增')"
          >
            新增
          </el-button>
          <el-button
            v-access="'user:DELETE:system'"
            type="danger"
            :disabled="!deletable"
            :icon="useRenderIcon('Delete')"
            @click="handleDelete()"
          >
            删除
          </el-button>
        </template>
        <template #default="{ size, dynamicColumns }">
          <k-table
            border
            align-whole="center"
            table-layout="auto"
            :loading="loading"
            height="100%"
            :columns="dynamicColumns"
            :pagination="pagination"
            :pagination-small="size === 'small' ? true : false"
            @selection-change="handleSelectionChange"
            @page-size-change="handleSizeChange"
            @page-current-change="handleCurrentChange"
            @sort-change="handelSortChange"
          >
            <template #operation="{ row }">
              <el-space
                v-if="row.objType !== 'dir'"
                wrap
              >
                <el-button
                  v-access="'user:PUT:system'"
                  class="reset-margin"
                  link
                  type="primary"
                  :size="size"
                  :icon="useRenderIcon('EditPen')"
                  @click="openDialog('编辑', row)"
                >
                  编辑
                </el-button>
                <el-button
                  v-if="!isSelf(row.id)"
                  v-access="'user:DELETE:system'"
                  class="reset-margin"
                  link
                  type="danger"
                  :size="size"
                  :icon="useRenderIcon('Delete')"
                  @click="handleDelete(row)"
                >
                  删除
                </el-button>
                <el-button
                  v-access="'user:PUT:system'"
                  :class="buttonClass"
                  link
                  type="primary"
                  :size="size"
                  :icon="useRenderIcon('Hide')"
                  @click="handleResetPassword(row)"
                >
                  重置密码
                </el-button>
              </el-space>
            </template>
          </k-table>
        </template>
      </KTableBar>
    </KQueryTable>
  </KQueryList>
</template>

<style scoped lang="scss">
:deep(.k-query-nav) {
  .k-design-page-nav-inner div.flex {
    height: 100%;
  }
}
:deep(.el-dropdown-menu__item i) {
  margin: 0;
}

.search-form {
  :deep(.el-form-item) {
    margin-bottom: 12px;
  }
}

.search-input {
  margin-bottom: 12px;
}

.custom-tree {
  :deep(.el-tree-node__content) {
    display: block;
    width: 100%;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
}
</style>
