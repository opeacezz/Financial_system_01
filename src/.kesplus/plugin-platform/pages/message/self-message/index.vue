<script setup>
import {
  access,
  defineRouteMeta,
  useUserInfo,
  useRenderIcon,
} from "@kesplus/kesplus";
import { h, ref } from "vue";
import { usePageModel } from "@@/plugin-platform/utils/hooks";
import { getDictWithCode } from "@@/plugin-platform/components/dict/api";
import { getSortChangeStr } from "@@/plugin-platform/utils/tools";

import { handleEdit, handleView } from "./utils/hook";
import { pageApi, deleteApi, changeMessageStatus } from "./utils/api";
import dayjs from "dayjs";
import MsgDetail from "./form.vue";
import { ElTag } from "element-plus";

// #endregion

defineOptions({ handleEdit, handleView });
const dict = {
  warning: "告警消息",
  system: "系统消息",
  todo: "待办消息",
  person: "个人消息",
  business: "业务消息",
  operation: "运维消息",
};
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
    label: "标题",
    prop: "title",
    align: "left",
    minWidth: "200px",
    sortable: "custom",
    showOverflowTooltip: false,
  },
  {
    label: "发送人",
    prop: "senderName",
    align: "center",
    width: "160px",
    align: "left",
    sortable: "custom",
    showOverflowTooltip: false,
  },
  {
    label: "发送时间",
    prop: "createTime",
    align: "center",
    width: "220px",
    sortable: "custom",
    formatter: (_, __, cellValue) =>
      dayjs(cellValue).format("YYYY-MM-DD HH:mm:ss"),
    showOverflowTooltip: false,
  },
  {
    label: "消息类型",
    prop: "categoryCode",
    align: "center",
    width: "160px",
    showOverflowTooltip: false,
    slot: "categoryCode",
  },
  {
    label: "状态",
    prop: "readStatus",
    slot: "readStatus",
    align: "center",
    width: "120px",

    showOverflowTooltip: false,
  },
  {
    label: "操作",
    width: 160,
    align: "center",
    fixed: "right",
    slot: "operation",
    showOverflowTooltip: false,
  },
];
const currentId = ref();
const { loading, queryForm, pagination, listData, fetchData } = usePageModel({
  // 查询条件
  queryForm: {
    categoryCode: "",
    orderColumns: "",
    title: "",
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
async function deleteMsg(id) {
  await deleteApi({ ids: id });
  fetchData();
}
async function readAll(id, isAll = false) {
  await changeMessageStatus({ ids: id }, isAll);
  fetchData();
}
fetchData();
// getLoginMessage();
// getUnread()
</script>

<template>
  <KQueryList>
    <KQueryForm>
      <el-form-item label="标题:">
        <el-input
          v-model="queryForm.title"
          placeholder="请输入"
          clearable
        />
      </el-form-item>
      <el-form-item label="状态:">
        <el-select
          placeholder="请选择"
          v-model="queryForm.readStatus"
          clearable
        >
          <el-option
            :value="1"
            label="已读"
          ></el-option>
          <el-option
            :value="0"
            label="未读"
          ></el-option>
        </el-select>
      </el-form-item>
      <el-form-item label="消息类型:">
        <k-dict-select
          placeholder="请选择"
          v-model="queryForm.categoryCode"
          code="message_category"
          :shortName="false"
          clearable
      /></el-form-item>
    </KQueryForm>

    <KQueryTable>
      <KTableBar
        :data="listData"
        title="个人消息"
        :columns="columns"
        @refresh="fetchData"
      >
        <template #buttons>
          <el-button
            plain
            type="primary"
            @click="readAll('', true)"
          >
            全部已读
          </el-button>
        </template>

        <template #default="{ size, dynamicColumns }">
          <KTable
            border
            row-key="id"
            align-whole="center"
            table-layout="fixed"
            :loading="loading"
            :size="size"
            :data="listData"
            :columns="dynamicColumns"
            :pagination="pagination"
            :pagination-small="size"
            :header-cell-style="{
              background: 'var(--el-table-row-hover-bg-color)',
              color: 'var(--el-text-color-primary)',
            }"
          >
            <template #categoryCode="{ row, $index }">
              <el-tag>{{ dict[row.categoryCode] }}</el-tag>
            </template>
            <template #readStatus="{ row }">
              <el-tag :type="row.readStatus ? 'info' : 'primary'">{{
                row.readStatus ? "已读" : "未读"
              }}</el-tag>
            </template>
            <!-- <template #content="{ row }">
              <el-text
                v-html="row.content"
                line-clamp="4"
              ></el-text>
            </template> -->
            <template #operation="{ row }">
              <el-popover
                width="800"
                trigger="click"
                placement="left"
                @after-leave="fetchData"
              >
                <template #reference>
                  <el-button
                    class="!m-0"
                    link
                    :size="size"
                    type="primary"
                    :icon="useRenderIcon('View')"
                    @click="() => (currentId = row.id)"
                    >查看</el-button
                  >
                </template>
                <MsgDetail
                  :id="row.id"
                  v-if="currentId === row.id"
                />
              </el-popover>

              <el-button
                class="!m-0"
                link
                :size="size"
                type="danger"
                :icon="useRenderIcon('Delete')"
                @click="deleteMsg(row.id)"
                >删除</el-button
              >
            </template>
          </KTable>
        </template>
      </KTableBar>
    </KQueryTable>
  </KQueryList>
</template>
<style scoped lang="scss">
:deep(
    .k-design-page.k-design-page--col-12.k-design-page--not-tab.k-design-page--headless.k-design-page--footless.k-design-page--no-padding.k-design-bg--lining.kesplus-drawer.k-query-list
  ) {
  --kesplus-page-content-height: 100% !important;
}
</style>
