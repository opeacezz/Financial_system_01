<template>
  <div class="p-12px">
    <KTableBar
      row-key="id"
      border
      stripe
      :loading="loading"
      table-layout="fixed"
      :show-overflow-tooltip="false"
      :data="listData"
      :pagination="pagination"
      pagination-small="samll"
      :columns="columns"
      hide-on-single-page
      @page-size-change="handlePageSizeChange"
      @page-current-change="handleCurrentPageChange"
    >
      <template #title> 业务日志 </template>
    </KTableBar>
  </div>
</template>
<script lang="js" setup>
import { onMounted, h } from "vue";
import { usePageModel, request, useDialogFormContext } from "@kesplus/kesplus";
import { initialState } from "@@/initialState";
import { v4 } from "uuid";
import { ElSpace, ElText } from "element-plus";

const props = defineProps({
  id: { type: String, required: true },
  moduleCode: { type: String, required: true },
});

const id = props.id;
const moduleCode = props.moduleCode;
const { enums } = useDialogFormContext();
const { appCode } = initialState;
const {
  listData,
  loading,
  pagination,
  handlePageSizeChange,
  handleCurrentPageChange,
  fetchData,
} = usePageModel({
  pageSize: 10,
  fetch: async (_pager) => {
    const res = await request.get(
      `/kes/${appCode}/${moduleCode}/audit/record/data/page`,
      {
        params: { id, moduleCode },
        appPrefix: false,
      }
    );
    Object.assign(res, {
      pageIndex: _pager.currentPage,
      pageSize: _pager.pageSize,
    });
    return {
      totalElements: res?.totalElements ?? 0,
      content: (res?.content || [])?.map((item) => ({ ...item, id: v4() })),
    };
  },
});
onMounted(() => {
  fetchData();
});
const columns = [
  {
    label: "序号",
    type: "index",
    width: "60",
  },
  {
    label: "字段",
    prop: "labelName",
    align: "left",
    width: "160",
  },
  {
    label: "操作",
    prop: "operationType",
    align: "left",
    width: "60",
  },
  {
    label: "修改前",
    prop: "oldValue",
    align: "left",
    cellRenderer: ({ row }) => {
      const { oldValue, oldValues } = row;
      if (oldValues) {
        return h(
          ElSpace,
          {
            direction: "vertical",
            alignment: "flex-start",
          },
          [
            oldValues.map((ol) => {
              return h(
                ElText,
                { tag: "del" },
                {
                  default: () => `${ol.name}：${ol.value}`,
                }
              );
            }),
          ]
        );
      }
      return h(ElText, { tag: "del" }, { default: () => oldValue });
    },
  },
  {
    label: "修改后",
    prop: "newValue",
    align: "left",
    cellRenderer: ({ row }) => {
      const { newValue, newValues } = row;
      if (newValues) {
        return h(
          ElSpace,
          {
            direction: "vertical",
            alignment: "flex-start",
          },
          [
            newValues.map((ol) => {
              return h(
                ElText,
                {},
                { default: () => `${ol.name}：${ol.value}` }
              );
            }),
          ]
        );
      }
      return newValue;
    },
  },
  {
    label: "修改人",
    prop: "username",
    align: "left",
    width: "120",
  },
  {
    label: "修改时间",

    prop: "createTime",
    align: "left",
    width: "160",
  },
];
</script>
