<template>
  <el-tree-select
    class="k-role-picker"
    :data="roleOptions"
    placement="bottom"
    :loading="roleLoading"
    :model-value="modelValue?.split?.(',')?.filter?.(Boolean) ?? []"
    node-key="id"
    :props="treeProps"
    clearable
    placeholder="请选择角色"
    filterable
    multiple
    :default-expanded-keys="['0']"
    v-bind="$attrs"
    @update:model-value="
      (values) => emit('update:model-value', values.filter(Boolean).join(','))
    "
  >
    <template #default="{ node, data }">
      <div class="flex items-center gap-1">
        <icon-widget :infer="{ shadow: data?.objType === 'dir' ? dir : obj }" />
        {{ data?.name }}
      </div>
    </template>
  </el-tree-select>
</template>

<script setup>
import { useSelect } from "@@/plugin-platform/utils/hooks";
import { getAllRoleTree } from "@@/plugin-platform/pages/role/utils/api";
import dir from "./roles-dir.svg?raw";
import obj from "./roles-obj.svg?raw";

const props = defineProps({
  modelValue: { type: String, default: "" },
});
const treeProps = { label: "name", disabled: (data) => data.objType === "dir" };
//过滤空目录
const filterEmptyDir = (list) => {
  const data = list;
  const res = [];
  for (const item of data) {
    if (item.objType === "dir" && !item.children?.length) continue;
    if (item.objType !== "obj" && item.children?.length)
      item.children = filterEmptyDir(item.children);
    res.push(item);
  }
  return res;
};
const emit = defineEmits(["update:model-value"]);
const {
  loading: roleLoading,
  options: roleOptions,
  error: roleError,
} = useSelect({
  fetch: async () => {
    return new Promise((ok, fail) => {
      getAllRoleTree()
        .then((result) => {
          ok(filterEmptyDir(result));
        })
        .catch(fail);
    });
  },
  immediate: true,
});
</script>

<style lang="scss" scoped>
.k-role-picker {
  :deep(.el-select-dropdown__item) {
    &.is-disabled {
      user-select: none;
      cursor: initial;
      color: var(--el-text-color-regular);
    }
  }
}
</style>
