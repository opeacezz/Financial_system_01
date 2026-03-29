<template>
  <el-scrollbar>
    <KBGridLayoutProvider
      :appId="initialState?.appInfo.id"
      :appCode="initialState.appCode"
    >
      <KBGridLayoutRender :value="dashboardData" />
    </KBGridLayoutProvider>
  </el-scrollbar>
</template>

<script setup>
import { shallowRef, onBeforeMount } from "vue";
import {
  KBGridLayoutProvider,
  KBGridLayoutRender,
} from "@kesplus/gridlayout-designer";
import "@kesplus/gridlayout-designer/dist/style.css";
import { query } from "@@/plugin-platform/api";
import { initialState } from "@@/initialState";
defineOptions({
  name: "PlatformDashboard",
});
const dashboardData = shallowRef([]);
onBeforeMount(() => {
  query({ appId: initialState?.appInfo.id }).then((res) => {
    const data = JSON.parse(res.formJson || "[]");
    dashboardData.value = data;
  });
});
</script>
