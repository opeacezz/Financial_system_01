<script lang="jsx">
import { renderSlot, unref } from "vue";
import { KesplusTable } from "@@/plugin-platform/core";
import { usePageModelContext } from "@@/plugin-platform/utils/hooks";

// import {
//   ElCard,
//   ElForm,
//   ElFormItem,
//   ElPagination,
//   ElSpace,
//   ElCheckbox,
//   ElScrollbar,
// } from "element-plus";
// import { get } from "lodash-es";

// const RowRenderer = defineComponent(
//   (props, { slots, emit }) => {
//     function renderColumn(column, row) {
//       return (
//         <ElFormItem class="flex !flex-row">
//           {{
//             label: () => {
//               const label =
//                 column.headerRenderer?.(column) ?? column.label ?? "";
//               return label.concat(" : ");
//             },
//             default: () => {
//               const content =
//                 column.formatter?.(row) ??
//                 column.cellRenderer?.({ row, index: props.index }) ??
//                 get(row, column.prop);
//               return content || "-";
//             },
//           }}
//         </ElFormItem>
//       );
//     }

//     return () => {
//       return (
//         <ElCard shadow="hover">
//           {{
//             default: () => {
//               return (
//                 <ElForm
//                   model={props.row}
//                   labelWidth="auto"
//                 >
//                   {props.columns
//                     .slice(0, 5)
//                     // 过滤掉排序和筛选列
//                     .filter((col) => !col.type)
//                     .map((col) => renderColumn(col, props.row))}
//                 </ElForm>
//               );
//             },
//             header: () => {
//               return (
//                 <div class="flex items-center justify-between">
//                   <span class="flex items-center gap-2">
//                     <ElCheckbox
//                       modelValue={props.selected.includes(props.row)}
//                       onChange={(value) => {
//                         emit("selectionChange", value ? [props.row] : []);
//                       }}
//                     />
//                   </span>
//                   <span>
//                     {renderSlot(slots, "operation", { row: props.row })}
//                   </span>
//                 </div>
//               );
//             },
//           }}
//         </ElCard>
//       );
//     };
//   },
//   {
//     props: {
//       columns: { type: Array, default: () => [] },
//       row: { type: Object, default: () => ({}) },
//       index: { type: Number, default: 0 },
//       selected: { type: Array, default: () => [] },
//     },
//     emits: ["selectionChange"],
//   }
// );

export default defineComponent(
  (_, { attrs, slots, emit, expose }) => {
    //   const { width } = document.body.getBoundingClientRect();
    //   const selected = shallowRef([]);
    const componentRef = ref();
    expose(
      new Proxy(
        {},
        {
          get(_, key) {
            return componentRef.value?.[key];
          },
          has(_, key) {
            return key in (componentRef.value ?? {});
          },
        }
      )
    );

    const {
      queryForm,
      resetForm,
      fetchData,
      hasPermission,
      loading,
      listData,
      pagination,
      handelSortChange,
      handleSelectionChange,
      handlePageSizeChange,
      handleCurrentPageChange,
    } = usePageModelContext();

    const { dynamicColumns, size, data } = inject(Symbol.for("KTableBar"), {});

    return () => {
      // if (width < 760) {
      //   return (
      //     <>
      //       <ElScrollbar
      //         class="w-full flex-1"
      //         height="100%"
      //       >
      //         <ElSpace
      //           fill
      //           direction="vertical"
      //           class="w-full"
      //         >
      //           {attrs.data.map((row, index) => {
      //             return renderSlot(
      //               slots,
      //               "mobile",
      //               { row, $index: index },
      //               () => [
      //                 <RowRenderer
      //                   selected={selected.value}
      //                   columns={attrs.columns}
      //                   row={row}
      //                   index={index}
      //                   vSlots={slots}
      //                   onSelectionChange={(value) => {
      //                     emit("selection-change", value);
      //                     selected.value = value;
      //                   }}
      //                 />,
      //               ]
      //             );
      //           })}
      //         </ElSpace>
      //       </ElScrollbar>

      //       <ElPagination
      //         {...attrs}
      //         class="kesplus-pagination pt-2"
      //         layout={"total, sizes, prev, pager, next, jumper"}
      //         {...unref(attrs.pagination)}
      //         pageSizes={unref(attrs.pagination)?.pageSizes ?? [5, 10, 15, 20]}
      //         onSizeChange={(val) => attrs.onPageSizeChange(val)}
      //         onCurrentChange={(val) => attrs.onPageCurrentChange(val)}
      //       />
      //     </>
      //   );
      // }
      delete slots._;
      return h(
        KesplusTable,
        {
          border: true,
          rowKey: "id",
          alignWhole: "center",
          showOverflowTooltip: true,
          tableLayout: "auto",
          loading: unref(loading),
          size: unref(size),
          height: "100%",
          columns: unref(dynamicColumns) ?? [],
          pagination: unref(pagination),
          paginationSmall: unref(size) === "small",
          headerCellStyle: {
            color: "var(--el-text-color-primary)",
          },
          adaptive: false,
          onPageSizeChange: handlePageSizeChange,
          onPageCurrentChange: handleCurrentPageChange,
          onSortChange: handelSortChange,
          onSelectionChange: handleSelectionChange,
          ...attrs,
          ref: componentRef,
          // 逐级配置
          data: unref(attrs.data) ?? unref(data) ?? unref(listData) ?? [],
        },
        slots
      );
    };
  },
  {
    inheritAttrs: false,
  }
);
</script>

<style lang="scss" scoped>
:deep(.el-card) {
  .el-form {
    &-item {
      &:last-of-type {
        margin-bottom: 0;
      }
    }
  }
}
</style>
