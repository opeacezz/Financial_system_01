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

// defineOptions({ handleEdit, handleView });
const props = defineProps({
  queryForm: {
    type: Object,
    default: () => ({
      orderColumns: "",
    }),
  },
});
const dict = {
  warning: "告警消息",
  system: "系统消息",
  todo: "待办消息",
  person: "个人消息",
  business: "业务消息",
  operation: "运维消息",
};
const columns = [
  {
    label: "模板名称",
    prop: "name",
    align: "left",
    Width: "246px",
    sortable: "custom",
    showOverflowTooltip: false,
  },
  {
    label: "模板编码",
    prop: "code",
    align: "center",
    width: "160px",
    align: "left",
    sortable: "custom",
    showOverflowTooltip: false,
  },
  {
    label: "模板标题",
    prop: "title",
    align: "center",
    width: "120px",
    showOverflowTooltip: false,
  },
  {
    label: "模板编码",
    prop: "content",
    slot: "content",
    align: "center",
    minWidth: "120px",
    showOverflowTooltip: false,
  },
  // {
  //   label: "链接",
  //   prop: "linkUrl",
  //   align: "center",
  //   width: "120px",
  //   sortable: "custom",
  //   showOverflowTooltip: false,
  // },

  // {
  //   label: "type",
  //   prop: "type",
  //   align: "center",
  //   sortable: "custom",
  //   width: "120px",
  //   showOverflowTooltip: false,
  // },
  {
    label: "消息类型",
    prop: "categoryCode",
    slot: "categoryCode",
    align: "center",
    width: "120px",
    sortable: "custom",
    showOverflowTooltip: false,
  },
  {
    label: "操作",
    width: 220,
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
          v-model="queryForm.code"
          placeholder="请输入"
          clearable
      /></el-form-item>
      <el-form-item label="消息类型">
        <k-dict-select
          :shortName="false"
          placeholder="请选择"
          v-model="queryForm.categoryCode"
          code="message_category"
          clearable
        />
      </el-form-item>
    </KQueryForm>

    <KQueryTable>
      <KTableBar
        :data="listData"
        title="模板管理"
        :columns="columns"
        @refresh="fetchData"
      >
        <template #buttons>
          <el-button
            plain
            @click="handleEdit({ title: '新增模板', effect: fetchData })"
            type="primary"
          >
            新增模板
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
            <template #content="{ row }">
              <el-text
                v-html="row.content"
                line-clamp="4"
              ></el-text>
            </template>
            <template #categoryCode="{ row }">
              <el-tag>{{ dict[row.categoryCode] }}</el-tag>
            </template>
            <template #operation="{ row }">
              <el-button
                class="!m-0"
                link
                :size="size"
                type="primary"
                :icon="useRenderIcon('Share')"
                @click="
                  () =>
                    handleEdit({
                      title: '发送信息',
                      id: row.id,
                      isSend: true,
                      placeholders: row.placeholders,
                    })
                "
                >发送</el-button
              >
              <el-button
                class="!m-0"
                link
                :size="size"
                type="primary"
                :icon="useRenderIcon('Edit')"
                @click="
                  () =>
                    handleEdit({
                      title: '编辑模板',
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
              <el-button
                class="!m-0"
                link
                :size="size"
                type="warning"
                :icon="useRenderIcon('Promotion')"
                @click="
                  () => handleView({ code: row.code, title: '查看发送记录' })
                "
                >发送记录</el-button
              >
            </template>
          </KTable>
        </template>
      </KTableBar>
    </KQueryTable>
  </KQueryList>
</template>
