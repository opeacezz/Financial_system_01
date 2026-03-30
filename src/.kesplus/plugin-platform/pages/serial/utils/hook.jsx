/* eslint-disable no-void */
import { ElMessage, ElMessageBox } from "element-plus";
import { ref } from "vue";
import { usePageModel } from "@@/plugin-platform/utils/hooks";
import { deleteApi, pageApi } from "./api";
import {
  addDialog,
  closeDialog,
} from "@@/plugin-platform/components/dialog/hook";
import FormComponent from "../form.vue";
import { getSortChangeStr } from "@@/plugin-platform/utils/tools";
import { access } from "@kesplus/kesplus";

export function usePagination() {
  const pageModel = usePageModel({
    queryForm: {
      name: "",
      code: "",
      orderColumns: "",
    },
    pageSize: 10,
    fetch: async (_pager) => {
      const callback = await pageApi({
        ...pageModel.queryForm,
        // page: _pager.currentPage,
        // size: _pager.pageSize,
        pageIndex: _pager.currentPage,
        pageSize: _pager.pageSize,
      });
      return {
        totalElements: callback?.totalElements,
        content: callback?.content || [],
      };
    },
    hasPermission: () => access.hasAccess("serialNumbers_get:GET:system"),
  });
  const handelSortChange = ({ prop, order }) => {
    pageModel.queryForm.orderColumns = getSortChangeStr({ prop, order });
    pageModel.fetchData();
  };
  return { ...pageModel, handelSortChange, permissions: [] };
}

export function useTableColumns() {
  function handleSelectionChange(val) {
    console.log("handleSelectionChange", val);
  }
  const columns = [
    // {
    //   label: "",
    //   type: "selection",
    //   showOverflowTooltip: false,
    // },
    // {
    //   label: "序号",
    //   type: "index",
    //   width: 60,
    //   showOverflowTooltip: false,
    // },
    {
      label: "流水号模板名称",
      prop: "name",
      align: "center",
      formatter: void 0,
      cellRenderer: void 0,
      sortable: "custom",
      minWidth: 160,
    },
    {
      label: "编码",
      prop: "code",
      align: "center",
      formatter: void 0,
      cellRenderer: void 0,
      sortable: "custom",
    },
    {
      label: "前缀",
      prop: "prefix",
      align: "center",
      formatter: void 0,
      cellRenderer: void 0,
      sortable: "custom",
    },
    {
      label: "后缀",
      prop: "suffix",
      align: "center",
      formatter: void 0,
      cellRenderer: void 0,
      sortable: "custom",
    },
    {
      label: "是否使用日期",
      prop: "useDate",
      align: "center",
      formatter: (_, __, cell) => (cell ? "是" : "否"),
      cellRenderer: void 0,
      minWidth: 140,
    },
    {
      label: "日期类型格式串",
      prop: "dateFormat",
      align: "center",
      formatter: void 0,
      cellRenderer: void 0,
      sortable: "custom",
      minWidth: 160,
    },
    {
      label: "顺序号长度",
      prop: "length",
      align: "center",
      formatter: void 0,
      cellRenderer: void 0,
      sortable: "custom",
      minWidth: 140,
    },
    {
      label: "起始值",
      prop: "startNumber",
      align: "center",
      formatter: void 0,
      cellRenderer: void 0,
      sortable: "custom",
    },
    {
      label: "显示顺序",
      prop: "sort",
      align: "center",
      formatter: void 0,
      cellRenderer: void 0,
      sortable: "custom",
    },

    {
      label: "操作",
      width: 200,
      align: "center",
      fixed: "right",
      slot: "operation",
    },
  ];
  return {
    columns,
    handleSelectionChange,
  };
}

export function handleEdit(editOptions) {
  const editRef = ref();
  const dialog = addDialog({
    title: editOptions.title,
    props: editOptions,
    width: "40%",
    closeOnClickModal: false,
    footerButtons: [
      {
        label: "重置",
        type: "info",
        btnClick: () => editRef.value.reset(),
      },
      {
        label: "保存",
        type: "primary",
        btnClick: async () => {
          await editRef.value.submit();
          editOptions.effect?.();
          closeDialog(dialog);
        },
      },
    ],
    contentRenderer: () => <FormComponent ref={editRef} />,
  });
}

export async function handleDelete(ids, effect) {
  const callback = await ElMessageBox.confirm("确认删除？", "删除", {
    showCancelButton: true,
    "close-on-click-modal": false,
    "close-on-press-escape": false,
  });
  if (callback !== "confirm") return;
  const deleteId = Array.isArray(ids) ? ids.join(",") : ids;
  await deleteApi({ ids: deleteId });
  effect?.();
}
