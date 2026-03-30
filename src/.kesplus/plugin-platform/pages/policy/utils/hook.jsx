/* eslint-disable no-void */
// eslint-disable @typescript-eslint/no-unused-vars no-unused-vars
import { ElMessage, ElMessageBox, ElSwitch } from "element-plus";
import { ref } from "vue";
import { usePageModel } from "@@/plugin-platform/utils/hooks";
import { PolicyInstanceApi, policyStatus } from "./api";
import {
  addDialog,
  closeDialog,
} from "@@/plugin-platform/components/dialog/hook";
import EditComponent from "../form.vue";
import { getSortChangeStr } from "@@/plugin-platform/utils/tools";
import { access } from "@kesplus/kesplus";

export function usePagination() {
  const pageModel = usePageModel({
    queryForm: {
      blurry: "",
      moduleId: "",
      defineId: "",
      orderColumns: "",
    },
    pageSize: 10,
    fetch: async (_pager) => {
      const callback = await PolicyInstanceApi.query({
        ...pageModel.queryForm,
        page: _pager.currentPage,
        size: _pager.pageSize,
      });
      return {
        totalElements: callback?.totalElements ?? 0,
        content: callback?.content ?? [],
      };
    },
    hasPermission: () => access.hasAccess("policy_instance_list:GET:system"),
  });
  const handelSortChange = ({ prop, order }) => {
    pageModel.queryForm.orderColumns = getSortChangeStr({ prop, order });
    pageModel.fetchData();
  };
  return { ...pageModel, handelSortChange };
}

export function useTableColumns(modules) {
  function handleSelectionChange(val) {

  }
  const columns = [
    {
      label: "",
      type: "selection",
      showOverflowTooltip: false,
    },
    {
      label: "序号",
      type: "index",
      width: 60,
      formatter: void 0,
      cellRenderer: void 0,
      showOverflowTooltip: false,
    },
    {
      label: "名称",
      prop: "titlename",
      align: "left",
      formatter: (row) => row.title ?? row.name,
      sortable: "custom",
    },
    {
      label: "编码",
      prop: "code",
      align: "left",
      sortable: "custom",
    },
    {
      label: "所属模块",
      align: "left",
      prop: "moduleId",
      width: 120,
      cellRenderer: ({ row }) => {
        return (
          <span>
            {modules.value?.find((i) => i.value === row.moduleId)?.label ||
              "..."}
          </span>
        );
      },
    },
    {
      label: "状态",
      prop: "enabled",
      align: "center",
      width: 120,
      cellRenderer: (scope) => {
        return (
          <ElSwitch
            modelValue={scope.row.enabled ?? 0}
            activeValue={1}
            inactiveValue={0}
            activeText="启用"
            inactiveText="禁用"
            inlinePrompt
            onUpdate:modelValue={(value) => {
              policyStatus({ ids: scope.row.id, enabled: value }).then(() => {
                scope.row.enabled = value;
                ElMessage.success("设置成功");
              });
            }}
          />
        );
      },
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
    title: `${editOptions.title}数据模板`,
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
    contentRenderer: () => <EditComponent ref={editRef} />,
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
  await PolicyInstanceApi.delete(deleteId);
  ElMessage.success("删除成功");
  effect?.();
}
