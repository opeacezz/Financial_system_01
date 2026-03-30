import {
  cloneVNode,
  computed,
  defineComponent,
  getCurrentInstance,
  mergeProps,
  nextTick,
  onBeforeUnmount,
  onMounted,
  renderSlot,
  toRefs,
  unref,
  withMemo,
} from "vue";
import { ElButton, ElPagination, ElTable, ElTableColumn } from "element-plus";
import { debounce, isBoolean, isFunction } from "lodash-es";
import { useDark } from "@vueuse/core";
import { defaultTo, omit, pick, uniqueId } from "lodash-es";
import {
  flattedChildren,
  getFirstValidNode,
  isComment,
  isFragment,
  isTemplate,
  isText,
  isValidElementNode,
} from "element-plus/es/utils/vue/vnode";
import { noop } from "@vueuse/shared";
import { ArrowDown } from "@element-plus/icons-vue";
import { useAccess } from "@kesplus/kesplus";
import { injectConfig } from "../store";
import { sortMap } from "../../../utils/tools";
import Renderer from "../renderer";
import props from "./props";
import { usePageModelContext } from "@@/plugin-platform/utils/hooks";
import { APP_PLACEHOLDER } from "../../../utils/format";

function getChildren(node, depth) {
  if (isComment(node)) return;
  if (isFragment(node) || isTemplate(node)) {
    return depth > 0 ? getFirstValidNode(node.children, depth - 1) : void 0;
  }
  return node;
}

export default defineComponent({
  name: "KesplusTable",
  props,
  inheritAttrs: false,
  emits: ["page-size-change", "page-current-change"],
  setup(props, { slots, attrs, emit, expose }) {
    const key = uniqueId("KesplusTable");
    const {
      columns,
      loading,
      adaptive,
      pagination,
      alignWhole,
      headerAlign,
      loadingConfig,
      adaptiveConfig,
      rowHoverBgColor,
      showOverflowTooltip,
    } = toRefs(props);
    const defaultGlobaleConfig = injectConfig();

    // eslint-disable-next-line no-unused-vars
    const getAlign = (columnList, alignItemList, alignType) => {
      for (const column of columnList) {
        if (alignItemList.includes(column.label)) {
          column.align = alignType;
        }
        if (column.children) {
          getAlign(column.children, alignItemList, alignType);
        }
      }
    };
    /* 使用全局配置表格对齐方式 */

    const isDark = useDark();
    const instance = getCurrentInstance();

    const conditions =
      unref(pagination) &&
      unref(pagination).currentPage &&
      unref(pagination).pageSize &&
      !attrs.disablePagination;

    const convertLoadingConfig = computed(() => {
      if (!unref(loadingConfig)) return;
      const { text, spinner, svg, viewBox } = unref(loadingConfig);
      return {
        "element-loading-text": text,
        "element-loading-spinner": spinner,
        "element-loading-svg": svg,
        "element-loading-svg-view-box": viewBox,
      };
    });

    // const loadingBackground = computed(() => {
    //   if (!unref(loading)) return;
    //   return {
    //     "element-loading-background":
    //       (unref(loadingConfig)?.background ?? isDark.value)
    //         ? "rgba(0, 0, 0, 0.45)"
    //         : "rgba(255, 255, 255, 0.45)",
    //   };
    // });

    const getStyle = computed(() => {
      return Object.assign(
        {
          width: "100%",
          margin: "16px 0",
          display: "flex",
          justifyContent:
            unref(pagination).align === "left"
              ? "flex-start"
              : unref(pagination).align === "center"
                ? "center"
                : "flex-end",
        },
        unref(pagination).style ?? {}
      );
    });

    const handleSizeChange = (val) => {
      unref(pagination).pageSize = val;
      emit("page-size-change", val);
    };

    const getTableRef = () => instance?.proxy?.$refs[`TableRef${unref(key)}`];

    const handleCurrentChange = (val) => {
      unref(pagination).currentPage = val;
      emit("page-current-change", val);
      const table = getTableRef();
      table?.scrollTo(0, 0); // CRM-7730 翻页锚点滚动到第一条
    };

    const renderColumn = (column, index) => {
      const {
        cellRenderer,
        slot,
        isUseOriginOperation, // 操作按钮不使用默认规则，而是slot中原始配置
        headerRenderer,
        headerSlot,
        hide,
        children,
        prop,
        ...args
      } = column;

      if (isFunction(hide) && hide(attrs)) {
        return hide(attrs);
      }

      if (isBoolean(hide) && hide) {
        return hide;
      }

      const defaultSlots = {
        default: (scope) => {
          if (cellRenderer) {
            return (
              <Renderer
                render={cellRenderer}
                params={Object.assign(scope, {
                  index: scope.$index,
                  props,
                })}
              ></Renderer>
            );
          } else if (slot) {
            if (slot === "operation") {
              column.showOverflowTooltip = false;
              column.align = "right";
              column.headerAlign = "right";
              column.className = "operation_col";
              const { children } = renderSlot(
                slots,
                slot,
                Object.assign(scope, {
                  index: scope.$index,
                  props,
                })
              );
              if (!children || isUseOriginOperation) return children;
              const totalButtons = flattedChildren(children)
                // 过滤 comment fragment
                .filter((e) => isValidElementNode(e))
                // 过滤权限点
                .filter((e) => {
                  if (!e.dirs) return true;
                  return e.dirs.every((dir) => {
                    // 是权限点的规范
                    if (
                      typeof dir.value !== "string" ||
                      !dir.value.includes(":")
                    ) {
                      return true;
                    }
                    return unref(useAccess(dir.value));
                  });
                })
                // 修改按钮样式
                .map((e) => {
                  return cloneVNode(e, {
                    text: false,
                    link: true,
                  });
                });
              if (totalButtons.length <= 1) {
                return totalButtons;
              }
              const firstButton = totalButtons.shift();
              // TODO  动态CreateDropDown onClick
              if (totalButtons.length === 1) {
                const childrenContent =
                  totalButtons[0].children.default?.()?.[0].children;
                if (typeof childrenContent === "string") {
                  if (childrenContent.trim().length <= 4) {
                    return totalButtons.concat(firstButton);
                  }
                }
              }
              return (
                <el-space
                  onClick={(e) => {
                    e.stopPropagation();
                    e.preventDefault();
                    getTableRef()?.value?.setCurrentRow?.(scope.row);
                  }}
                >
                  <firstButton />
                  <el-dropdown
                    trigger="click"
                    class="contents"
                    onClick={(e) => {
                      e.stopPropagation();
                    }}
                  >
                    {{
                      default: () => {
                        return (
                          <ElButton
                            type={firstButton.props?.type ?? "warning"}
                            link
                            onClick={(e) => {
                              e.stopPropagation();
                              return false;
                            }}
                          >
                            更多
                          </ElButton>
                        );
                      },
                      dropdown: () => (
                        <el-space
                          direction="vertical"
                          style={{ padding: "8px" }}
                        >
                          {totalButtons}
                        </el-space>
                      ),
                    }}
                  </el-dropdown>
                </el-space>
              );
            }
            return slots?.[slot]?.(
              Object.assign(scope, {
                index: scope.$index,
                props,
                attrs,
              })
            );
          }
        },
      };

      let scopedSlots = headerRenderer
        ? {
            header: (scope) => {
              return (
                <Renderer
                  render={headerRenderer}
                  params={Object.assign(scope, {
                    index: scope.$index,
                    props,
                    attrs,
                  })}
                ></Renderer>
              );
            },
            ...defaultSlots,
          }
        : slots?.[headerSlot]
          ? {
              header: (scope) => {
                return slots?.[headerSlot]?.(
                  Object.assign(scope, {
                    index: scope.$index,
                    props,
                    attrs,
                  })
                );
              },
              ...defaultSlots,
            }
          : defaultSlots;

      if (children?.length > 0) {
        scopedSlots = children.map(renderColumn);
      }
      const align = computed(() => {
        // eslint-disable-next-line no-unused-vars
        const defaultGlobalAlign = defaultGlobaleConfig.columnAlign;
        const columnInstanceAlign = column?.align;
        const tableDefaultAlign = unref(alignWhole);
        /**
         * 如果传入列的对齐方式直接使用列的对齐方式
         */
        if (columnInstanceAlign) return columnInstanceAlign;
        /**
         * 如果传入了表格的默认对齐方式，直接使用表格的默认对齐方式。已把默认值设置为null
         */
        if (tableDefaultAlign) return tableDefaultAlign;
        if (isFunction(defaultGlobaleConfig.columnAlign)) {
          return defaultGlobaleConfig.columnAlign(column);
        }
        const keyName = isFunction(prop) && prop(index) ? prop(index) : prop;
        return defaultGlobaleConfig.columnAlign[keyName] || "left";
      });
      const minWidth = !column.type
        ? Math.max(
            Number.parseInt(column.minWidth ?? column["min-width"] ?? 0),
            140
          )
        : (column.minWidth ?? column["min-width"]);

      column.formatter ??= (_, __, cell) =>
        defaultTo(cell, APP_PLACEHOLDER);
      return (
        <ElTableColumn
          key={index}
          {...args}
          prop={isFunction(prop) && prop(index) ? prop(index) : prop}
          align={unref(align)}
          minWidth={minWidth}
          headerAlign={
            column?.headerAlign ? column.headerAlign : unref(headerAlign)
          }
          showOverflowTooltip={false}
        >
          {scopedSlots}
        </ElTableColumn>
      );
    };

    const getTableDoms = () => getTableRef().$refs;

    const setAdaptive = async () => {
      await nextTick();
      const tableWrapper = getTableDoms().tableWrapper;
      const offsetBottom = unref(adaptiveConfig).offsetBottom ?? 96;
      tableWrapper.style.height = `${
        window.innerHeight -
        tableWrapper.getBoundingClientRect().top -
        offsetBottom
      }px`;
    };

    const debounceSetAdaptive = debounce(
      setAdaptive,
      unref(adaptiveConfig).timeout ?? 60
    );

    const setHeaderSticky = async (zIndex = 100) => {
      await nextTick();
      const headerStyle = getTableDoms().tableHeaderRef.$el.style;
      headerStyle.position = "sticky";
      headerStyle.top = 0;
      headerStyle.zIndex = zIndex;
    };

    onMounted(() => {
      nextTick(() => {
        // if (unref(rowHoverBgColor)) {
        //   getTableDoms().tableWrapper.style.setProperty(
        //     "--el-table-row-hover-bg-color",
        //     unref(rowHoverBgColor),
        //     "important"
        //   );
        // }

        if (unref(adaptive)) {
          setAdaptive();
          window.addEventListener("resize", debounceSetAdaptive);
          const hasFixHeader = Reflect.has(unref(adaptiveConfig), "fixHeader");
          if (hasFixHeader && !unref(adaptiveConfig).fixHeader) {
            return void 0;
          } else {
            setHeaderSticky(unref(adaptiveConfig).zIndex ?? 100);
          }
        }
      });
    });

    onBeforeUnmount(() => {
      if (unref(adaptive)) {
        window.removeEventListener("resize", debounceSetAdaptive);
      }
    });

    expose({
      /** 获取表格实例 */
      getTableRef,
      /** 获取表格多个`Dom`元素 */
      getTableDoms,
      /** 设置表格自适应高度 */
      setAdaptive,
      /** 设置表头为 `sticky` 布局 */
      setHeaderSticky,
    });
    const plainAttrs = omit(attrs, [
      "columns",
      "loading",
      "alignwhole",
      "headeralign",
      "rowhoverbgcolor",
      "pagination",
      "paginationsmall",
      "adaptive",
      "adaptiveconfig",
    ]);
    // 获取pagemodel上下文用于直接与业务联动
    const { context } = usePageModelContext();
    const renderTable = (ctx, cache) => {
      return withMemo(
        [unref(columns.length), props.data, unref(loading)],
        () => (
          <>
            <ElTable
              {...mergeProps(
                {
                  onRowClick: (...args) => context?.emit("row-click", ...args),
                  onRowDblclick: (...args) =>
                    context?.emit("row-dblclick", ...args),
                },
                props
              )}
              {...plainAttrs}
              tableLayout="fixed"
              headerCellClassName={({ column }) => {
                if (sortMap.has(column.property)) {
                  column.order = sortMap.get(column.property);
                }
              }}
              v-loading={unref(loading)}
              {...unref(convertLoadingConfig)}
              ref={`TableRef${unref(key)}`}
            >
              {{
                default: () => unref(columns)?.map?.(renderColumn),
                append: () => slots.append && slots.append(),
                empty: () => slots.empty && slots.empty(),
              }}
            </ElTable>
            {conditions ? (
              <ElPagination
                {...attrs}
                class="kesplus-pagination"
                style={unref(getStyle)}
                {...unref(pagination)}
                size={props.size || "default"}
                layout={
                  unref(pagination).layout ??
                  "total, sizes, prev, pager, next, jumper"
                }
                pageSizes={unref(pagination).pageSizes ?? [10, 20, 30, 50, 100]}
                onSizeChange={(val) => handleSizeChange(val)}
                onCurrentChange={(val) => handleCurrentChange(val)}
              ></ElPagination>
            ) : null}
          </>
        ),
        cache
      );
    };
    return (ctx, _cache) => (
      <div
        class="kesplus-table"
        style="width:100%"
      >
        {renderTable(ctx, _cache)}
      </div>
    );
  },
});
