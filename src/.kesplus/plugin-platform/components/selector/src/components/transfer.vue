<template>
  <div class="treeTransfer">
    <div class="left">
      <div class="list">
        <div class="tools">
          <el-checkbox v-if="props.treeProps.showCheckbox" class="mr10" :model-value="selectAll"
            @update:model-value="handleSelectAll">全选</el-checkbox>
          <el-input v-model="searchInput" placeholder="请输入部门名称进行搜索" @keyup.enter="handleSearch">
            <template #append>
              <el-button :icon="Search" @click="handleSearch" />
            </template>
          </el-input>
        </div>
        <el-scrollbar>
          <el-tree ref="leftTree" :node-key="props.nodeKey" check-strictly v-bind="useTreeProps()" :props="{
            isLeaf: (row) => {
              return !row.hasChildren;
            },
            label: 'name',
          }" :data="selectTree" @check="handleSelect" @node-click="(node) => emit('node-click', node)">
            <template #default="{ node, data }">
              <ElSpace style="vertical-align: middle">
                <el-icon color="var(--el-color-warning)" v-if="data.hasChildren">
                  <OfficeBuilding />
                </el-icon>
                <el-icon color="var(--el-color-warning)" v-else>
                  <Memo />
                </el-icon>
                <el-text> {{ data.name }} </el-text>
              </ElSpace>
            </template>
          </el-tree>
        </el-scrollbar>
      </div>
    </div>

    <template v-if="$slots.default">
      <div class="right">
        <slot> </slot>
      </div>
    </template>
  </div>
  <div class="display-selected-container mt-10">
    <slot name="main"></slot>
  </div>
</template>

<script setup>
import { nextTick, ref, watch } from "vue";
import { Search } from "@element-plus/icons-vue";

defineOptions({
  inheritAttrs: false,
});
const props = defineProps({
  requestMethod: {
    type: Function,
    required: false,
    default: () => undefined,
  },
  searchRequestMethod: {
    type: Function,
    required: false,
    default: () => undefined,
  },
  treeProps: {
    type: Object,
    default: () => ({
      props: { label: "name", children: "children" },
      showCheckbox: false,
    }),
  },
  label: {
    default: "deptName",
    type: String,
  },
  nodeKey: {
    default: "id",
    type: String,
  },
  defaultRequestParams: {
    type: String,
    default: "0",
  },
  multiple: {
    type: Boolean,
    default: false,
  },
});

const useTreeProps = () => {
  if (props.treeProps.lazy) {
    return { ...props.treeProps, load: loadNode };
  } else {
    return props.treeProps;
  }
};
const emit = defineEmits(["cancel", "confirm", "node-click", "inited"]);
const leftTree = ref();
const selectAll = ref(false);
const searchInput = ref("");
const selectTree = ref([]);
const deptSelectList = defineModel();
let firstLoad = true;
const loadNode = async (node, resolve) => {
  try {
    const res = await props.requestMethod(
      node.data?.id ?? props.defaultRequestParams,
    );
    if (firstLoad) {
      emit("node-click", res[0]);

      nextTick(() => {
        firstLoad &&
          leftTree.value?.getNode?.(res?.[0][props.nodeKey])?.expand?.();
        firstLoad = false;
      });
    }

    leftTree.value.setCheckedKeys(
      deptSelectList.value?.map((v) => v.value) ?? [],
    );

    resolve(res ?? []);
  } catch (error) {
    console.error(error);
  }
};

const formatNode = (node) => {
  return { label: node[props.label], value: node[props.nodeKey], ...node };
};

const handleSelectAll = (status) => {
  const _deepSet = (node) => {
    leftTree.value.setChecked(node, status);
    if (node.children && node.children.length)
      node.children.forEach((v) => _deepSet(v));
  };
  selectTree.value.forEach((v) => {
    _deepSet(v);
  });
  selectAll.value = status;
  if (status)
    deptSelectList.value = leftTree.value
      .getCheckedNodes()
      .map((v) => formatNode(v));
  else deptSelectList.value = [];
};

const handleSelect = (nodeData) => {
  if (!props.multiple) {
    if (deptSelectList.value[0]?.value === nodeData?.[props.nodeKey]) {
      leftTree.value.setChecked(nodeData[props.nodeKey], false);
      deptSelectList.value = [];
      return;
    }
    leftTree.value.setChecked(deptSelectList.value[0]?.value, false);
    deptSelectList.value = [formatNode(nodeData)];
    return;
  }
  if (
    !deptSelectList.value.map((v) => v.value).includes(nodeData[props.nodeKey])
  )
    deptSelectList.value.push(formatNode(nodeData));
  else {
    deptSelectList.value = deptSelectList.value.filter(
      (v) => v.value !== nodeData[props.nodeKey],
    );
    leftTree.value.setChecked(nodeData[props.nodeKey], false);
    selectAll.value = false;
  }
};

const handleSearch = async () => {
  try {
    const res = await props.searchRequestMethod(searchInput.value);
    selectTree.value = res;
    if (!deptSelectList.value || !Array.isArray(deptSelectList.value)) return;
    nextTick(() => {
      deptSelectList.value.forEach((v) => {
        leftTree.value.setChecked(v.value, true, true);
      });
    });
  } catch (error) {
    console.error(error);
  }
};

const init = async () => {
  if (!props.treeProps.lazy) {
    try {
      const res = await props.requestMethod(props.defaultRequestParams);
      selectTree.value = res;
      nextTick(() => {
        // 默认展开第一级
        res.map((e) => {
          leftTree.value?.getNode?.(e[props.nodeKey])?.expand?.();
        });
      });
      if (!deptSelectList.value || !Array.isArray(deptSelectList.value)) return;
      nextTick(() => {
        deptSelectList.value.forEach((v) => {
          leftTree.value.setChecked(v.value, true, true);
        });
      });
    } catch (error) {
      console.error(error);
    }
  }
};

watch(
  () => searchInput.value,
  async () => {
    if (!searchInput.value) {
      try {
        handleSearch();
      } catch (error) {
        console.error(error);
      }
    }
  },
);

init();

defineExpose({
  setChecked: (nodeKey, status) => {
    if (!status) selectAll.value = false;
    leftTree.value.setChecked(nodeKey, status);
  },
  clearAllSelect: () => {
    deptSelectList.value.forEach((v) => {
      leftTree.value.setChecked(v.value, false, true);
    });
  },
  getSelected: () => {
    return leftTree.value.getCheckedNodes();
  },
});
</script>

<style scoped lang="scss">
.mt-10 {
  margin-top: 10px;
}

.mr10 {
  margin-right: 10px;
}

:deep(.el-button) {
  .el-icon {
    pointer-events: none;
  }
}

.treeTransfer {
  min-width: 30rem;
  display: flex;
  justify-content: space-between;

  gap: 10px;

  .mg10 {
    margin: 10px;
  }

  .right {
    flex: 1;
    // width: calc((100% - 60px) / 2);
    border: 1px solid var(--el-border-color);
    border-radius: var(--el-border-radius-base);
    overflow: hidden;
  }

  .left {
    flex: 1;
    // width: calc((100% - 60px) / 2);
    border: 1px solid var(--el-border-color);
    border-radius: var(--el-border-radius-base);
    overflow: hidden;
    background: var(--el-bg-color);
    ;

    .treeTit {
      line-height: 32px;
      color: var(--el-text-color-secondary);
      background: var(--el-bg-color-page);
      padding-left: 20px;
    }

    .list {
      padding: 10px;
      height: calc(67vh - 80px);
      background: var(--el-bg-color);
      display: flex;
      flex-direction: column;
      gap: 10px;

      .tools {
        display: flex;
      }
    }
  }

  .btn {
    margin: 0;
    padding: 0;
  }
}
</style>
