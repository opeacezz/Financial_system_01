import {
  usePageModelContext,
} from "@@/plugin-platform/utils/hooks";
import {
  Comment,
  computed,
  defineComponent,
  inject,
  mergeProps,
  onMounted,
  onUnmounted,
  provide,
  ref,
  renderSlot,
  unref,
} from "vue";
import { KDesign, KFormGrid } from "@kesplus/design-components";
import "./index.scss";
import { createReusableTemplate, useDraggable, useElementBounding } from "@vueuse/core";

import { Search } from "@element-plus/icons-vue";

const PROVIDE_RESIZE_KEY = "k-nav-resize";

export const KQueryList = defineComponent((props, { slots, attrs }) => {
  const prefix = inject(Symbol.for("prefix"), "k-query-");
  const isShowCondition = ref(false);
  provide(Symbol.for("KQueryList"), isShowCondition);

  const [DefineConditionalButtons, KQueryFormButtons]
    = createReusableTemplate();
  provide(Symbol.for("KQueryFormButtons"), KQueryFormButtons);
  const width = ref(250);
  const handleResize = (rewidth) => {
    width.value = rewidth;
  };
  provide(PROVIDE_RESIZE_KEY, handleResize);
  return () => {
    let { children } = renderSlot(slots, "default");
    children = Array.from(children);
    let _KQueryForm = <Comment />;
    const queryFormIndex = children.findIndex(
      // eslint-disable-next-line no-use-before-define
      (child) => child.type === KQueryForm,
    );
    if (queryFormIndex !== -1) {
      _KQueryForm = children.splice(queryFormIndex, 1);
    }
    return (
      <div style={{ display: "contents" }}>
        <DefineConditionalButtons>
          {!unref(isShowCondition) && _KQueryForm}
          {queryFormIndex >= 0 && (
            <el-button
              class="my-[var(--page-padding-tb)]"
              type={unref(isShowCondition) ? "primary" : void 0}
              plain
              onClick={() => (isShowCondition.value = !unref(isShowCondition))}
            >
              {isShowCondition.value ? "合并" : "展开"}
            </el-button>
          )}
        </DefineConditionalButtons>
        <KDesign.Page
          {...mergeProps(attrs, {
            noPadding: attrs.noPadding === undefined ? true : attrs.noPadding,
          })}
          class={prefix.concat("list")}
          minHeight="var(--kesplus-page-content-height, auto)"
          style={{ "--k-query-nav-width": `${width.value}px` }}
        >
          {unref(isShowCondition) && _KQueryForm}
          {children}
        </KDesign.Page>
      </div>
    );
  };
}, {});

export const KQueryForm = Object.assign(
  defineComponent(
    (props, { slots, attrs }) => {
      const prefix = inject(Symbol.for("prefix"), "k-query-");
      const { queryForm, resetForm, loading, fetchData, hasPermission }
        = usePageModelContext();
      const gridRef = ref();

      const isShowCondition = inject(Symbol.for("KQueryList"));

      function isDefault(element) {
        const isDefault = element.getAttribute("is-default");
        return isDefault === "true";
      }

      // 收集用户原始配置的每列的占比
      const hasDefault = computed(() => {
        const grid = gridRef.value?.gridInstance;
        if (!grid) {
          return false;
        }
        return grid.children.value.some((child) => isDefault(child.element));
      });

      function shouldVisible(node, grid) {
        if (hasDefault.value) {
          return isDefault(node.element);
        }
        if (node.index === 0) {
          return true;
        }
        // if (maxRows.value === Infinity) return true;
        // if (node.index === grid.childSize - 1) return true;
        return node.index < grid.columns.value - 1;
      }

      function handleKeyup(event) {
        if (event.key.toLowerCase() === "enter") {
          fetchData();
          event.stopPropagation();
        }
      }
      function renderButtons() {
        return (
          <el-form-item>
            <el-space class={["w-full", "justify-start"]} wrap>
              {hasPermission() && (
                <el-button
                  plain={true}
                  loading={loading.value}
                  onClick={fetchData}
                  icon={Search}
                >
                  查询
                </el-button>
              )}
              {unref(isShowCondition) && (
                <el-button onClick={resetForm}>重置</el-button>
              )}
              {renderSlot(slots, "actions")}
            </el-space>
          </el-form-item>
        );
      }

      return () => {
        return (
          <KDesign.Section class={prefix.concat("form")}>
            <KDesign.Block>
              <el-form
                model={queryForm}
                onSubmit={(e) => {
                  e.stopPropagation();
                  e.preventDefault();
                }}
                onKeyup={handleKeyup}
                class="!gap-10px flex"
              >
                <KFormGrid
                  class="flex-1"
                  shouldVisible={
                    unref(isShowCondition) ? void 0 : shouldVisible
                  }
                  ref={gridRef}
                  rowGap={10}
                  columnGap={10}
                  minWidth={250}
                  maxWidth={350}
                  minColumns={
                    unref(isShowCondition) ? void 0 : Number(props.columns)
                  }
                  maxColumns={
                    unref(isShowCondition) ? void 0 : Number(props.columns)
                  }
                  strictAutoFit={true}
                >
                  {renderSlot(slots, "default", {
                    isShowCondition: unref(isShowCondition),
                  })}
                  {unref(isShowCondition) && renderButtons()}
                </KFormGrid>
                {!unref(isShowCondition) && renderButtons()}
              </el-form>
            </KDesign.Block>
          </KDesign.Section>
        );
      };
    },
    {
      name: "QueryForm",
      props: {
        columns: { type: [Number, String], default: 1 },
      },
    },
  ),
  { typeMark: "Section" },
);

export const KQueryNav = Object.assign(
  defineComponent(
    (props, { slots, attrs }) => {
      const prefix = inject(Symbol.for("prefix"), "k-query-");
      const resize = inject(PROVIDE_RESIZE_KEY, () => 250);
      const navRef = ref();
      // const { width } = useElementSize(navRef.value?.$el);
      let width = 250;
      onMounted(() => {
        width = navRef.value?.$el.clientWidth;
      });
      const draggingElement = ref()
      const result = useDraggable(draggingElement, {
        axis: 'x',
        onMove: (e) => {
          resize(Math.max(width, e.x - left.value));
        }
      })
      const { left } = useElementBounding(computed(() => navRef.value?.$el))

      return () => {
        return (
          <>
            <KDesign.Page.Nav
              ref={navRef}
              {...props}
              class={[prefix.concat("nav"), "relative"]}
            >
              <KDesign.Section>
                {renderSlot(slots, "default", { ...attrs })}
              </KDesign.Section>
              {props.resizable !== false && <div
                ref={draggingElement}
                class={`absolute h-full right-0 hover:bg-[var(--el-color-primary)] rounded cursor-ew-resize w-3px ${result.isDragging.value ? 'bg-[var(--el-color-primary)]' : ''}`}
              />}
            </KDesign.Page.Nav>
          </>
        );
      };
    },
    {
      props: {
        width: { type: String, default: "var(--k-query-nav-width, 200px)" },
        resizable: { type: Boolean, default: true },
      },
    },
  ),
  { typeMark: "Nav" },
);

export const KQueryTable = Object.assign(
  defineComponent((props, { slots, attrs }) => {
    return () => {
      return (
        <KDesign.Section class="k-query-table">
          {renderSlot(slots, "default", { ...attrs })}
        </KDesign.Section>
      );
    };
  }, {}),
  { typeMark: "Section" },
);

export const KQueryAside = Object.assign(
  defineComponent(
    (props, { slots, attrs }) => {
      const prefix = inject(Symbol.for("prefix"), "k-query-");

      return () => {
        return (
          <KDesign.Page.Aside {...props} class={prefix.concat("aside")}>
            <KDesign.Section>{renderSlot(slots, "default")}</KDesign.Section>
          </KDesign.Page.Aside>
        );
      };
    },
    {
      props: {
        width: { type: String, default: "var(--k-query-aside-width, 200px)" },
      },
    },
  ),
  { typeMark: "Aside" },
);
