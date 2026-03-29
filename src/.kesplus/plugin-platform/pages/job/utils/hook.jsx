/* eslint-disable no-void */
import { ElMessage, ElMessageBox } from "element-plus";
import { ref, h } from "vue";
import { access } from "@kesplus/kesplus";
import { usePageModel } from "@@/plugin-platform/utils/hooks";
import { deleteApi, pageApi, enabledApi } from "./api";
import {
  addDialog,
  closeDialog,
} from "@@/plugin-platform/components/dialog/hook";
import FormComponent from "../form.vue";
import dayjs from "dayjs";
import { getSortChangeStr } from "@@/plugin-platform/utils/tools";

export function usePagination() {
  const pageModel = usePageModel({
    queryForm: {
      blurry: "",
      enabled: "",
      orderColumns: "createTime-desc",
    },
    pageSize: 10,
    fetch: async (_pager) => {
      const callback = await pageApi({
        ...pageModel.queryForm,
        page: _pager.currentPage,
        size: _pager.pageSize,
      });
      return {
        totalElements: callback.totalElements,
        content: callback.content || [],
      };
    },
    hasPermission: () => access.hasAccess("job_page:GET:system"),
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
      label: "岗位名称",
      prop: "name",
      align: "center",
      formatter: void 0,
      cellRenderer: void 0,
      //   sortable: "custom",
    },

    {
      label: "岗位编码",
      prop: "code",
      align: "center",
      formatter: void 0,
      cellRenderer: void 0,
      //   sortable: "custom",
    },

    {
      label: "状态",
      prop: "enabled",
      align: "center",
      slot: "enabled",
      // formatter: (row, col, cell) => ["保存", "启用", "禁用"].at(cell),
      // cellRenderer: void 0
    },

    // {
    //   label: "租户",
    //   prop: "tenantId",
    //   align: "center",
    //   formatter: void 0,
    //   cellRenderer: void 0
    // },

    {
      label: "创建日期",
      prop: "createTime",
      align: "center",
      formatter: (_, __, cell) =>
        cell === void 0 ? "" : dayjs(cell).format("YYYY-MM-DD HH:mm"),
      cellRenderer: void 0,
      //   sortable: "custom",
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
    title: `${editOptions.title}`,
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
    contentRenderer: () => h(FormComponent, { ref: editRef }),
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
    <>
      确认切换 <strong> {row.name} </strong> 状态为
      <strong> {row.enabled === 1 ? "禁用" : "启用"} </strong> 吗?
    </>,
    "切换状态",
    {
      showCancelButton: true,
      "close-on-click-modal": false,
      "close-on-press-escape": false,
    }
  );
  if (callback !== "confirm") return;
  await enabledApi({ id: row.id, enabled: row.enabled === 1 ? 2 : 1 });
  effect?.();
}
