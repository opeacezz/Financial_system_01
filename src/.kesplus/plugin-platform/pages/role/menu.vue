<template>
  <el-tree
    ref="menuTree"
    :loading="menuLoading"
    :data="menuOptions"
    :default-expanded-keys="['0']"
    :props="{ label: 'name' }"
    show-checkbox
    node-key="id"
    :check-on-click-node="true"
    :default-checked-keys="checkedMenuId"
    :expand-on-click-node="false"
  />
</template>
<script setup>
import { watch } from "vue";
import { useSelect } from "@@/plugin-platform/utils/hooks";
import { MenuApi } from "../menu/utils/api";
import { useRoleStore } from "./store";
const { checkedMenuId, menuTree } = useRoleStore();

const { loading: menuLoading, options: menuOptions } = useSelect({
  fetch: MenuApi.query,
  immediate: true,
});

watch(checkedMenuId, () => {
  menuTree.value.setCheckedKeys(checkedMenuId.value, true);
});
</script>
