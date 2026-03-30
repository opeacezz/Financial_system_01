<template>
  <div class="flex justify-center mb-2">
    <el-button
      plain
      v-access="'role:POST:system'"
      title="新增"
      :icon="Plus"
      @click="openDialog('新增', {}, { isEdit: false, dataList })"
    >
      新增角色
    </el-button>
    <el-button
      v-access="'role:GET:system'"
      title="刷新"
      :icon="Refresh"
      @click="init"
    >
      刷新列表
    </el-button>
  </div>
  <el-input
    v-model="userInput"
    class="mb-1 w-full"
    placeholder="请输入角色名称搜索"
    @change="handleSearch"
  >
    <template #append>
      <el-button @click="handleSearch">
        <el-icon><Search /></el-icon> </el-button
    ></template>
  </el-input>
  <el-scrollbar max-height="calc(100vh - 200px)">
    <el-tree
      ref="tree"
      :data="displayDataList"
      node-key="id"
      :current-node-key="roleId"
      :props="defaultProps"
      default-expand-all
      :expand-on-click-node="false"
      @current-change="handleCheckedChange"
    >
      <template #default="{ node, data }">
        <span class="custom-tree-node flex">
          <el-text
            truncated
            :title="node.label"
            >{{ node.label }}
          </el-text>
          <span
            v-if="
              data.roleType !== 0 && data.objType !== 'dir' && data.id !== '0'
            "
          >
            <el-button
              v-access="'role:PUT:system'"
              link
              type="primary"
              @click="openDialog('编辑', data)"
            >
              <el-icon><EditPen /></el-icon>
            </el-button>
            <el-button
              v-access="'role:DELETE:system'"
              link
              type="primary"
              @click="handleDelete(data.id)"
            >
              <el-icon><Delete /></el-icon
            ></el-button>
          </span>
        </span>
      </template>
    </el-tree>
  </el-scrollbar>
</template>

<script setup>
import { ref, watch } from "vue";
import { useRole } from "./utils/hook";
import { ElScrollbar } from "element-plus";
import { Search, Plus, Refresh } from "@element-plus/icons-vue";
import { useRoleStore } from "./store";
import { cloneDeep } from "lodash-es";
defineOptions({
  name: "PlatformRoleList",
});
const tree = ref();
const {
  setRoleId,
  roleId,
  setDisabled,
  setRoleName,
  setRoleClassify,
  hiddenMenuIds,
} = useRoleStore();
const {
  dataList,
  onSearch,
  handleDelete: _handleDelete,
  openDialog,
} = useRole();

const userInput = ref("");
const displayDataList = ref(dataList.value);

const handleSearch = () => {
  if (!userInput.value) {
    displayDataList.value = filterEmptyDir(dataList.value);
    return;
  }
  displayDataList.value = filterDataList(filterEmptyDir(dataList.value));
};
const filterDataList = (list, arr = []) => {
  list.forEach((item) => {
    if (item.name.indexOf(userInput.value) !== -1) arr.push(item);
    else if (item.children) {
      arr = filterDataList(item.children, arr);
    }
  });
  return arr;
};

const handleDelete = async (...args) => {
  await _handleDelete(...args);
  setRoleId(null);
  setDisabled(false);
  setRoleName("");
};

watch(roleId, () => {
  if (!roleId.value) {
    tree.value.setCurrentKey(roleId.value);
  }
});

const getFirstObj = (list) => {
  for (const item of list) {
    if (item.objType !== "dir" && item.type !== "menus-dir") return item;
    if (item.children?.length) return getFirstObj(item.children);
  }
};
const init = () => {
  return onSearch().then((res) => {
    const item = getFirstObj(res);
    setRoleClassify(item.classify);
    setRoleId(item?.id);
    setRoleName(item?.name);
    setDisabled(item?.roleType === 0);
    tree.value?.setCurrentKey(roleId.value);
  });
};

init();
const defaultProps = {
  label: "name",
};

const handleCheckedChange = (data) => {
  if (!data) {
    init();
    return;
  }
  if (data.objType !== "dir" && data.type !== "menus-dir") {
    setRoleName(data?.name);
    setRoleId(data?.id);
    setDisabled(data.roleType === 0);
    setRoleClassify(data.classify);
  }
};

const filterEmptyDir = (list) => {
  const data = cloneDeep(list);
  const res = [];
  for (const item of data) {
    if (item.objType === "dir" && !item.children?.length) continue;
    if (item.objType !== "obj" && item.children?.length)
      item.children = filterEmptyDir(item.children);
    res.push(item);
  }
  return res;
};

watch(dataList, () => {
  displayDataList.value = filterEmptyDir(dataList.value);
});
</script>

<style lang="scss" scoped>
.custom-tree-node {
  display: flex;
  flex: 1;
  align-items: center;
  justify-content: space-between;
  padding-right: 8px;
  overflow: hidden;
  font-size: 14px;
}

.el-button--primary.is-link.flex-end {
  justify-content: flex-end !important;
  margin-right: 8px;
}
</style>
