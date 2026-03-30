// import dayjs from "dayjs";
import { message } from "@@/plugin-platform/utils/message";
import { asyncLDAP } from "@@/plugin-platform/api/system";
import { UserApi } from "./api";
import { ElMessageBox, ElMessage, ElSwitch } from "element-plus";
import { reactive, ref, computed, onMounted, h, Comment } from "vue";
import { addDialog } from "@@/plugin-platform/components/dialog/hook";
import editForm from "../form.vue";
import { initialState } from "@@/initialState";
import { useUserInfo, logout, access } from "@kesplus/kesplus";
import { satisfies, coerce } from "semver";

export function useUser() {
  const userInfo = useUserInfo();

  function isSelf(userId) {
    return userId === userInfo.value.id;
  }
  const formRef = ref();
  const form = reactive({
    blurry: "",
    deptId: "",
    createTime: undefined,
    startTime: "",
    endTime: "",
    cascade: true,
    orderColumns: "userSort-asc",
  });
  const dataList = ref([]);
  const loading = ref(false);
  const switchLoadMap = ref({});
  const pagination = reactive({
    total: 0,
    pageSize: 10,
    currentPage: 1,
  });
  const columns = [
    {
      label: "",
      type: "selection",
      showOverflowTooltip: false,
      selectable: (row, index) => {
        return !isSelf(row.id);
      },
    },
    // {
    //   label: "序号",
    //   type: "index",
    //   width: 70,
    //   fixed: "left",
    //   showOverflowTooltip: false,
    // },
    // {
    //   label: "用户编号",
    //   prop: "id",
    //   minWidth: 130
    // },
    {
      label: "账号",
      prop: "username",
      minWidth: 130,
      sortable: "custom",
    },
    {
      label: "姓名",
      prop: "realName",
      minWidth: 130,
      sortable: "custom",
    },
    {
      label: "工号",
      prop: "userCode",
      minWidth: 130,
      sortable: "custom",
    },
    // {
    //   label: "公司",
    //   prop: "companyName",
    //   minWidth: 130
    // },
    {
      label: "部门",
      prop: "deptName",
      minWidth: 90,
      sortable: "custom",
    },
    // {
    //   label: "用户类型",
    //   prop: "userType",
    //   minWidth: 130
    // },
    {
      label: "手机",
      prop: "phone",
      minWidth: 130,
      sortable: "custom",
    },
    {
      label: "邮箱",
      prop: "email",
      minWidth: 90,
      sortable: "custom",
    },

    // {
    //   label: "创建日期",
    //   minWidth: 90,
    //   prop: "createTime",
    //   formatter: ({ createTime }) =>
    //     dayjs(createTime).format("YYYY-MM-DD HH:mm:ss"),
    //   sortable: "custom",
    // },
    {
      label: "状态",
      prop: "enabled",
      minWidth: 90,
      cellRenderer: (scope) => {
        return (
          <ElSwitch
            disabled={
              isSelf(scope.row.id) || !access.hasAccess("user:PUT:system")
            }
            modelValue={scope.row.enabled}
            loading={Boolean(switchLoadMap.value[scope.index]?.loading)}
            activeValue={1}
            inactiveValue={0}
            activeText="开启"
            inactiveText="禁用"
            inlinePrompt
            onUpdate:modelValue={() => {
              onStatusChange(scope.row);
            }}
          />
        );
      },
    },
    {
      label: "操作",
      fixed: "right",
      align: "left",
      width: 260,
      slot: "operation",
    },
  ];
  const ldapEnabled = initialState.ldapEnabled;
  const buttonClass = computed(() => {
    return [
      "!h-[20px]",
      "reset-margin",
      "!text-gray-500",
      "dark:!text-white",
      "dark:hover:!text-primary",
    ];
  });

  const tableSelection = ref();
  const deletable = ref(false);
  function onStatusChange(row) {
    const { id, deptId, enabled, realName } = row;

    ElMessageBox.confirm(
      <>
        确认要<strong> {enabled === 1 ? "禁用" : "启用"} </strong>用户
        <strong style="color:var(--el-color-primary)">{realName}</strong>吗?
      </>,
      {
        title: "修改用户状态",
        "close-on-click-modal": false,
        "close-on-press-escape": false,
      }
    ).then(() => {
      UserApi.changeStatus({ id, deptId, enabled: enabled === 1 ? 0 : 1 }).then(
        () => {
          ElMessage.success("状态修改成功");
          onSearch();
        }
      );
    });
  }

  function handleUpdate(row) {
    console.log(row);
  }

  async function openDialog(title = "新增", row = {}) {
    const { id } = row;
    let userInfo = {
      username: "",
      realName: "",
      userCode: "",
      phone: "",
      email: "",
      currentDeptId: "",
      enabled: 1,
      id: null,
      jobIds: "",
      roleIds: "",
      avatarPath: "",
      userSort: 0,
      remark: "",
    };
    if (id) {
      userInfo = await UserApi.getUserById(id).then(undefined, (err) => {
        ElMessage({
          type: "error",
          message: err?.message || "查询用户信息失败",
        });
      });
    }
    if (!userInfo) {
      return;
    }
    addDialog({
      title: `${title}用户`,
      props: {
        formInline: { ...userInfo, currentDeptId: userInfo?.deptInfo?.id },
      },
      width: "40%",
      draggable: true,
      closeOnClickModal: false,
      contentRenderer: () => h(editForm, { ref: formRef }),
      footerButtons: [
        {
          label: "保存",
          type: "primary",
          btnClick: async () => {
            const mFormRef = formRef.value.getRef();
            const curData = formRef.value.getFormData();
            function chores() {
              message(`您${title}了用户为${curData.username}的这条数据`, {
                type: "success",
              });
              formRef.value.closeDialog(); // 关闭弹框
              onSearch(); // 刷新表格数据
            }
            mFormRef.validate(async (valid) => {
              if (valid) {
                try {
                  await formRef.value.validate();
                } catch (error) {
                  message(error, {
                    type: "error",
                  });
                  return;
                }
                const save = satisfies(
                  coerce(initialState.appVersion),
                  ">=3.1.6"
                )
                  ? UserApi.savev2
                  : UserApi.save;
                // 表单规则校验通过
                save({
                  ...curData,
                  exDeptId: row?.deptId,
                }).then(() => {
                  chores();
                });
              } else {
                // formRef.value.closeDialog();
              }
            });
          },
        },
      ],
      beforeSure: (done, { options }) => {
        const mFormRef = formRef.value.getRef();
        const curData = options.props.formInline;
        function chores() {
          message(`您${title}了用户为${curData.username}的这条数据`, {
            type: "success",
          });
          done(); // 关闭弹框
          onSearch(); // 刷新表格数据
        }
        mFormRef.validate((valid) => {
          if (valid) {
            const save = satisfies(coerce(initialState.appVersion), ">=3.1.6")
              ? UserApi.savev2
              : UserApi.save;
            // 表单规则校验通过
            save({
              ...curData,
              exDeptId: row?.deptId,
            }).then(() => {
              chores();
            });
          } else {
            done(false);
          }
        });
      },
    });
  }

  //   function resolveRowId(row) {
  //     const key = "id";
  //     // typeof key === "function" && (key = key(row));
  //     return row[key];
  //   }

  function handleDelete(selectedRow) {
    let rows = selectedRow ?? tableSelection.value;
    if (!rows) {
      return;
    }
    let unDeletable = false;
    if (selectedRow?.enabled) {
      unDeletable = true;
    }
    let ids = [];
    if (Array.isArray(rows)) {
      ids = rows?.filter((item) => !item.enabled).map((item) => item.id);
      if (ids.length !== rows.length) {
        unDeletable = true;
      }
    } else {
      ids = [rows.id];
    }
    if (unDeletable) {
      ElMessage({
        type: "error",
        message: "开启状态的用户不允许删除",
        grouping: true,
      });
      return;
    }
    ids = ids.filter(Boolean);
    if (rows.length === 0) return;
    ElMessageBox.confirm("确认删除", "提示", {
      confirmButtonText: "确认",
      cancelButtonText: "取消",
      closeOnClickModal: false,
      type: "warning",
    }).then(() => {
      UserApi.delete(ids.join(",")).then(() => {
        ElMessage.success("删除成功");
        onSearch();
      });
    });
  }

  function handleSizeChange(val) {
    console.log(`${val} items per page`);
    pagination.pageSize = val;
  }

  function handleCurrentChange(val) {
    console.log(`current page: ${val}`);
    pagination.currentPage = val;
  }

  watch([() => pagination.currentPage], () => {
    onSearch();
  });

  watch(
    () => pagination.pageSize,
    () => {
      pagination.currentPage = 1;
      onSearch();
    }
  );

  function handleSelectionChange(rows) {
    const ids = rows;
    if (ids.length === 0) {
      deletable.value = false;
    } else {
      deletable.value = true;
    }
    tableSelection.value = ids;
  }

  async function onSearch() {
    try {
      loading.value = true;
      const res = await UserApi.getUserList({
        ...form,
        page: pagination.currentPage,
        size: pagination.pageSize,
      });
      if (res) {
        dataList.value = res.content;
        pagination.total = res.totalElements;
        const currPage = Math.ceil(res.totalElements / pagination.pageSize);
        if (pagination.currentPage > currPage && !!currPage) {
          pagination.currentPage = currPage;
        }
      }
    } finally {
      setTimeout(() => {
        loading.value = false;
      }, 500);
    }
  }

  const resetForm = (formEl) => {
    if (!formEl) return;
    formEl.resetFields();
    onSearch();
  };

  function asyncLdap() {
    asyncLDAP().then((res) => {
      if (res) {
        const { insertDept, updateDept, insertPerson, updatePerson } = res;
        const msg = `新增${insertDept}个组织、更新${updateDept}个组织、新增${insertPerson}个人员、更新${updatePerson}个人员`;
        ElMessageBox.alert(msg, "同步LDAP成功", {
          confirmButtonText: "确定",
        });
      }
    });
  }
  // 表格排序
  let sortMap = new Map();
  function handelSortChange({ prop, order }) {
    sortMap.set(prop, order);
    if (order == null) {
      sortMap.delete(prop);
    }
    form.orderColumns = Array.from(sortMap)
      .map(([key, value]) => `${key}-${value}`)
      .join(",")
      .replaceAll("ascending", "asc")
      .replaceAll("descending", "desc");
    onSearch();
  }
  function clearSort() {
    sortMap = new Map();
  }
  onMounted(() => {
    access.hasAccess("user_username:GET:system") && onSearch();
  });
  return {
    form,
    loading,
    columns,
    dataList,
    pagination,
    buttonClass,
    deletable,
    onSearch,
    resetForm,
    handleUpdate,
    handleDelete,
    handleSizeChange,
    handleCurrentChange,
    handleSelectionChange,
    handelSortChange,
    clearSort,
    handleResetPassword,
    openDialog,
    ldapEnabled,
    asyncLdap,
    isSelf,
  };
}

import ResetPasswordComponent from "../reset-password.vue";
/**
 *
 * @param {Object} editOptions
 * @param {string} editOptions.id 用户id
 */
export function handleResetPassword(editOptions) {
  if (!editOptions.id) {
    ElMessage.error("用户信息缺失，无法重置密码");
    return;
  }
  const editRef = ref();
  addDialog({
    component: "el-dialog",
    title: editOptions.title ?? "重置密码",
    props: editOptions,
    width: "500px",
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
          editRef.value.close();
        },
      },
    ],
    contentRenderer: () => <ResetPasswordComponent ref={editRef} />,
  });
}
