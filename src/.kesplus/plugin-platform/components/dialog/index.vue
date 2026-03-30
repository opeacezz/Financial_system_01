<!-- eslint-disable vue/multi-word-component-names -->
<!-- eslint-disable no-useless-call -->
<!-- eslint-disable promise/param-names -->
<!-- eslint-disable prefer-promise-reject-errors -->
<script setup>
import { defineAsyncComponent } from "vue";
import { dialogMap } from "./hook";
// import WorkflowProvider from "./workflow";
// import DialogWrapper from "./dialog.vue";
const WorkflowProvider = defineAsyncComponent(() => import("./workflow.jsx")); // 几个文件存在循环引用，所以修改为异步组件
const DialogWrapper = defineAsyncComponent(() => import("./dialog.vue"));
</script>

<template>
  <template v-for="[uuid, map] in dialogMap" :key="uuid">
    <!-- 不能使用v-bind 防止二次渲染 -->
    <WorkflowProvider
      v-if="map.extendProps.formCode"
      v-bind="map.extendProps"
    >
      <DialogWrapper v-bind="map.dialogProps" :uuid="uuid" />
    </WorkflowProvider>
    <DialogWrapper v-else v-bind="map.dialogProps" :uuid="uuid" />
  </template>
</template>
