<script setup>
import {
  access,
  defineRouteMeta,
  request,
  useRenderIcon,
} from "@kesplus/kesplus";
import { usePageModel } from "@@/plugin-platform/utils/hooks";
import { getSortChangeStr } from "@@/plugin-platform/utils/tools";
import { handleViewSendDetail } from "../utils/hook";
import { getRecodePageApi } from "../utils/api";
import RecordDetail from "./record-detail.vue";
// #endregion
import dayjs from "dayjs";

const props = defineProps({
  code: String,
});
const STATUS = ["待发送", "发送中", "已完成"];
const columns = [
  // {
  //   label: "模板名称",
  //   prop: "templateName",
  //   align: "left",
  //   width: "120px",
  //   sortable: "custom",
  //   showOverflowTooltip: false,
  // },
  // {
  //   label: "code",
  //   prop: "code",
  //   align: "center",
  //   width: "140px",
  //   align: "left",
  //   sortable: "custom",
  //   showOverflowTooltip: false,
  // },
  {
    label: "标题",
    prop: "title",
    align: "center",
    minWidth: "160px",
    slot: "title",
    showOverflowTooltip: false,
  },
  {
    label: "发送人",
    prop: "senderName",
    align: "center",
    width: "80px",
    showOverflowTooltip: false,
  },
  {
    label: "内容",
    prop: "content",
    align: "center",
    minWidth: "200px",
    sortable: "custom",
    slot: "content",
    showOverflowTooltip: true,
  },

  {
    label: "发送时间",
    prop: "createTime",
    align: "center",
    sortable: "custom",
    width: "160px",
    slot: "createTime",
    showOverflowTooltip: false,
  },
  {
    label: "状态",
    prop: "status",
    align: "center",
    width: "80px",
    formatter: (_, __, cellValue) => STATUS[cellValue - 1],
    showOverflowTooltip: false,
  },
  {
    label: "查看",
    width: 80,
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
    const callback = await getRecodePageApi({
      ...queryForm,
      code: props.code,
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
function textTransform(str, placeholder = {}, html = true) {
  for (const key in placeholder) {
    const replacer = `\$\{${key}\}`;
    str = html
      ? str?.replaceAll(replacer, `<b>${placeholder[key]}</b>`)
      : str?.replaceAll(replacer, `${placeholder[key]}`);
    str ??= '-'
  }
  return str;
}
fetchData();
</script>

<template>
  <KQueryList>
    <KQueryForm>
      <el-input
        v-model="queryForm.senderName"
        placeholder="请输入发送人查询"
        clearable
      />
      <el-input
        v-model="queryForm.title"
        placeholder="请输入标题查询"
        clearable
      />
    </KQueryForm>

    <KQueryTable>
      <KTableBar
        :data="listData"
        title="信息模板"
        :columns="columns"
        @refresh="fetchData"
      >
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
              <el-popover
                width="600"
                trigger="click"
                placement="left"
              >
                <template #reference>
                  <el-button
                    class="!m-0"
                    link
                    :size="size"
                    type="primary"
                    :icon="useRenderIcon('View')"
                    >查看</el-button
                  >
                </template>
                <RecordDetail
                  :row="{
                    ...row,
                    msgTitle: textTransform(row.title, row.placeholders, false),
                    msgContent: textTransform(
                      row.content,
                      row.placeholders,
                      false
                    ),
                  }"
                />
              </el-popover>
            </template>
            <template #title="{ row }">
              <p v-html="textTransform(row.title, row.placeholders)"></p>
            </template>
            <template #content="{ row }">
              <p v-html="textTransform(row.content, row.placeholders)"></p>
            </template>
            <template #createTime="{ row }">
              {{ dayjs(row.createTime).format("YYYY-MM-DD HH:mm:ss") }}
            </template>
          </KTable>
        </template>
      </KTableBar>
    </KQueryTable>
  </KQueryList>
</template>
