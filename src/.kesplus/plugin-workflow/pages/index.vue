<template>
  <KQueryList>
    <KQueryTable>
      <BpmnList
        class="h-full"
        @config-click="handlerConfig"
      />
    </KQueryTable>
  </KQueryList>
</template>

<script setup lang="ts">
import { useRouter, useRoute } from "@@/core/coreExports";
import { BpmnList } from "@kesplus/workflow";
import "@kesplus/workflow/dist/style.css";

defineOptions({
  name: "WorkflowList",
});
const router = useRouter();
const handlerConfig = (id: string) => {
  router.push({ path: "/workflow-config-list", query: { id } });
};
</script>

<style lang="scss" scoped>
.h-full {
  & > :deep(.main-content) {
    height: 100%;
    display: flex;
    flex-direction: column;
    background-color: var(--el-bg-color);

    .bjs-container {
      background-color: var(--el-color-white);

      .entry {
        color: black;
      }
    }

    .searchPanel {
      display: inline-flex;
      gap: 1em;
      padding-bottom: var(--page-block-padding-tb);

      & > * {
        margin: 0;
      }

      .el-select,
      .el-input {
        width: 225px;
      }

      .el-button {
        &:first-of-type {
          margin-left: auto;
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
          --el-button-disabled-border-color: var(--el-color-primary-light-5);
        }
      }
    }

    .tablePanel {
      flex: 1;
      overflow: hidden;
    }
  }

  :deep(.bind-form-properties) {
    display: flex;
    height: 100%;
    flex-direction: column;
  }
}
</style>
