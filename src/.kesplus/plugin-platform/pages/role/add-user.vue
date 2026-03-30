<template>
  <el-drawer
    :model-value="true"
    :close-on-click-modal="false"
    @close="$emit('close')"
    title="分配用户"
    size="50%"
  >
    <div
      style="
        height: calc(100vh - 128px);
        background-color: var(--el-color-white);
        padding: var(--el-form-padding);
      "
    >
      <!-- 新增/编辑对话框 -->
      <KFormGrid
        style="margin-bottom: 8px"
        :maxWidth="300"
      >
        <el-tree-select
          :data="deptOptions"
          :loading="deptLoading"
          v-model="query.deptId"
          node-key="id"
          :props="{ label: 'deptName' }"
          :check-strictly="true"
          :expand-on-click-node="false"
          :check-on-click-node="true"
          @keyup.enter="toQuery"
          :clearable="true"
          placeholder="请选择部门"
        />
        <el-input
          placeholder="请输入姓名"
          v-model="query.blurry"
        />
        <div class="text-right">
          <el-button
            plain
            type="primary"
            @click="toQuery"
            :loading="loading"
          >
            查询
          </el-button>
          <el-button @click="resetQuery">重置</el-button>
        </div>
      </KFormGrid>
      <el-table
        :data="listData"
        ref="tableRef"
      >
        <el-table-column type="selection" />
        <el-table-column
          label="账号"
          prop="username"
        />
        <el-table-column
          label="姓名"
          prop="realName"
        />
        <el-table-column
          label="邮箱"
          prop="email"
        />
        <el-table-column
          label="手机"
          prop="phone"
        />
        <el-table-column
          label="状态"
          prop="enabled"
          :formatter="(_, __, cell) => ['禁用', '启用'].at(Number(cell))"
        />
      </el-table>
      <!-- 分页组件 -->
      <el-pagination
        style="margin-top: 8px"
        v-model:currentPage="pagination.currentPage"
        v-model:page-size="pagination.pageSize"
        :total="pagination.total"
        :page-sizes="[10, 20, 30, 40, 100]"
        layout="total, ->, prev, pager, next, sizes"
      />
    </div>

    <template #footer>
      <el-button
        type="primary"
        @click="submit"
      >
        确定
      </el-button>
    </template>
  </el-drawer>
</template>

<script setup>
import { UserApi } from "../user/utils/api";
import { queryDeptTree } from "../dept/utils/api";
import { ref } from "vue";
import { ElMessage } from "element-plus";
import { useSelect, usePageModel } from "@@/plugin-platform/utils/hooks";

const emits = defineEmits(["close", "selected"]);
const tableRef = ref();

const { loading: deptLoading, options: deptOptions } = useSelect({
  fetch: async () => {
    // eslint-disable-next-line promise/param-names
    return new Promise((ok, fail) => {
      queryDeptTree()
        .then((result) => {
          toQuery();
          ok(result);
        })
        .catch(fail);
    });
  },
  immediate: true,
});

const {
  queryForm: query,
  loading,
  pagination,
  listData,
  fetchData: toQuery,
  resetForm: resetQuery,
} = usePageModel({
  queryForm: {
    deptId: "",
    blurry: "",
    cascade: true,
    orderColumns: "userSort-desc",
  },
  fetch: (pager) => {
    return UserApi.getUserList({
      ...query,
      page: pager.currentPage,
      size: pager.pageSize,
    });
  },
});

const submit = () => {
  const ids = tableRef.value.getSelectionRows().map((row) => row);
  if (!ids.length) {
    ElMessage.error("未选中用户");
    return;
  }
  emits("selected", ids);
};
</script>
