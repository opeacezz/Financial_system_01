/* eslint-disable no-void */
import { ElMessage, ElMessageBox } from "element-plus";
import { ref } from "vue";
import { usePageModel } from "@@/plugin-platform/utils/hooks";
import { deleteApi, pageApi, updateApi } from "./api";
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
      code: "",
      name: "",
      val: "",
      pid: "",
      orderColumns: "",
    },
    pageSize: 10,
    fetch: async (_pager) => {
      const callback = await pageApi({
        ...pageModel.queryForm,
        pageIndex: _pager.currentPage,
        pageSize: _pager.pageSize,
      });
      return {
        totalElements: callback?.totalElements,
        content: callback?.content || [],
      };
    },
    hasPermission: () => access.hasAccess("dictionary:GET:system"),
    resetForm: () => {
      for (const key in pageModel.queryForm) {
        if (key === "pid") continue;
        Reflect.deleteProperty(pageModel.queryForm, key);
      }
    },
  });
  const handelSortChange = ({ prop, order }) => {
    pageModel.queryForm.orderColumns = getSortChangeStr({ prop, order });
    pageModel.fetchData();
  };
  return { ...pageModel, handelSortChange, permissions: [] };
}

export function useTableColumns() {
  function handleSelectionChange(val) {}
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
      label: "字典简称",
      prop: "shortName",
      align: "left",
      cellRenderer: void 0,
      sortable: "custom",
    },
    {
      label: "字典名称",
      prop: "name",
      align: "left",
      cellRenderer: void 0,
      sortable: "custom",
    },
    {
      label: "字典编码",
      prop: "code",
      align: "left",
      formatter: void 0,
      cellRenderer: void 0,
      sortable: "custom",
    },
    {
      label: "字典值",
      prop: "val",
      align: "left",
      formatter: void 0,
      cellRenderer: void 0,
      sortable: "custom",
    },
    {
      label: "字典排序",
      prop: "sort",
      width: 110,
      align: "left",
      formatter: void 0,
      cellRenderer: void 0,
      sortable: "custom",
    },
    {
      label: "状态",
      prop: "enabled",
      width: 90,
      align: "left",
      slot: "enabled",
    },
    {
      label: "操作",
      width: 200,
      align: "left",
      fixed: "right",
      slot: "operation2",
    },
  ];
  return {
    columns,
    handleSelectionChange,
  };
}

export function handleEdit(editOptions) {
  const editRef = ref();
  // if (editOptions?.row?.pid === "0") {
  //   editOptions.row.pid = "";
  // }
  const dialog = addDialog({
    title: `${editOptions.title}`,
    props: editOptions,
    width: "30%",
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

export async function handleToggleEnabled(row, effect) {
  const callback = await ElMessageBox.confirm(
    "确认".concat(String(row.enabled) === "1" ? "禁用" : "启用").concat("?"),
    "状态",
    {
      showCancelButton: true,
      "close-on-click-modal": false,
      "close-on-press-escape": false,
    },
  );
  if (callback !== "confirm") return;
  await updateApi({
    ...row,
    enabled: String(row.enabled) === "1" ? "2" : "1",
  });
  effect?.();
}
