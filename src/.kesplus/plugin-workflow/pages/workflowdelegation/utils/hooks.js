import FormComponent from "../form.vue";
import { deleteApi } from "./api";
import { addDialog, closeDialog } from "@kesplus/kesplus";
import { ElMessageBox } from "element-plus";
import { ref, h } from "vue";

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
