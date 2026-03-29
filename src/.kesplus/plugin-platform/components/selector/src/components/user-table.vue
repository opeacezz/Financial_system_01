<template>
  <div class="user-selector-container">
    <div class="opt">
      <div class="left">
        <el-input v-model="query.blurry" placeholder="请输入姓名进行搜索" @keyup.enter="fetchData">
          <template #append>
            <el-button :icon="Search" @click="fetchData" />
          </template>
        </el-input>
      </div>
      <div class="right">
        <el-tag>{{ query.deptName }}</el-tag>
      </div>
    </div>
    <div class="table-container">
      <KTable border row-key="id" align-whole="center" ref="tableRef" :show-overflow-tooltip="false" table-layout="auto"
        :loading="loading" size="small" height="100%" :data="listData" :columns="columns"
        :style="{ '--is-multiple-select': multiple ? 'inherit' : 'none' }"
        :pagination="{ ...pagination, layout: 'sizes,total, pager, next' }" pagination-small :pager-count="4"
        @page-size-change="handlePageSizeChange" @select="handleSelectAll" @row-click="handleSelect"
        @select-all="handleSelectAll" @page-current-change="handleCurrentPageChange">
      </KTable>
    </div>
  </div>
</template>

<script setup>
import { isEqual } from "lodash-es";
import { Search } from "@element-plus/icons-vue";
import { computed, ref, watch, nextTick, toRef } from "vue";
import { UserApi } from "@@/plugin-platform/pages/user/utils/api";
import { usePageModel } from "@kesplus/kesplus";

const userSelectList = defineModel({
  default: [],
});
const props = defineProps({
  multiple: {
    type: Boolean,
    default: false,
  },
  query: {
    type: Object,
  },
});



const emits = defineEmits(['selection-change'])

const tableRef = ref();
const {
  queryForm,
  resetForm,
  loading,
  listData,
  pagination,
  handlePageSizeChange,
  handleCurrentPageChange,
  fetchData,
} = usePageModel({
  queryForm: {
    ...props.query,
  },
  pageSize: 10,
  fetch: async (_pager) => {
    const callback = await UserApi.getUserList({
      ...queryForm,
      ...props.query,
      page: _pager.currentPage,
      size: _pager.pageSize,
      orderColumns: 'deptCode-asc'
    });
    return {
      totalElements: callback?.totalElements ?? 0,
      content: callback?.content || [],
    };
  },
});

watch(
  () => props.query,
  fetchData,
  { deep: true, immediate: true },
);

const columns = [
  {
    label: "",
    type: "selection",
    align: "center",
    width: "28px",
    showOverflowTooltip: false,
  },

  {
    label: "姓名",

    prop: "realName",

    align: "center",
  },
  {
    label: "部门",

    prop: "deptName",

    align: "center",
  },
];

const userMapRef = computed(() => {
  const userIdsMap = new Map()
  userSelectList.value.forEach(user => {
    userIdsMap.set(user.id, user)
  })
  nextTick(toggleSelectionByData)
  return userIdsMap
})

watch([listData, userSelectList], toggleSelectionByData, { deep: true })

function toggleSelectionByData() {
  nextTick(() => {
    const tableInstance = tableRef.value.getTableRef();
    tableInstance.clearSelection();
    tableInstance.data
      .filter(user => userMapRef.value.has(user.id))
      .forEach(user => {
        tableInstance.toggleRowSelection(user, true)
      })
  })
}

function handleSelect(user) {
  if (props.multiple) {
    if (userMapRef.value.has(user.id)) {
      userMapRef.value.delete(user.id)
      userSelectList.value = Array.from(userMapRef.value.values())
    } else {
      userSelectList.value = userSelectList.value.concat([user])
    }
  } else {
    userSelectList.value = [user]
  }
}

function handleSelectAll(users) {
  if (!users.length) {
    listData.value.forEach(user => {
      userMapRef.value.delete(user.id)
      userSelectList.value = Array.from(userMapRef.value.values())
    })
    return
  }
  if (!props.multiple) {
    userSelectList.value = [users.at(-1)]
    return
  }
  const selectedIds = new Set(userMapRef.value.keys());
  listData.value.forEach(user => {
    selectedIds.delete(user.id);
  });
  userSelectList.value = userSelectList.value.filter(user => selectedIds.has(user.id)).concat(users);
}

// let oldRows = [];

// function handleSelectionChange(row) {
//   const tableInstance = tableRef.value.getTableRef();
//   if (!props.multiple) {
//     tableInstance.clearSelection();
//     if (row.id !== userSelectList.value?.[0]?.id) {
//       tableInstance.toggleRowSelection(row, true);
//       userSelectList.value = [row];
//     } else {
//       userSelectList.value = [];
//     }
//     return;
//   }
//   const index = findDataIndex(userSelectList.value, row);
//   if (index >= 0) {
//     tableInstance.toggleRowSelection(row, false);
//     userSelectList.value = userSelectList.value.filter((v) => row.id !== v.id);
//     return;
//   }
//   tableInstance.toggleRowSelection(row, true);
//   userSelectList.value.push(row);
// }

// function handleSelections(rows) {
//   const tableInstance = tableRef.value.getTableRef();
//   if (!rows?.length) {
//     tableInstance.clearSelection();
//     const ids = userSelectList.value
//       .filter((v) => listData.value.map((v) => v.id).includes(v.id))
//       .map((v) => v.id);
//     if (ids.length) {
//       userSelectList.value = userSelectList.value.filter(
//         (v) => !ids.includes(v.id),
//       );
//     }
//     return;
//   }
//   if (!props.multiple) {
//     if (!userSelectList.value?.length) {
//       userSelectList.value = [rows[0]];
//     } else {
//       const newValue = rows.find(
//         (v) => !userSelectList.value.map((v) => v.id).includes(v.id),
//       );
//       const oldValue = rows.find((v) =>
//         userSelectList.value.map((v) => v.id).includes(v.id),
//       );
//       userSelectList.value = [newValue];
//       newValue && tableInstance.toggleRowSelection(newValue, true);
//       oldValue && tableInstance.toggleRowSelection(oldValue, false);
//     }
//     return;
//   }
//   const addRows = rows.filter(
//     (v) => !userSelectList.value.map((v) => v.id).includes(v.id),
//   );

//   userSelectList.value = [...userSelectList.value, ...addRows];
//   nextTick(() => {
//     oldRows = rows;
//   });
// }

// const findDataIndex = (dataList, data) => {
//   for (const index in dataList) {
//     if (isEqual(dataList[index].id, data.id)) return Number(index);
//   }
//   return -1;
// };

// function handleSelectAll(rows) {
//   if (!props.multiple) {
//     const tableInstance = tableRef.value.getTableRef();
//     tableInstance.clearSelection();
//     userSelectList.value[0] &&
//       tableInstance.toggleRowSelection(userSelectList.value[0], true);
//     return;
//   }
//   if (!rows?.length) {
//     userSelectList.value = userSelectList.value.filter(
//       (v) => !oldRows.map((v) => v.id).includes(v.id),
//     );
//   } else {
//     rows.forEach((v) => {
//       if (!userSelectList.value.map((v) => v.id).includes(v.id))
//         userSelectList.value.push(v);
//     });
//   }
//   nextTick(() => {
//     oldRows = rows;
//   });
// }

// watch(listData, () => {
//   const tableInstance = tableRef.value.getTableRef();
//   nextTick(() => {
//     userSelectList.value.forEach((row) => {
//       const item = listData.value?.find((v) => v.id === row?.id);
//       item && tableInstance.toggleRowSelection(item, true);
//     });
//   });
// });



defineExpose({})
</script>
<style lang="scss" scoped>
.user-selector-container {
  height: calc(67vh - 80px);
  border: 1px solid var(--el-border-color);
  border-radius: var(--el-border-radius-base);
  display: flex;
  flex-direction: column;

  .opt {
    display: flex;
    margin: 10px;
    // max-width: 220px;
    padding: 0;
    gap: 16px;
  }

  .table-container {
    background: var(--el-bg-color);
    flex: 1;
    min-height: 0;

    .kesplus-table {
      height: 100%;
      display: flex;
      flex-direction: column;
    }
  }

  .table {
    width: calc(100% - 20px);
  }

  .page {
    display: flex;
    flex-direction: row-reverse;
    height: 20px;
  }

  .display-dept {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 0 10px;
    border-bottom: 1px solid #cecece;
  }
}

// 多选时候展示
:deep(thead) {
  .el-checkbox {
    display: var(--is-multiple-select);
  }
}

.mr-10 {
  margin-right: 10px;
}

.right {
  display: flex;
  align-items: center;
  justify-content: center;
}
</style>
