/* eslint-disable prefer-promise-reject-errors */
// 抽离可公用的工具函数等用于系统管理页面逻辑
import {
  computed,
  inject,
  reactive,
  ref,
  shallowRef,
  toRaw,
  watch,
  provide,
  unref,
  getCurrentInstance,
  mergeProps,
  defineAsyncComponent,
} from "vue";
import { useDark } from "@vueuse/core";
import { debounce, cloneDeep, isEmpty, isFunction } from "lodash-es";
import { ElMessageBox, ElMessage, ElCheckbox, ElRadio } from "element-plus";
import { useDialogContext } from "@@/plugin-platform/components/dialog/hook";
import { createInjectionState } from "@vueuse/core";
import { clearSortMap, getSortChangeStr } from "@@/plugin-platform/utils/tools";
import { kDebounce, difference } from "./tools";
import { message } from "./message";
import { useProcessStore } from "@kesplus/workflow/store";

export function usePublicHooks() {
  const isDark = useDark();

  const switchStyle = computed(() => {
    return {
      "--el-switch-on-color": "#6abe39",
      "--el-switch-off-color": "#e84749",
    };
  });

  const tagStyle = computed(() => {
    return (status) => {
      return status === 1
        ? {
            "--el-tag-text-color": isDark.value ? "#6abe39" : "#389e0d",
            "--el-tag-bg-color": isDark.value ? "#172412" : "#f6ffed",
            "--el-tag-border-color": isDark.value ? "#274a17" : "#b7eb8f",
          }
        : {
            "--el-tag-text-color": isDark.value ? "#e84749" : "#cf1322",
            "--el-tag-bg-color": isDark.value ? "#2b1316" : "#fff1f0",
            "--el-tag-border-color": isDark.value ? "#58191c" : "#ffa39e",
          };
    };
  });

  const useCRUD = (options) => {
    const {
      edit,
      add,
      view,
      delete: deleteEffect,
      deleteText = "确认删除？",
      ref: tableRef,
      fetch,
      ...customComponents
    } = options;
    const currentDialogComponent = ref();
    const additionalProps = ref({});
    const editId = ref();
    const deletable = ref(false);
    const handleAdd = (props) => {
      editId.value = undefined;
      additionalProps.value = props;
      currentDialogComponent.value = add;
    };
    const handleEdit = (id, props) => {
      editId.value = id;
      additionalProps.value = props;
      currentDialogComponent.value = edit;
    };
    const handleView = (id, props) => {
      editId.value = id;
      additionalProps.value = props;
      currentDialogComponent.value = view;
    };
    const handleCustomView = (named, props) => {
      additionalProps.value = props;
      currentDialogComponent.value =
        typeof named === "string" ? customComponents[named] : named;
    };
    const handleDelete = async (ids) => {
      if (!ids) {
        ids = tableRef.value.getSelectionRows().map(resolveRowId);
        if (!ids) return;
      }
      if (!Array.isArray(ids)) {
        ids = [ids];
      }
      ids = ids.filter(Boolean);
      if (ids.length === 0) return;
      await ElMessageBox.confirm(deleteText, "提示", {
        confirmButtonText: "确认",
        cancelButtonText: "取消",
        "close-on-click-modal": false,
        "close-on-press-escape": false,
        type: "warning",
      });
      try {
        await deleteEffect(ids);
        fetch();
      } catch (err) {
        const errorMessage = err instanceof Error ? err.message : err;
        ElMessage.error(
          "删除失败".concat(errorMessage ? ": ".concat(errorMessage) : "")
        );
      }
    };
    const handleClose = () => {
      currentDialogComponent.value = undefined;
      editId.value = "";
    };
    const handleSelect = () => {
      const rows = tableRef.value.getSelectionRows();
      const ids = rows.map(resolveRowId);
      if (ids.length === 0) {
        deletable.value = false;
      } else {
        deletable.value = true;
      }
      if (ids.length === 1) {
        editId.value = ids.at(0);
        const row = rows.at(0);
        additionalProps.value = { ...rows.at(0), row };
      } else {
        editId.value = undefined;
        additionalProps.value = undefined;
      }
    };
    return {
      tableRef: tableRef,
      currentDialogComponent,
      editId,
      handleAdd,
      handleEdit,
      handleView,
      handleDelete,
      handleSelect,
      closeDialog: handleClose,
      additionalProps,
      handleCustomView,
      editable: computed(() => !!editId.value),
      deletable,
    };
    /**
     * 获取table的每行id
     * @param {any} row
     * @returns
     */
    function resolveRowId(row) {
      let key = tableRef.value.rowKey ?? "id";
      typeof key === "function" && (key = key(row));
      return row[key];
    }
  };

  return {
    /** 当前网页是否为`dark`模式 */
    isDark,
    /** 表现更鲜明的`el-switch`组件  */
    switchStyle,
    /** 表现更鲜明的`el-tag`组件  */
    tagStyle,
    useCRUD,
  };
}

/**
 * 获取选项
 * @param {import("../types").IUseSelectParams} params
 */
export function useSelect(params) {
  params = Object.assign(
    { dependencies: [], immediate: true, deep: false, default: [] },
    params
  );
  const { fetch, immediate, deep, dependencies } = params;
  const options = ref(params.default);
  const error = ref(undefined);
  const loading = ref(false);
  const _fetchData = debounce(async (...args) => {
    try {
      loading.value = true;
      const result = await fetch(...args);
      options.value = result || params.default;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : err;
      error.value = errorMessage;
    } finally {
      loading.value = false;
    }
  }, 222);
  // 如果没有响应式对象，则回调不会执行
  watch([...dependencies, ref("")], () => _fetchData(), { immediate, deep });
  return {
    options,
    fetch: _fetchData,
    loading,
    error,
  };
}

export const PAGE_INJECTION_KEY = Symbol.for("usePageModel");

export function usePageModelContext() {
  const pageModel = inject(PAGE_INJECTION_KEY);
  //   if (!pageModel) console.warn("page model is not found");
  return pageModel ?? usePageModel({ queryForm: {}, fetch: null });
}

/**
 * 分页模型
 * @param {import("../types").IUsePageModelOptions} options
 * @warning 注意列表返回的数据为shallowRef，如果内部修改了任何数据不会有响应式。
 *
 * @example:
 * listData.value[0].value = 3333 // 不会触发响应式更新
 * triggerRef(listData) // 手动触发更新
 * @returns
 */
export function usePageModel(options) {
  options.hasPermission ??= () => true;
  const context = getCurrentInstance();
  /**
   * 注入额外的参数，例如 k-workflow 对 formitem 进行控制
   * @refernce ./bridge.jsx useFormContext
   */
  context.attrs.runWithContext?.();
  options.queryForm ??= {};
  Object.assign(options.queryForm, context.attrs.queryForm ?? {});
  // 获取传入的 queryForm 默认值
  const queryForm = reactive(cloneDeep(options.queryForm || {}));
  const DefaultPagination = {
    currentPage: 1,
    pageSize: options.pageSize ?? 20,
    total: 0,
  };
  const pagination = reactive({ ...DefaultPagination });
  const listData = shallowRef([]);
  const selectedRows = shallowRef([]);
  const loading = ref(false);
  const debouncedFetch = debounce(_fetchData, 222);
  clearSortMap();
  async function _fetchData() {
    try {
      loading.value = true;
      const trimedQueryForm = Object.keys(queryForm).reduce(
        (total, current) => {
          if (typeof queryForm[current] === "string") {
            total[current] = queryForm[current].trim();
          } else {
            total[current] = queryForm[current];
          }
          return total;
        },
        {}
      );
      Object.assign(queryForm, trimedQueryForm);
      // 替换 page 接口
      let _fetch = context.attrs.fetch ?? context.props.fetch;
      _fetch ??= options.fetch;
      const { totalElements, content } = await _fetch(
        cloneDeep(pagination)
      ).then((res) => {
        return res || { totalElements: 0, content: [] };
      });
      pagination.total = totalElements;
      listData.value = content;
      const currPage = Math.ceil(totalElements / pagination.pageSize);
      if (pagination.currentPage > currPage) {
        pagination.currentPage = Math.max(currPage, 1);
      }
      options.effect?.();
    } catch (err) {
      console.error(err);
      listData.value = [];
    } finally {
      loading.value = false;
    }
  }

  function resetForm() {
    if (options.resetForm) {
      options.resetForm();
      clearSortMap();
      debouncedFetch();
      return;
    }
    Object.keys(queryForm).forEach((key) => {
      Reflect.deleteProperty(queryForm, key);
    });
    Object.assign(queryForm, options.queryForm);
    clearSortMap();
    debouncedFetch();
  }

  /**
   * 重置分页
   * @param {Partial<import("../../../types").IPagination>} [additional]
   */
  function resetPage(additional = {}) {
    Object.assign(pagination, DefaultPagination, additional);
    debouncedFetch();
  }

  watch([() => pagination.currentPage], () => {
    debouncedFetch();
  });

  watch(
    () => pagination.pageSize,
    () => {
      resetPage({ pageSize: pagination.pageSize });
    }
  );

  /**
   * 切换显示条数
   * @param {number} pageSize 显示条数
   */
  function handlePageSizeChange(pageSize) {
    pagination.pageSize = pageSize;
  }

  /**
   * 切换分页
   * @param {number} currentPage 当前页数
   */
  function handleCurrentPageChange(currentPage) {
    pagination.currentPage = currentPage;
  }

  /**
   * 排序
   * @param {object} options
   * @param {string} options.prop
   * @param {string} options.order
   */
  const handelSortChange = ({ prop, order }) => {
    queryForm.orderColumns = getSortChangeStr({ prop, order });
    debouncedFetch();
  };

  function handleSelectionChange(val) {
    selectedRows.value = val;
  }

  const callback = {
    context,
    loading,
    selectedRows,
    queryForm,
    resetForm,
    pagination,
    listData,
    fetchData: debouncedFetch,
    resetPage,
    handlePageSizeChange,
    handleCurrentPageChange,
    handleSelectionChange,
    handelSortChange,
    hasPermission: options.hasPermission,
  };

  provide(PAGE_INJECTION_KEY, callback);

  return callback;
}

export const [useDialogForm, useDialogFormContext] = createInjectionState(
  /**
   * dialog表单
   * @param {import("../types").IUseDialogFormOptions} options
   */
  (options) => {
    const loading = ref(false);
    const dataLoading = ref(false);
    const form = reactive({ ...cloneDeep(options.default) });
    const { closeDialog, currentClickBtnLabel, defineIsDirty, version } =
      useDialogContext();
      
    // sync 流程同步状态
    const { onDataReady, showValidateError } = inject(
      Symbol.for("k-window-workflow-provier"),
      {
        onDataReady: () => {},
        showValidateError: (args) => {
          console.log(args);
        },
      }
    );

    // 当前ID对应的对象
    let idDef = cloneDeep(options.default);

    if (!unref(options.id)) {
      onDataReady(true);
      dataLoading.value = false;
    }

    watch(
      options.id,
      (value) => {
        if (!value) {
          return;
        }
        fetchById();
      },
      { immediate: true }
    );

    function reset() {
      const defaultValue = cloneDeep(
        options.id.value ? idDef : options.default
      );
      for (const key in form) {
        Reflect.deleteProperty(form, key);
      }
      const assignValue = cloneDeep(defaultValue ?? options.default);
      // TODO 递归处理
      for (const key in assignValue) {
        if (assignValue[key] === void 0 || assignValue[key] === null) {
          if (typeof options.default[key] !== "undefined") {
            Reflect.set(form, key, assignValue[key]);
          }
          continue;
        }
        Reflect.set(form, key, assignValue[key]);
      }
    }

    function computedErrorMessage(err) {
      const errorObject = {};
      options.formRef.value.fields
        .filter((item) => item.validateState === "error")
        .map((item) => {
          return {
            label: item.label,
            prop: item.prop,
            $el: item.$el,
          };
        })
        .forEach((item) => {
          errorObject[item.prop] = {
            label: item.label,
            message: err[item.prop]
              .map((msg) => msg.message)
              .filter((item) => Boolean(item))
              .join(","),
            $el: item.$el,
          };
        });
      return errorObject;
    }

    async function fetchById() {
      try {
        dataLoading.value = true;
        const data = await options.fetchById(options.id.value);
        if (data == null) {
          console.warn("获取到表单数据为null，降级使用默认值");
        }
        if (processStore) {
          await processStore.defineProcessId(data?.processId);
          // 判断流程id的合法性，如果非 kesplus 流程 id 则不加载流程
          if (/^[0-9a-fA-F]{32}$/.test(data?.id)) {
            await processStore.workflowInit();
          }
        }
        idDef = data || { ...options.default };
        if (!Reflect.has(idDef, "id")) {
          idDef.id = options.id.value;
        }
        reset();
        // 等两个 event loops 允许 watcher 执行 mutation 操作
        Promise.resolve()
          .then(() => Promise.resolve())
          .then(() => {
            idDef = cloneDeep(form);
          });
      } catch (err) {
        throw err;
      } finally {
        dataLoading.value = false;
        onDataReady(true);
      }
    }

    function validate($needValidate) {
      if (!$needValidate) {
        return Promise.resolve();
      }
      return options.formRef.value
        .validate()
        .then(() => {
          showValidateError?.({});
        })
        .catch((err) => {
          showValidateError?.(computedErrorMessage(err));
          throw err;
        });
    }

    function _submit(additionalModel) {
      const { save, formRef } = options;
      loading.value = true;
      const { $needValidate, $currentClickBtnLabel, ...reset } =
        additionalModel || {
          $needValidate: true,
        };
      return validate($needValidate)
        .then(() => {
          return save(toRaw({ ...form, ...reset }));
        })
        .then((res) => {
          if (!options.noMessage) {
            message(
              `${$currentClickBtnLabel || unref(currentClickBtnLabel)}成功`,
              { type: "success" }
            );
          }
          Object.assign(form, res);
          idDef = cloneDeep(unref(form));
          if (version) {
            closeDialog(form);
          }
          return unref(form);
        })
        .catch((err) => {
          throw err;
        })
        .finally(() => {
          loading.value = false;
        });
    }

    const submit = kDebounce(_submit, 500);

    const processStore = useProcessStore();

    if (processStore) {
      processStore.defineValidate(validate);
      processStore.defineSubmit(submit);
      processStore.defineFormModel(form);
    }

    // 是否数据被变更过
    function isDirty() {
      const diff = difference(unref(form), idDef);
      if (!isEmpty(diff)) {
        if (Array.from(Object.values(diff)).some((val) => val !== undefined)) {
          if (import.meta.env.DEV) {
            console.log("对象差异为", diff);
          }
          return true;
        }
      }
      return false;
    }
    if (isFunction(defineIsDirty)) {
      defineIsDirty(isDirty);
    }

    // #region enums
    const enums = reactive({});
    function defineEnums(obj) {
      Object.assign(enums, obj);
    }
    // #endregion

    return {
      ...options,
      form,
      reset,
      submit,
      loading,
      dataLoading,
      validate,
      closeDialog,
      isDirty,
      enums,
      defineEnums,
    };
  }
);

/**
 * 打开弹窗
 * @param {import("../types").IUseDialogSelectContextParams} editOptions
 * @returns {import("../types").IUseDialogSelectContextResult}
 */
export function useDialogSelectContext(editOptions) {
  const mStore = reactive(editOptions.default ?? new Map());
  const isMultiple = Boolean(editOptions.multiple);
  let handleConfirm;
  function _mergeProps(props) {
    return mergeProps(
      {
        isNotSelectMode: false,
        onRowClick: (row, col) => {
          if (editOptions.rowClickable === false && col.no !== 0) {
            return;
          }
          if (!isMultiple) {
            mStore.clear();
            mStore.set(row.id, row);
            return;
          }
          if (mStore.has(row.id)) {
            mStore.delete(row.id);
            return;
          }
          mStore.set(row.id, row);
        },
        onRowDblclick: async (row, col) => {
          if (editOptions.rowDbClickable === false && col.no !== 0) {
            return;
          }
          if (isMultiple) {
            return;
          }
          await handleConfirm([row]);
        },
        additionalColumns: [
          {
            label: "选择框",
            width: 40,
            fixed: "left",
            headerRenderer: (columnProps) => {
              const { store } = columnProps;
              // 是否全部被选中了
              const modelValueRef = computed(() => {
                if (!mStore.size) {
                  return false;
                }
                const {
                  states: { data },
                } = store;
                const listData = unref(data);
                return listData.every((data) => mStore.has(data.id));
              });
              // 是否部分被选中了
              const indeterminateRef = computed(() => {
                if (!mStore.size) {
                  return false;
                }
                const {
                  states: { data },
                } = store;
                const listData = unref(data);
                return listData.some((data) => mStore.has(data.id));
              });
              return h(ElCheckbox, {
                modelValue: modelValueRef.value,
                indeterminate: !modelValueRef.value && indeterminateRef.value,
                disabled: !isMultiple,
                "onUpdate:modelValue": () => {
                  const {
                    states: { data },
                  } = store;
                  const listData = unref(data);
                  // 如果没有被全选中则全选
                  if (!modelValueRef.value) {
                    listData.forEach((data) => mStore.set(data.id, data));
                    return;
                  }
                  // 全部不选
                  listData.forEach((data) => mStore.delete(data.id));
                },
              });
            },
            cellRenderer: (columnProps) => {
              const { row } = columnProps;
              return h(isMultiple ? ElCheckbox : ElRadio, {
                value: true,
                modelValue: mStore.has(row.id),
              });
            },
          },
        ],
        columnsReduce: (buffer, column) => {
          if (
            ["operation"].includes(column.prop)
            || ["operation"].includes(column.slot)
            || ["selection"].includes(column.type)
          ) {
            return buffer;
          }
          return buffer.concat([column]);
        },
      },
      props,
    );
  }
  /**
   *
   * @param {import("vue").Component<any>} component
   * @param {any} props
   *
   * @example
   * ```js
   * renderer(
      import('../index.vue'),
      {
        style: { '--kesplus-page-content-height': '65vh' },
        // 替换分页接口
        fetch: async (_pager) => [],
        // 实现 KTableBar Columns 的受控
        columnsReduce: (buffer, column) => {
          if (['operation'].includes(column.prop)
            || ['selection'].includes(column.type)) {
            return buffer
          }
          return buffer.concat([column])
        },
        // 实现 KQueryForm 受控
        runWithContext() {},
       }
      )
   * ```
   * @returns
   */
  function renderer(component, props = {}) {
    return () =>
      h(
        defineAsyncComponent(async () => component),
        _mergeProps(props),
      );
  }
  /**
   * 处理选中的数据
   * @param {(data: any[]) => void} _handleConfirm
   */
  function onConfirm(_handleConfirm) {
    handleConfirm = _handleConfirm;
    return () => handleConfirm(Array.from(mStore.values()));
  }
  return { mStore, isMultiple, renderer, mergeProps: _mergeProps, onConfirm };
}
