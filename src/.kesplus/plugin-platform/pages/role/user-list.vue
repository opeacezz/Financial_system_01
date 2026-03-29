<template>
  <component
    :is="currentDialogComponent"
    v-bind="additionalProps"
    :id="editId"
    @close="closeDialog"
    @reload="resetQuery"
    @selected="handleSelected"
  />
  <KFormGrid
    style="margin-bottom: 8px"
    :max-width="300"
  >
    <el-tree-select
      v-model="query.deptId"
      v-access="'user_username:GET:system'"
      :data="deptOptions"
      :loading="deptLoading"
      node-key="id"
      :props="{ label: 'deptName' }"
      :check-strictly="true"
      :expand-on-click-node="false"
      :check-on-click-node="true"
      :clearable="true"
      placeholder="请选择部门"
      @keyup.enter="toQuery"
    />
    <el-input
      v-model="query.blurry"
      placeholder="请输入姓名/手机号"
    />
    <el-space>
      <el-button
        plain
        v-access="'user_username:GET:system'"
        type="primary"
        :loading="loading"
        @click="toQuery"
      >
        查询
      </el-button>
      <el-button
        v-access="'user_username:GET:system'"
        @click="resetQuery"
      >
        重置
      </el-button>
    </el-space>
    <div class="text-right justify-end">
      <el-button
        plain
        type="primary"
        :disabled="!Boolean(roleId)"
        @click="handleAdd"
        v-access="'role_policy:PUT:system'"
      >
        添加用户
      </el-button>
    </div>
  </KFormGrid>

  <el-table
    ref="tableRef"
    :data="listData"
    height="100%"
    v-loading="loading"
  >
    <!-- <el-table-column type="selection" /> -->
    <el-table-column
      label="账号"
      prop="username"
    />
    <el-table-column
      label="姓名"
      prop="realName"
    />
    <el-table-column
      label="部门"
      prop="deptName"
    />
    <el-table-column
      label="邮箱"
      prop="email"
    />
    <el-table-column
      label="手机"
      prop="phone"
    />
    <el-table-column label="操作">
      <template #default="{ row }">
        <el-button
          link
          type="danger"
          v-access="'role_policy:PUT:system'"
          v-if="row.userId !== userInfo.id"
          @click="handleUnsignUser(row)"
        >
          取消授权
        </el-button>
      </template>
    </el-table-column>
  </el-table>
</template>

<script setup>
import { queryDeptTree } from "../dept/utils/api";
import { ElMessage } from "element-plus";
import { ref, watch, reactive, markRaw } from "vue";
import { useSelect, usePublicHooks } from "@@/plugin-platform/utils/hooks";
import AddUserComponent from "./add-user.vue";
import { RoleApi } from "./utils/api";
import { useUserInfo } from "@kesplus/kesplus";
import { useRoleStore } from "./store";
const { roleId, roleName } = useRoleStore();
const userInfo = useUserInfo();
const tableRef = ref();
const { useCRUD } = usePublicHooks();
const { loading: deptLoading, options: deptOptions } = useSelect({
  fetch: queryDeptTree,
  immediate: true,
});
const listData = ref();
const loading = ref(false);
const toQuery = () => {
  loading.value = true;
  RoleApi.queryUsersByRoleId({
    ...query,
    roleId: roleId.value,
  })
    .then((res) => {
      listData.value = res;
    })
    .finally(() => {
      loading.value = false;
    });
};
const query = reactive({ blurry: "", deptId: "" });
const resetQuery = () => {
  Object.assign(query, { blurry: "", deptId: "" });
  toQuery();
};
const handleUnsignUser = (unrow) => {
  RoleApi.unsignUser({
    id: roleId.value,
    userId: unrow.userId,
    deptId: unrow.deptId ?? "",
  }).then(() => {
    ElMessage.success("取消授权成功");
    toQuery();
  });
};
const {
  currentDialogComponent,
  editId,
  handleAdd,
  closeDialog,
  additionalProps,
} = useCRUD({
  ref: tableRef,
  add: markRaw(AddUserComponent),
  fetch: toQuery,
  delete: (id) => {
    return new Promise((ok, fail) => {
      !Array.isArray(id) && (id = [id].filter(Boolean));
      RoleApi.delete(id).then(ok).catch(fail);
    });
  },
});
const handleSelected = (users) => {
  RoleApi.assignUser({
    id: roleId.value,
    users: users.map((user) => ({ userId: user.id, deptId: user.deptId })),
  }).then(() => {
    closeDialog();
    toQuery();
  });
};
watch(roleId, toQuery, { immediate: true });
</script>

<style lang="scss" scoped>
.text-right {
  display: flex;
  align-items: center;
  flex-wrap: nowrap;
}

.mr-20 {
  margin-right: 20px;
}
</style>
