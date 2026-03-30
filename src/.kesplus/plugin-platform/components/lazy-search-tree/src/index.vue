<template>
    <el-row class="search-input">
      <el-input
        v-model="treeValue"
        clearable
        :placeholder="props.placeholder"
        @keyup.enter="handleFilterTree"
      >
        <template #append>
          <el-button :icon="useRenderIcon('Search')" @click="handleFilterTree" />
        </template>
      </el-input>
    </el-row>
    <el-scrollbar>
      <slot></slot>
      <el-tree
        v-bind="TreeComponentProps"
        ref="treeRef"
        highlight-current
        node-key="id"
        class="custom-tree"
        :data="isSearch ? searchData : treeData"
        :props="props.treeProps"
        :check-strictly="true"
        :expand-on-click-node="false"
        :check-on-click-node="true"
        :render-content="renderContent"
        :loading="loading"
        default-expand-all
        @node-click="nodeClick"
        @node-expand="nodeExpand"
      />
    </el-scrollbar>
  </template>

  <script setup>
  import { ref, onMounted, watch, nextTick } from "vue";
  import { useRenderIcon } from "@kesplus/kesplus";
  import { ElText } from "element-plus";
  defineOptions({
    name: "LazySearchTree",
    inheritAttrs: false,
  });
  const props = defineProps({
    defaultExpandNextLevel: {
      type: Boolean,
      default: false,
    },
    placeholder: {
      type: String,
      default: "",
    },
    treeProps: {
      type: Object,
      default: () => ({ label: "name" }),
    },
    needRefresh: {
      type: Boolean,
      default: false,
    },
    lazyRequestMethod: {
      type: Function,
      default: () => () => Promise.resolve([]),
    },
    searchRequestMethod: {
      type: Function,
      default: () => () => Promise.resolve([]),
    },
  });
  const { ...TreeComponentProps } = ref(props);
  const emits = defineEmits(["nodeClick"]);

  const treeRef = ref();
  const treeValue = ref(""); // 搜索输入框中的值
  const treeData = ref([]); // 懒加载返回的数据
  const loading = ref(false);

  // 初始化树
  const initTree = () => {
    loading.value = true;
    const lazyMethod = props.lazyRequestMethod;
    return lazyMethod("0")
      .then((res) => {
        treeData.value = res ?? [];
      })
      .finally(() => {
        loading.value = false;
      });
  };

  // 搜索树
  const isSearch = ref(false);
  const searchData = ref([]); // 搜索返回的数据
  const handleFilterTree = async () => {
    const searchMethod = props.searchRequestMethod;
    searchMethod(treeValue.value).then((res) => {
      isSearch.value = true;
      searchData.value = res ?? [];
    });
  };

  // 清除input
  const clearInput = async () => {
    isSearch.value = false;
    emits("nodeClick", "");
  };

  watch(
    () => treeValue.value,
    () => {
      if (!treeValue.value) {
        clearInput();
      }
    },
  );
  const renderContent = (h, { node }) => {
    // 如果是叶子节点，就让展开/收缩按钮显示
    if (node.childNodes.length === 0) {
      node.isLeaf = false;
      node.expanded = false;
    } else {
      // 如果节点已经展开，并且存在子节点，则loaded设为true
      // 表示已加载过了，下次展开时，就不要请求数据了
      if (node.expanded) node.loaded = true;
    }
    return `${node.label}`;
  };

  const nodeExpand = async (data, node) => {
    // 设置图标为收缩图标，等加载数据后再展开，达到与el-tree默认懒加载同样的效果
    node.expanded = false;
    if (!node.loaded) {
      // 当没有加载过的节点才会请求数据
      node.loading = true;
      props
        .lazyRequestMethod(data.id)
        .then((res) => {
          node.loaded = true;
          node.expanded = true;
          if (res && res.length) {
            // 更新当前节点的子节点
            treeRef.value.updateKeyChildren(data.id, res);
          } else {
            node.isLeaf = true;
          }
        })
        .finally(() => {
          node.loading = false;
        });
    } else {
      node.expanded = true;
    }
  };

  const nodeClick = (node) => {
    emits("nodeClick", node);
  };

  onMounted(() => {
    initTree().then(() => {
      if (props.defaultExpandNextLevel) {
        nextTick(() => {
          const currentNode = treeRef.value.getNode(treeData.value[0]?.id);
          nodeExpand(treeData.value[0], currentNode);
        });
      }
    });
  });

  watch(
    () => props.needRefresh,
    () => {
      if (props.needRefresh) {
        initTree();
      }
    },
  );
  const getTreeRef = () => {
    return treeRef.value;
  };
  defineExpose({
    getTreeRef,
    initTree,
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
