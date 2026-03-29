<template>
    <div>
      <KQueryList>
        <KQueryNav>
          <RoleList />
        </KQueryNav>
        <KQueryTable class="relative">
          <el-tabs
            v-model="activeTab"
            type="border-card"
            class="h-full overflow-hidden"
          >
            <el-tab-pane
              label="人员分配"
              name="first"
              class="h-full flex flex-col"
              v-if="roleClassify === 2"
            >
              <UserList />
            </el-tab-pane>
            <el-tab-pane label="权限分配" name="second" class="h-full">
              <Permission />
            </el-tab-pane>
          </el-tabs>
          <el-tag size="large" effect="plain" class="mr-20 tag">
            当前选中角色:{{ roleName }}
          </el-tag>
        </KQueryTable>
      </KQueryList>
    </div>
  </template>

  <script setup>
  import RoleList from "./list.vue";
  import UserList from "./user-list.vue";
  import Permission from "./permission.vue";
  import { useProvideRoleStore, useRoleStore } from "./store";
  import { ref, watch } from "vue";
  useProvideRoleStore("");
  const { roleName, roleClassify } = useRoleStore();
  const activeTab = ref("first");
  defineOptions({
    name: "PlatformRole",
  });
  watch(roleClassify, () => {
    if (roleClassify.value === 1) activeTab.value = "second";
  });
  </script>

  <style lang="scss" scoped>
  :deep(.el-tabs) {
    height: 100%;
    display: flex;

    .el-tabs__content {
      flex: 1;
      overflow: hidden;
    }
  }

  :deep(.el-tabs--border-card > .el-tabs__content) {
    padding-bottom: 0 !important;
  }

  .tag {
    position: absolute;
    right: 32px;
    top: 12px;
  }
  </style>
