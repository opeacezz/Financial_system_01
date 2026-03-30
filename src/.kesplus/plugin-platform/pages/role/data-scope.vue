<template>
  <div
    class="h-full"
    @contextmenu.prevent="handleContextMenu"
  >
    <el-tree
      ref="dataScopedTree"
      :loading="loading"
      :data="filterEmptyDir(policyOptions)"
      :default-expanded-keys="['0']"
      :props="treeOpt"
      show-checkbox
      node-key="id"
      :check-on-click-node="false"
      :expand-on-click-node="true"
      @node-collapse="collapseChilds"
    >
    </el-tree>
  </div>
</template>

<script setup>
import { toRaw, watch } from "vue";
import { PolicyInstanceApi } from "../policy/utils/api";
import { useRoleStore } from "./store";
import { useSelect } from "@@/plugin-platform/utils/hooks";
// import { useToggle } from "@vueuse/core";

const { checkedDataScoped, dataScopedTree, disabled } = useRoleStore();

const { loading, options: policyOptions } = useSelect({
  fetch: PolicyInstanceApi.list,
  default: [],
  immediate: true,
});
const treeOpt = {
  label: "name",
  disabled: (node) => disabled.value || node.objType !== "obj",
};
const filterEmptyDir = (list) => {
  const data = toRaw(list);
  const res = [];
  for (const item of data) {
    if (item.objType === "dir" && !item.children?.length) continue;
    if (item.objType !== "obj" && item.children?.length)
      item.children = filterEmptyDir(item.children);
    res.push(item);
  }
  return res;
};
watch(checkedDataScoped, () => {
  dataScopedTree.value.setCheckedKeys(checkedDataScoped.value, true);
});
function flatData(data) {
  function getId(item) {
    return item.id;
  }
  if (data.children) {
    return [...data.children].map((item) => getId(item));
  }
  return getId(data);
}

function collapseChilds(data, node) {
  flatData(data).forEach((id) => {
    node.store.nodesMap[id].expanded = false;
  });
}
</script>
