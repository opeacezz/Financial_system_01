<template>
    <el-button
      v-access="'role_policy:PUT:system'"
      plain
      type="primary"
      class="right-4 z-50 po-a"
      :loading="loading"
      :disabled="disabled"
      @click="submit"
      :title="disabled ? '内置角色不允许编辑' : ''"
    >
      保存
    </el-button>
    <el-tabs
      v-model="activeTab"
      class="demo-tabs"
    >
      <div v-loading="tabLoading">
        <el-tab-pane
          label="功能权限"
          name="first"
        >
          <el-scrollbar :height="height">
            <el-tree
              ref="restfulTree"
              :data="dataList"
              node-key="id"
              :props="defaultProps"
              highlight-current
              show-checkbox
              :check-on-click-node="false"
              :expand-on-click-node="true"
              :default-expanded-keys="expandedIds"
              :default-checked-keys="checkedPermissionIds"
              @node-expand="changeStyle"
              @node-collapse="collapseChilds"
            >
              <template #default="{ node, data }">
                <div
                  :class="data.objType === 'obj' ? 'node-float' : ''"
                  class="flex justify-between content-center w-full"
                >
                  <span>{{ node.label }}</span>
                  <el-checkbox
                    @click.stop="toggleMenu(node)"
                    :model-value="hiddenMenuIds.includes(data.id)"
                    :indeterminate="menuIndeterminate(node)"
                    :disabled="disabled || (!node.checked && !node.indeterminate)"
                    v-if="data.isMenu"
                  >
                    隐藏菜单
                  </el-checkbox>
                </div>
              </template>
            </el-tree>
          </el-scrollbar>
        </el-tab-pane>
        <el-tab-pane
          label="数据权限"
          name="second"
        >
          <el-scrollbar :height="height">
            <DataScope />
          </el-scrollbar>
        </el-tab-pane>
      </div>
    </el-tabs>
  </template>

  <script setup>
  import {
    ref,
    onMounted,
    onBeforeUnmount,
    nextTick,
    watch,
    computed,
  } from "vue";
  import { handlePermissionEdit } from "./utils/hook";
  import { loadPermissos, RoleApi, getPermissionList } from "./utils/api";
  import { ElScrollbar, ElMessage } from "element-plus";
  import { scrollHeight } from "@@/plugin-platform/utils/dom";
  import { useRoleStore } from "./store";
  import DataScope from "./data-scope.vue";
  import { cloneDeep } from "lodash-es";

  defineOptions({
    name: "PlatformRolePermission",
  });
  const {
    roleId,
    checkedMenuId,
    checkedPermissionIds,
    checkedDataScoped,
    relate,
    disabled,
    restfulTree,
    toggleMenu,
    hiddenMenuIds,
    menuIndeterminate
  } = useRoleStore()||{};
  const activeTab = ref("first");
  const height = ref(scrollHeight(270));
  const loading = ref(false);
  const tabLoading = ref(false);
  const dataList = ref([]);
  const expandedIds = ref([]);

  const changeStyle = () => {
    nextTick(() => {
      const leftNode = document.getElementsByClassName("node-float");
      for (let i = 0; i < leftNode.length; i++) {
        const parentNode = leftNode[i].parentNode.parentNode;
        parentNode.style.cssFloat = "left";
        parentNode.style.width = "300px";
        parentNode.style.clear = "unset";
      }
    });
  };
  const defaultProps = {
    label: "name",
    disabled: () => disabled.value,
  };
  const filterEmptyDir = (list) => {
    const data = cloneDeep(list);
    const res = [];
    for (const item of data) {
      if (item.objType === "dir" && !item.children?.length) continue;
      if (
        item.objType === "dir" &&
        item.children?.length &&
        !_hasObj(item.children)
      )
        continue;
      if (item.objType !== "obj" && item.children?.length)
        item.children = filterEmptyDir(item.children);
      res.push(item);
    }
    function _hasObj(list) {
      let res = false;
      if (!list) return res;
      for (const item of list) {
        if (item.objType === "obj") return true;
        if (item.objType === "dir" && item.children?.length)
          res = _hasObj(item.children);
        if (res) return res;
      }
      return res;
    }
    return res;
  };
  const resize = () => {
    height.value = scrollHeight(270);
  };
  watch(roleId, async () => {
    if (!roleId.value) {
      checkedMenuId.value = [];
      checkedPermissionIds.value = [];
      checkedDataScoped.value = [];
      hiddenMenuIds.value = [];
      return;
    }
    try {
      tabLoading.value = true;
      const res = await RoleApi.queryById(roleId.value);
      checkedMenuId.value = res?.menuIds || [];
      checkedPermissionIds.value = res?.permissionIds || [];
      checkedDataScoped.value = res?.policyIds || [];
      hiddenMenuIds.value = res?.menuIds || [];
    } catch (error) {
      console.error(error);
    } finally {
      tabLoading.value = false;
    }
  });
  watch(checkedPermissionIds, () => {
    restfulTree.value.setCheckedKeys(checkedPermissionIds.value, true);
  });
  const submit = async () => {
    try {
      loading.value = true;
      await relate();
    } finally {
      loading.value = false;
    }
  };
  const loadPermission = async () => {
    const res = await getPermissionList();
    dataList.value = filterEmptyDir(res);
    expandedIds.value = res?.map((item) => item.id);
    nextTick(changeStyle);
  };
  onMounted(() => {
    loadPermission();
    document.addEventListener("resize", resize);
  });
  onBeforeUnmount(() => {
    document.removeEventListener("resize", resize);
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

  <style lang="scss" scoped>
  :deep(.el-tree-node) {
    clear: both;
  }

  .po-a {
    position: absolute;
  }

  .r-100 {
    right: 100px;
  }
  </style>
