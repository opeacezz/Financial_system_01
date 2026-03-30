import editForm from "../form.vue";
import { message } from "@@/plugin-platform/utils/message";
import { RoleApi } from "./api";
import { ElMessageBox, ElMessage } from "element-plus";
import { reactive, ref, h, toRaw } from "vue";
import { getModules } from "@@/plugin-platform/api";
import { useSelect } from "@@/plugin-platform/utils/hooks";
import {
  addDialog,
  closeDialog,
} from "@@/plugin-platform/components/dialog/hook";
import { initialState } from "@@/initialState";
import FormComponent from "../add-permission.vue";

export function useRole(options) {
  const tableRef = ref();

  tableRef.value = options?.tableRef;
  const tableSelection = ref();
  const form = reactive({
    blurry: "",
  });
  const formRef = ref();

  const dataList = ref([]);
  const loading = ref(true);

  const deletable = ref(false);
  const pagination = reactive({
    total: 0,
    pageSize: 10,
    currentPage: 1,
    background: true,
  });

  const {
    loading: moduleLoading,
    options: moduleOptions,
    error: moduleError,
  } = useSelect({
    default: [],
    dependencies: [ref()],
    fetch: () => {
      return getModules({ id: initialState?.appInfo.id }).then((result) => {
        return result.map((item) => ({
          ...item,
          label: item.name,
          value: item.id,
        }));
      });
    },
    immediate: true,
  });

  function handleDelete(id) {
    let ids = id ?? tableSelection.value;
    if (!ids) {
      return;
    }
    if (!Array.isArray(ids)) {
      ids = [ids];
    }
    ids = ids.filter(Boolean);
    if (ids.length === 0) return;
    return ElMessageBox.confirm("确认删除", "提示", {
      confirmButtonText: "确认",
      cancelButtonText: "取消",
      "close-on-click-modal": false,
      "close-on-press-escape": false,
      type: "warning",
    }).then(() => {
      return RoleApi.delete(ids.join(",")).then(() => {
        ElMessage.success("删除成功");
        onSearch();
      });
    });
  }

  function onSearch() {
    loading.value = true;
    return RoleApi.query(toRaw(form))
      .then((res) => {
        let listData = getTreeNoEmptyData(res)
        dataList.value = listData;
        pagination.total = res.length ?? 0;
        return res;
      })
      .finally(() => {
        loading.value = false;
      });
  }

  const resetForm = (formEl) => {
    if (!formEl) return;
    formEl.resetFields();
    onSearch();
  };

  const getTreeNoEmptyData = (data) => {
    const filterEmptyData = (list) => {
      let isEmpty = false
      const listData = list
        .filter((item) => {
          const type = (item.children && item.children.length > 0 && (item.type === 'roles-dir' || item.objType === 'dir')) || item.type === 'roles-obj'
          if (!type) {
            isEmpty = true
          }
          return type
        })
        .map((item) => {
          if (item.children) {
            const { listData, isEmpty: cIsEmpty } = filterEmptyData(item.children)
            item.children = listData
            if (cIsEmpty) {
              isEmpty = cIsEmpty
            }
          }
          return item
        })


      return { listData, isEmpty }
    }
    let { listData, isEmpty } = filterEmptyData(data)
    while (isEmpty) {
      const result = filterEmptyData(data)
      listData = result.listData
      isEmpty = result.isEmpty
    }
    return listData
  }

  function openDialog(title = "新增", row, props = { isEdit: true }) {
    addDialog({
      component: "el-dialog",
      title: `${title}角色`,
      props: {
        formInline: {
          ...row,
          appId: row?.appId ?? "",
          moduleId: row?.moduleId ?? "",
          name: row?.name ?? "",
          code: row?.code ?? "",
          level: row?.level ?? 0,
          dataScope: row?.dataScope ?? "",
          deptIds: row?.deptIds ?? "",
          description: row?.description ?? "",
          enabled: row?.enabled ?? 1,
          globalFlag: row?.globalFlag ?? false,
          treeType: row?.treeType ?? "roles",
          objType: row?.objType ?? "obj",
          id: row?.id ?? "",
        },
        ...props,
      },
      width: "500px",
      closeOnClickModal: false,
      contentRenderer: () => h(editForm, { ref: formRef }),
      beforeSure: (done, { options }) => {
        const FormRef = formRef.value.getRef();
        const curData = options.props.formInline;
        function chores() {
          message(`您${title}了角色名称为${curData.name}的这条数据`, {
            type: "success",
          });
          done(); // 关闭弹框
          onSearch(); // 刷新表格数据
        }
        FormRef.validate((valid) => {
          if (valid) {
            // 表单规则校验通过
            const saveMethod = title === "新增" ? RoleApi.post : RoleApi.put;
            saveMethod({ ...curData, pid: row?.pid })
              .then(() => {
                chores();
              })
              .catch((err) => {
                console.error(err);
              });
          } else {
            done(false);
          }
        });
      },
    });
  }
  /** 菜单权限 */
  function handleMenu() {
    message("等菜单管理页面开发后完善");
  }

  return {
    form,
    loading,
    dataList,
    pagination,
    deletable,
    moduleLoading,
    moduleOptions,
    moduleError,
    onSearch,
    resetForm,
    openDialog,
    handleMenu,
    handleDelete,
  };
}
export const handlePermissionEdit = (editOptions) => {
  const editRef = ref();
  const dialog = addDialog({
    component: "el-dialog",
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
    contentRenderer: () => <FormComponent ref={editRef} />,
  });
};
