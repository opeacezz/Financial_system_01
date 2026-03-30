<script setup>
import {
  access,
  defineRouteMeta,
  request,
  useRenderIcon,
} from "@kesplus/kesplus";
import { usePageModel } from "@@/plugin-platform/utils/hooks";
import { getSortChangeStr } from "@@/plugin-platform/utils/tools";
import { handleDelete, handleEdit, handleView } from "./utils/hook";
import { deleteApi, pageApi } from "./utils/api";
// #endregion

defineOptions({ handleEdit, handleView });
const props = defineProps({
  queryForm: {
    type: Object,
    default: () => ({
      orderColumns: "",
    }),
  },
});

const columns = [
  {
    label: "消息名称",
    prop: "name",
    align: "left",
    minWidth: "246px",
    sortable: "custom",
    showOverflowTooltip: false,
  },
  {
    label: "模板名称",
    prop: "templateName",
    align: "center",
    minWidth: "120px",
    align: "left",
    sortable: "custom",
    showOverflowTooltip: false,
  },
  {
    label: "菜单名称",
    prop: "moduleName",
    align: "center",
    minWidth: "120px",
    sortable: "custom",
    showOverflowTooltip: false,
  },
  {
    label: "类型",
    prop: "type",
    align: "center",
    minWidth: "120px",
    showOverflowTooltip: false,
    formatter: (_, __, row) => {
      const res = {
        auto: "自动",
        manual: "手动",
        RESTFul: "第三方接口",
      };
      // return res[row.type]
      return "自动";
    },
  },
  // {
  //   label: "executeObject",
  //   prop: "executeObject",
  //   align: "center",
  //   sortable: "custom",
  //   showOverflowTooltip: false,
  // },
  {
    label: "状态",
    prop: "status",
    align: "center",
    minWidth: "120px",
    showOverflowTooltip: false,
    formatter: (_, __, row) => {
      return row === 1 ? "开启" : "禁用";
    },
  },
  {
    label: "操作",
    width: 180,
    align: "center",
    fixed: "right",
    slot: "operation",
    showOverflowTooltip: false,
  },
];

const { loading, queryForm, pagination, listData, fetchData } = usePageModel({
  // 查询条件
  queryForm: {
    ...props.queryForm,
    orderColumns: "",
  },
  // 每页个数
  pageSize: 10,
  fetch: async (_pager) => {
    const callback = await pageApi({
      ...queryForm,
      pageIndex: _pager.currentPage,
      pageSize: _pager.pageSize,
    });
    return {
      totalElements: callback?.totalElements ?? callback?.length ?? 0,
      content: callback?.content || [],
    };
  },
  hasPermission: () => true,
});
fetchData();
</script>

<template>
  <KQueryList>
    <KQueryForm>
      <el-form-item label="模板名称">
        <el-input
          v-model="queryForm.name"
          placeholder="请输入"
          clearable
        />
      </el-form-item>
      <el-form-item label="模板编码">
        <el-input
          v-model="queryForm.templateCode"
          placeholder="请输入"
          clearable
        />
      </el-form-item>
      <el-form-item label="状态">
        <el-select
          placeholder="请选择"
          v-model="queryForm.status"
          clearable
        >
          <el-option
            :value="1"
            label="开启"
          ></el-option>
          <el-option
            :value="0"
            label="关闭"
          ></el-option> </el-select
      ></el-form-item>
    </KQueryForm>

    <KQueryTable>
      <KTableBar
        :data="listData"
        title="消息注册"
        :columns="columns"
        @refresh="fetchData"
      >
        <template #buttons>
          <el-button
            plain
            @click="handleEdit({ title: '注册消息', effect: fetchData })"
            type="primary"
          >
            注册消息
          </el-button>
        </template>

        <template #default="{ size, dynamicColumns }">
          <KTable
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
            :pagination-small="size"
            :header-cell-style="{
              background: 'var(--el-table-row-hover-bg-color)',
              color: 'var(--el-text-color-primary)',
            }"
          >
            <template #operation="{ row }">
              <el-button
                class="!m-0"
                link
                :size="size"
                type="primary"
                :icon="useRenderIcon('Edit')"
                @click="
                  () =>
                    handleEdit({
                      title: '编辑消息',
                      id: row.id,
                      effect: fetchData,
                    })
                "
                >编辑</el-button
              >
              <el-button
                class="!m-0"
                link
                :size="size"
                type="danger"
                :icon="useRenderIcon('Delete')"
                @click="() => handleDelete(row.id, fetchData)"
                >删除</el-button
              >
            </template>
          </KTable>
        </template>
      </KTableBar>
    </KQueryTable>
  </KQueryList>
</template>
