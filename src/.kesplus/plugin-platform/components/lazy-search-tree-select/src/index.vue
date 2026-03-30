<template>
  <el-tree-select
    v-bind="props.treeSelectProps"
    ref="treeRef"
    v-model="treeValue"
    :props="props.treeProps"
    :data="treeData"
    filterable
    check-strictly
    :placeholder="props.placeholder"
    value-key="id"
    node-key="id"
    remote
    remote-show-suffix
    @update:model-value="
      (selectedValue) => $emit('update:model-value', selectedValue)
    "
    :filter-method="remoteMethod"
    lazy
    :load="loadOptions"
    :loading="treeloading"
    :multiple="props.multiple"
    clearable
    :style="{
      width: '100%',
    }"
    @node-click="(...args) => $emit('node-click', args)"
    @check-change="(...args) => $emit('check-change', args)"
    @check="(...args) => $emit('check', args)"
    @current-change="(...args) => $emit('current-change', args)"
  >
    <template #default="{ node, data }">
      <slot name="treeLabel" :tree-node="node" :tree-node-data="data">
        <span>{{ node.label }}</span>
      </slot>
    </template>
  </el-tree-select>
</template>
<script setup>
import { ref, watch } from "vue";
import { debounce } from "lodash-es";
const props = defineProps({
  modelValue: {
    type: String,
    default: "",
  },
  placeholder: {
    type: String,
    default: "",
  },
  treeProps: {
    type: Object,
    default: () => ({ label: "name" }),
  },
  multiple: {
    type: Boolean,
    default: false,
  },
});

const emits = defineEmits([
  "update:modelValue",
  "node-click",
  "check-change",
  "check",
  "current-change",
]);

const treeRef = ref();
const treeValue = ref();
const treeData = ref([]);
const treeloading = ref(false);

watch(
  () => props.modelValue,
  () => {
    treeValue.value = props.modelValue;
  },
  { immediate: true }
);
watch(
  () => treeValue.value,
  () => {
    if (!treeValue.value) {
      clearSelect();
    }
  }
);
//初始化树
const initTree = () => {
  treeloading.value = true;
  const lazyMethod = props.lazyRequestMethod;
  lazyMethod("0").then((res) => {
    treeloading.value = false;
    treeData.value = res ?? [];
  });
};

//搜索树
const remoteMethod = debounce((query) => {
  if (query) {
    treeloading.value = true;
    const searchMethod = props.searchRequestMethod;
    searchMethod(query).then((res) => {
      treeData.value = res;
      treeloading.value = false;
    });
  }
}, 500);

//清除input
const clearSelect = async () => {
  emits("update:modelValue", props.multiple ? [] : "");
  initTree();
};
//加载子树数据的方法
const loadOptions = (node, resolve) => {
  if (node && node.level == 0) {
    getDeptData(0, resolve);
  } else {
    getDeptData(node, resolve);
  }
};
const getDeptData = async (node, resolve) => {
  await props.lazyRequestMethod(node == 0 ? "0" : node.data.id).then((res) => {
    const data = res ?? [];
    return resolve(data);
  });
};

const getTreeSelectRef = () => {
  return treeRef.value;
};
//获取节点对应的path
const getPath = (key) => {
  getPathToNode(treeData.value, key);
};
const getPathToNode = (tree, targetKey, path = []) => {
  for (const node of tree) {
    path.push(node.id);
    if (node.id === targetKey) {
      return path;
    }
    if (node.children) {
      const foundPath = getPathToNode(node.children, targetKey, path.slice());
      if (foundPath) {
        return foundPath;
      }
    }
    path.pop();
  }
  return null;
};
defineExpose({
  getTreeSelectRef,
  getPath,
});
</script>

<style scoped lang="scss">
.search-input {
  margin-bottom: 12px;
}

.custom-tree {
  :deep(.el-tree-node__content) {
    display: block;
    width: 100%;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
}
</style>
