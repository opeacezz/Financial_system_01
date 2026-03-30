<template>
  <KQueryList>
    <KQueryTable>
      <Deploy :app-id="initialState?.appInfo.id" />
    </KQueryTable>
  </KQueryList>
</template>

<script setup>
import Deploy from "@kesplus/components/dist/deploy";
import "@kesplus/components/dist/style.css";
import { initialState } from "@@/initialState";
defineOptions({
  name: "PlatformDeploy",
});
</script>

<style lang="scss" scoped>
.kesplus-deploy {
  height: 100% !important;
}

:deep(.el-tabs__content) {
  height: 100%;
  position: relative;
  .kesplus-server-management {
    div {
      order: 2;
    }
    .kesplus-server-management-nav {
      order: 1;
    }
  }
  .el-table,
  .flex-1 {
    height: 100%;
  }

  .kesplus-server-management-nav,
  .kesplus-route-management-nav {
    flex-direction: row-reverse;
    gap: 0 8px;
    justify-content: flex-start;
    position: absolute;
    right: 15px;
    z-index: 2000;

    .el-button {
      --el-button-text-color: var(--el-color-white);
      --el-button-bg-color: var(--el-color-danger);
      --el-button-border-color: var(--el-color-danger);
      --el-button-outline-color: var(--el-color-danger-light-5);
      --el-button-active-color: var(--el-color-danger-dark-2);
      --el-button-hover-text-color: var(--el-color-white);
      --el-button-hover-link-text-color: var(--el-color-danger-light-5);
      --el-button-hover-bg-color: var(--el-color-danger-light-3);
      --el-button-hover-border-color: var(--el-color-danger-light-3);
      --el-button-active-bg-color: var(--el-color-danger-dark-2);
      --el-button-active-border-color: var(--el-color-danger-dark-2);
      --el-button-disabled-text-color: var(--el-color-white);
      --el-button-disabled-bg-color: var(--el-color-danger-light-5);
      --el-button-disabled-border-color: var(--el-color-danger-light-5);
      &:not(.el-button--danger) {
        --el-button-text-color: var(--el-color-white);
        --el-button-bg-color: var(--el-color-primary);
        --el-button-border-color: var(--el-color-primary);
        --el-button-outline-color: var(--el-color-primary-light-5);
        --el-button-active-color: var(--el-color-primary-dark-2);
        --el-button-hover-text-color: var(--el-color-white);
        --el-button-hover-link-text-color: var(--el-color-primary-light-5);
        --el-button-hover-bg-color: var(--el-color-primary-light-3);
        --el-button-hover-border-color: var(--el-color-primary-light-3);
        --el-button-active-bg-color: var(--el-color-primary-dark-2);
        --el-button-active-border-color: var(--el-color-primary-dark-2);
        --el-button-disabled-text-color: var(--el-color-white);
        --el-button-disabled-bg-color: var(--el-color-primary-light-5);
        --el-button-disabled-border-color: var(--el-color-primary-l);
      }
    }
  }
  .el-tab-pane {
    height: 100%;
    // transform: translate3d(0, 0, 0);
  }

  .topo-description {
    position: absolute;
    left: 1.5em;
  }
}
</style>
