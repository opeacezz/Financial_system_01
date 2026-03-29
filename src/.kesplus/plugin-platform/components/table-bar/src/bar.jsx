import {
  Comment,
  computed,
  defineComponent,
  inject,
  nextTick,
  provide,
  ref,
  toRef,
  unref,
  useAttrs,
  useSlots,
  watch,
} from "vue";
import { cloneDeep, delay, isBoolean, isFunction } from "lodash-es";
import KTable from "@@/plugin-platform/components/k-table/index.vue";
import { useRoute, useUserInfo } from "@kesplus/kesplus";
import Sortable from "sortablejs";
import { findIndex, sortBy } from "lodash-es";
import {
  addData,
  openDB,
  readDataByIndexes,
  updateData,
} from "../../../utils/index-db";
import DragIcon from "./svg/drag.svg?component";
import ExpandIcon from "./svg/expand.svg?component";
import RefreshIcon from "./svg/refresh.svg?component";
import SettingIcon from "./svg/settings.svg?component";
import CollapseIcon from "./svg/collapse.svg?component";
import Switch from "./svg/switch.svg";
import { usePageModelContext } from "@@/plugin-platform/utils/hooks";

/**
 *
 * @param {Array<any>} data
 * @param {string} label
 * @returns
 */
function getKeyList(data, label) {
  return Array.from(new Set(data.map((e) => e[label]))).filter(Boolean);
}

let dataBase;
const props = {
  /** 头部最左边的标题 */
  title: {
    type: String,
    default: "列表",
  },
  /** 对于树形表格，如果想启用展开和折叠功能，传入当前表格的ref即可 */
  tableRef: {
    type: Object,
  },
  /** 需要展示的列 */
  columns: {
    type: Array,
    default: () => [],
  },
  onRefresh: {
    type: Function,
    default: void 0,
  },
  data: {
    type: Array,
    default: void 0,
  },
  cacheColumnSort: {
    type: Boolean,
    default: false,
  },
  cacheId: {
    type: String,
    default: "-",
  },
};
export default defineComponent({
  name: "KesplusTableBar",
  props,
  emits: ["refresh"],
  setup(props, { emit, expose }) {
    const userInfo = useUserInfo();
    const router = useRoute();
    let primaryKeyValue = void 0;
    const dataRef = toRef(props, "data");
    const buttonRef = ref();
    const size = ref("default");
    const isExpandAll = ref(true);
    const loading = ref(false);
    const checkAll = ref(true);
    const isIndeterminate = ref(false);
    const slots = useSlots();
    const attrs = useAttrs();
    const filterColumns = cloneDeep(props?.columns).filter((column) =>
      isBoolean(column?.hide)
        ? !column.hide
        : !(isFunction(column?.hide) && column?.hide())
    );
    let checkColumnList = getKeyList(cloneDeep(props?.columns), "label");
    const checkedColumns = ref(getKeyList(cloneDeep(filterColumns), "label"));
    const dynamicColumns = ref(cloneDeep(props?.columns));
    watch(
      () => props.columns,
      () => {
        onReset();
        dynamicColumns.value = cloneDeep(props?.columns);
      }
    );
    const getDropdownItemStyle = computed(() => {
      return (s) => {
        return {
          background:
            s === size.value ? "var(--el-dropdown-menuItem-hover-fill)" : "",
          color:
            s === size.value
              ? "var(--el-text-color-primary)"
              : "var(--el-text-color-regular)",
        };
      };
    });

    const selfhostedTable = ref();
    const tableRef = computed(() => {
      return unref(props.tableRef) || unref(selfhostedTable);
    });
    expose(
      new Proxy(
        {},
        {
          get(_, key) {
            return tableRef.value?.[key];
          },
          has(_, key) {
            return key in (tableRef.value ?? {});
          },
        }
      )
    );

    const iconClass = computed(() => {
      return [
        "text-black",
        "dark:text-white",
        "duration-100",
        "hover:!text-primary",
        "cursor-pointer",
        "outline-none",
      ];
    });

    const topClass = computed(() => {
      return [
        "flex",
        "justify-between",
        "pt-[3px]",
        "px-[11px]",
        "border-0",
        "border-b-[1px]",
        "border-solid",
        "border-[#dcdfe6]",
        "dark:border-[#303030]",
      ];
    });
    const init = async () => {
      if (!props.cacheColumnSort) return;
      dataBase = await openDB("table-columns");
      const res = await readDataByIndexes(
        dataBase,
        "user-table-columns",
        "userIdAndRoute",
        [userInfo.value.id, router.path, props.cacheId || "-"]
      );
      if (!res) {
        primaryKeyValue = await addData(dataBase, "user-table-columns", {
          userId: userInfo.value.id,
          columns: JSON.stringify(dynamicColumns.value),
          route: router.path,
          cacheId: props.cacheId || "-",
        });

        return;
      }
      primaryKeyValue = res.id;
      const columns = JSON.parse(res.columns);
      const oldColumnLabel = columns.map((v) => v.label || v.type);
      const newColumnLabel = props.columns.map((v) => v.label || v.type);
      const extraLabel = newColumnLabel.filter(
        (v) => !oldColumnLabel.includes(v)
      );
      const removeLabel = oldColumnLabel.filter(
        (v) => !newColumnLabel.includes(v)
      );
      // 列长度发生变化那么不再执行
      if (unref(dynamicColumns)?.length !== columns?.length) {
        return;
      }

      let checkeds = res.checkedColumns
        ? JSON.parse(res.checkedColumns)
        : cloneDeep(checkColumnList);

      checkeds = checkeds
        .concat(extraLabel)
        .filter((v) => !removeLabel.includes(v));
      size.value = res.size;
      dynamicColumns.value = sortBy(dynamicColumns.value, (v) =>
        findIndex(
          columns.map((v) => v.prop),
          (vv) => v.prop === vv
        )
      );
      checkColumnList = getKeyList(dynamicColumns.value, "label");
      checkedColumns.value = checkeds;
      dynamicColumns.value.forEach((v) => {
        v.hide = !checkedColumns.value.includes(v.label);
      });
      isIndeterminate.value =
        checkedColumns.value.length < checkColumnList.length &&
        checkedColumns.value.length > 0;
      if (checkedColumns.value.length === checkColumnList.length)
        checkAll.value = true;
      else checkAll.value = false;
    };
    init();
    function onReFresh() {
      loading.value = true;
      emit("refresh");
      delay(() => (loading.value = false), 500);
    }

    function onExpand() {
      isExpandAll.value = !isExpandAll.value;
      toggleRowExpansionAll(props.tableRef.data, isExpandAll.value);
    }

    function toggleRowExpansionAll(data, isExpansion) {
      data.forEach((item) => {
        props.tableRef.toggleRowExpansion(item, isExpansion);
        if (item.children !== undefined && item.children !== null) {
          toggleRowExpansionAll(item.children, isExpansion);
        }
      });
    }

    function handleCheckAllChange(val) {
      checkedColumns.value = val ? checkColumnList : [];
      isIndeterminate.value = false;
      dynamicColumns.value.map((column) =>
        val ? (column.hide = false) : (column.hide = true)
      );
      updateData(dataBase, "user-table-columns", primaryKeyValue, {
        checkedColumns: JSON.stringify(checkedColumns.value),
      });
    }
    function handleUpdateCheck(val) {
      checkedColumns.value = val;
      if (!props.cacheColumnSort) return;
      updateData(dataBase, "user-table-columns", primaryKeyValue, {
        checkedColumns: JSON.stringify(checkedColumns.value),
      });
    }
    function handleCheckedColumnsChange(value) {
      const checkedCount = value.length;
      checkAll.value = checkedCount === checkColumnList.length;
      isIndeterminate.value =
        checkedCount > 0 && checkedCount < checkColumnList.length;
    }

    function handleCheckColumnListChange(val, label) {
      const column = dynamicColumns.value.find((item) => item.label === label);
      column.hide = !val;
    }

    async function onReset() {
      checkAll.value = true;
      isIndeterminate.value = false;
      dynamicColumns.value = cloneDeep(props?.columns);
      checkColumnList = [];
      checkColumnList = await getKeyList(cloneDeep(props?.columns), "label");
      checkedColumns.value = getKeyList(cloneDeep(filterColumns), "label");
      updateData(dataBase, "user-table-columns", primaryKeyValue, {
        userId: userInfo.value.id,
        columns: JSON.stringify(dynamicColumns.value),
        route: router.path,
        size: size.value,
        checkedColumns: JSON.stringify(checkedColumns.value),
      });
    }

    const dropdown = {
      dropdown: () => (
        <el-dropdown-menu class="translation">
          <el-dropdown-item
            style={getDropdownItemStyle.value("large")}
            onClick={() => (size.value = "large")}
          >
            宽松
          </el-dropdown-item>
          <el-dropdown-item
            style={getDropdownItemStyle.value("default")}
            onClick={() => (size.value = "default")}
          >
            默认
          </el-dropdown-item>
          <el-dropdown-item
            style={getDropdownItemStyle.value("small")}
            onClick={() => (size.value = "small")}
          >
            紧凑
          </el-dropdown-item>
        </el-dropdown-menu>
      ),
    };
    const spaceRef = ref();
    /** 列展示拖拽排序 */
    const rowDrop = (event) => {
      event.preventDefault();
      nextTick(() => {
        // const wrapper = document.querySelector('.el-checkbox-group>div')
        Sortable.create(spaceRef.value.$el, {
          animation: 300,
          handle: ".drag-btn",
          onEnd: ({ newIndex, oldIndex, item }) => {
            const targetThElem = item;
            const wrapperElem = targetThElem.parentNode;
            // 如果表格列中包括selection，与dynamicColumns有关的index都需要加1
            const hasSelectionCol = dynamicColumns.value.find(
              (item) => item.type === "selection"
            );
            const oldColumn =
              dynamicColumns.value[hasSelectionCol ? oldIndex + 1 : oldIndex];
            const newColumn =
              dynamicColumns.value[hasSelectionCol ? newIndex + 1 : newIndex];
            if (oldColumn?.fixed || newColumn?.fixed) {
              // 当前列存在fixed属性 则不可拖拽
              const oldThElem = wrapperElem.children[oldIndex];
              if (newIndex > oldIndex) {
                wrapperElem.insertBefore(targetThElem, oldThElem);
              } else {
                wrapperElem.insertBefore(
                  targetThElem,
                  oldThElem ? oldThElem.nextElementSibling : oldThElem
                );
              }
              return;
            }
            const currentRow = dynamicColumns.value.splice(
              hasSelectionCol ? oldIndex + 1 : oldIndex,
              1
            )[0];
            dynamicColumns.value.splice(
              hasSelectionCol ? newIndex + 1 : newIndex,
              0,
              currentRow
            );
            if (!props.cacheColumnSort) return;
            updateData(dataBase, "user-table-columns", primaryKeyValue, {
              userId: userInfo.value.id,
              columns: JSON.stringify(dynamicColumns.value),
              route: router.path,
              size: size.value,
            });
          },
        });
      });
    };

    const isFixedColumn = (label) => {
      return !!dynamicColumns.value.find((item) => item.label === label)?.fixed;
    };

    const reference = {
      reference: () => (
        <Switch
          height="20"
          width="24"
          viewBox="0 0 24 25"
          class={[iconClass.value]}
          onMouseover={(e) => (buttonRef.value = e.currentTarget)}
        />
      ),
    };
    // 获取 pagemodel
    const { fetchData, context } = usePageModelContext();
    // 获取查询按钮
    const KQueryFormButtons = inject(Symbol.for("KQueryFormButtons"), Comment);
    // 处于选择模式，operation 与 buttons 不展示
    const isSelectMode = inject(Symbol.for("k-dialog-context"));
    // 可以通过 FormContext 的方式控制哪个查询条件不显示，可以通过函数的方式控制哪个列不展示
    provide(Symbol.for("KTableBar"), { dynamicColumns, size, data: dataRef });

    return () => {
      const onRefresh = props.onRefresh ?? fetchData;
      // 注入进来的 Columns
      const additionalColumns =
        context?.attrs?.additionalColumns ??
        context?.props?.additionalColumns ??
        [];
      // 列过滤函数，默认只过滤
      const columnsReduceFunc =
        context?.attrs?.columnsReduce ?? context?.props?.columnsReduce;
      const setterColumn = {
        width: 30,
        prop: "columnSetter",
        type: "columnSetter",
        fixed: "right",
        headerAlign: "center",
        align: "right",
        className: "operation_col operation_col__action",
        cellRenderer: () => <Comment />,
        headerRenderer: () => (
          <el-popover
            v-slots={reference}
            placement="bottom-start"
            popper-style={{ padding: 0 }}
            width="160"
            trigger="click"
            disabled={false}
          >
            <el-form class="max-h-600px overflow-y-auto overflow-x-hidden">
              <div
                class={[
                  topClass.value,
                  "sticky",
                  "top-0",
                  "bg-[var(--el-color-white)]",
                  "z-10",
                ]}
              >
                <el-checkbox
                  class="!-mr-1"
                  label="列展示"
                  v-model={checkAll.value}
                  indeterminate={isIndeterminate.value}
                  onChange={(value) => handleCheckAllChange(value)}
                />
                <el-link
                  type="primary"
                  link
                  onClick={() => {
                    onReset();
                    if (!props.cacheColumnSort) return;
                    updateData(
                      dataBase,
                      "user-table-columns",
                      primaryKeyValue,
                      {
                        userId: userInfo.value.id,
                        columns: JSON.stringify(dynamicColumns.value),
                        route: router.path,
                        size: size.value,
                      }
                    );
                  }}
                >
                  重置
                </el-link>
              </div>

              <div class="pt-[6px] pl-[11px]">
                <el-checkbox-group
                  modelValue={checkedColumns.value}
                  onChange={(value) => handleCheckedColumnsChange(value)}
                  onUpdate:modelValue={handleUpdateCheck}
                >
                  <el-space
                    direction="vertical"
                    ref={spaceRef}
                    alignment="flex-start"
                    size={0}
                  >
                    {checkColumnList.map((item) => {
                      return (
                        <div class="flex items-center">
                          <DragIcon
                            class={[
                              "drag-btn w-[16px] mr-2",
                              isFixedColumn(item)
                                ? "!cursor-no-drop"
                                : "!cursor-grab",
                            ]}
                            onMouseenter={(event) => rowDrop(event)}
                          />
                          <el-checkbox
                            key={item}
                            label={item}
                            value={item}
                            onChange={(value) =>
                              handleCheckColumnListChange(value, item)
                            }
                          >
                            <span
                              title={item}
                              class="inline-block w-[120px] truncate hover:text-text_color_primary"
                            >
                              {item}
                            </span>
                          </el-checkbox>
                        </div>
                      );
                    })}
                  </el-space>
                </el-checkbox-group>
              </div>
            </el-form>
          </el-popover>
        ),
      };
      let _dynamicColumns = additionalColumns.concat(dynamicColumns.value, [
        setterColumn,
      ]); // 添加额外的列
      if (columnsReduceFunc) {
        _dynamicColumns = _dynamicColumns.reduce(columnsReduceFunc, []); // 过滤列
      }

      return (
        <>
          <div class="kesplus-table-bar w-[99/100] mt-2 bg-bg_color">
            <div class="flex flex-wrap justify-between w-full !gap-20px items-center k-table-bar-title">
              <div class="contents">
                <el-space
                  wrap
                  class="mx-[var(--page-padding-lr)] my-[var(--page-padding-tb)] k-table-bar-title--buttons"
                >
                  {!isSelectMode
                    ? slots.buttons?.()
                    : (slots.dialogButtons?.() ?? slots["dialog-buttons"]?.())}
                </el-space>
                <span></span>
              </div>
              <div class="flex items-center justify-around k-table-bar-title--query">
                <KQueryFormButtons />
                {slots.title?.()}
                {/* {props.tableRef?.size ? (
                  <>
                    <el-tooltip
                      effect="dark"
                      content={isExpandAll.value ? "折叠" : "展开"}
                      placement="top"
                      disabled={false}
                    >
                      <ExpandIcon
                        class={["w-[16px]", iconClass.value]}
                        style={{
                          transform: isExpandAll.value
                            ? "none"
                            : "rotate(-90deg)",
                        }}
                        onClick={() => onExpand()}
                      />
                    </el-tooltip>
                    <el-divider direction="vertical" />
                  </>
                ) : null}
                {onRefresh && (
                  <>
                    <el-tooltip
                      effect="dark"
                      content="刷新"
                      placement="top"
                      disabled={false}
                    >
                      <RefreshIcon
                        class={[
                          "w-[16px]",
                          iconClass.value,
                          loading.value ? "animate-spin" : "",
                        ]}
                        onClick={() => {
                          onReFresh();
                          onRefresh?.();
                        }}
                      />
                    </el-tooltip>
                    <el-divider direction="vertical" />
                  </>
                )}
                <el-tooltip
                  effect="dark"
                  content="密度"
                  placement="top"
                  disabled={false}
                >
                  <el-dropdown v-slots={dropdown} trigger="click">
                    <CollapseIcon class={["w-[16px]", iconClass.value]} />
                  </el-dropdown>
                </el-tooltip>
                <el-divider direction="vertical" />

               */}
              </div>
              <el-tooltip
                popper-options={{
                  modifiers: [
                    {
                      name: "computeStyles",
                      options: {
                        adaptive: false,
                        enabled: false,
                      },
                    },
                  ],
                }}
                placement="top"
                virtual-ref={buttonRef.value}
                virtual-triggering
                trigger="hover"
                content="列设置"
              />
            </div>
            {slots.default?.({
              size: size.value,
              dynamicColumns: _dynamicColumns,
            }) ?? (
              <KTable
                {...attrs}
                highlightCurrentRow={true}
                ref={selfhostedTable}
              >
                {slots}
              </KTable>
            )}
          </div>
        </>
      );
    };
  },
});
