import { ElCheckbox, ElMessage, ElMessageBox } from "element-plus";
import { ref } from "vue";
import { addDialog } from "@@/plugin-platform/components/dialog/hook";
import { useSelect } from "@@/plugin-platform/utils/hooks";
import { closeDialog } from "@kesplus/kesplus";
import FormComponent from "../form.vue";
import RecordPage from "../components/record-page.vue";
import RecordDetail from "../components/record-detail.vue";
import { deleteApi } from "./api";

/**
 *
 * @param {object} editOptions
 * @param {string} editOptions.title
 * @param {string} [editOptions.id]
 * @param {import('./types').ICustorm} [editOptions.row]
 * @param {()=>void} [editOptions.effect]
 */
export function handleEdit(editOptions) {
  const editRef = ref();
  const optProxy = reactive(editOptions);
  const dialog = addDialog({
    effect: editOptions.effect,
    title: editOptions.title,
    props: editOptions,
    width: "61.8%",
    footerButtons: [
      {
        label: "重置",
        type: "info",
        btnClick: () => editRef.value.reset(),
      },
      {
        label: editOptions.isSend ? "发送" : "保存",
        type: "primary",
        btnClick: async () => {
          await editRef.value.submit();
          editRef.value.closeDialog();
        },
      },
    ],
    contentRenderer: () => <FormComponent ref={editRef} />,
  });
}
export function handleViewSendDetail(editOptions) {
  const editRef = ref();
  const optProxy = reactive(editOptions);
  const dialog = addDialog({
    effect: editOptions.effect,
    title: editOptions.title,
    props: editOptions,
    width: "61.8%",
    footerButtons: [
      {
        label: '关闭',
        type: "default",
        btnClick: async () => {
          editRef.value.closeDialog();
        },
      },
    ],
    contentRenderer: () => <RecordDetail ref={editRef} />,
  });
}
/**
 *
 * @param {string|string[]} ids
 * @param {()=>void} [effect]
 * @returns
 */
export async function handleDelete(ids, effect) {
  const callback = await ElMessageBox.confirm("确认删除？", "删除", {
    showCancelButton: true,
  });
  if (callback !== "confirm") return;
  const deleteId = Array.isArray(ids) ? ids.join(",") : ids;
  await deleteApi({ ids: deleteId });
  ElMessage.success("删除成功");
  effect?.();
}

/**
 *
 * @param {object} editOptions
 * @param {string} editOptions.title
 * @param {string} [editOptions.id]
 * @param {import('./types').ICustorm} [editOptions.row]
 * @param {()=>void} [editOptions.effect]
 */
export function handleView(editOptions) {
  const viewRef = ref();
  addDialog({
    title: editOptions.title,
    props: editOptions,
    width: "61.8%",
    contentRenderer: () => (
      <RecordPage
        ref={viewRef}
        readPretty
      />
    ),
  });
}

export function handleSelect(editOptions) {
  let mStore;
  const isMultiple = Boolean(editOptions.multiple);
  const isShowConfirm = Boolean(editOptions.showConfirm ?? true);
  const dialog = addDialog({
    component: "el-dialog",
    title: editOptions.title,
    props: editOptions,
    effect: () => {
      mStore = void 0;
    },
    contentRenderer: () =>
      h(IndexComponent, {
        style: { "--kesplus-page-content-height": "65vh" },
        additionalColumns: [
          {
            label: "选择框",
            width: 28,
            fixed: "left",
            headerRenderer: (columnProps) => {
              const { store } = columnProps;
              mStore ||= store;
              return h(ElCheckbox, {
                disabled: !isMultiple,
                "onUpdate:modelValue": () => {
                  store.toggleAllSelection();
                },
              });
            },
            cellRenderer: (columnProps) => {
              const { store, row } = columnProps;
              mStore ||= store;
              return h(ElCheckbox, {
                modelValue: store.isSelected(row),
                "onUpdate:modelValue": (val) => {
                  if (!isMultiple) store.clearSelection();
                  store.toggleRowSelection(row, val);
                },
              });
            },
          },
        ],
      }),
    footerButtons: [
      {
        label: "关闭",
        btnClick: () => {
          closeDialog(dialog);
        },
      },
      isShowConfirm && {
        label: "确定",
        type: "primary",
        btnClick: async () => {
          await editOptions.effect(mStore.getSelectionRows());
          closeDialog(dialog);
        },
      },
    ].filter(Boolean),
  });
}
