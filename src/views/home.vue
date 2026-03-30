<template>
  <div class="decision-dashboard-page">
    <DecisionSectionHead
      eyebrow="企业级官网式驾驶舱"
      title="电子商务决策系统"
      subtitle="基于 KES 应用容器，围绕行为日志、商品明细、评论文本构建暖黄风金融电商决策界面。"
    />

    <DashboardShell
      :menus="dashboardMenus"
      :active-menu="activeMenu"
      :title="currentTitle"
      :breadcrumb="breadcrumb"
      :keyword="keyword"
      @change="activeMenu = $event"
      @update:keyword="keyword = $event"
    >
      <OverviewSection v-if="activeMenu === 'overview'" :data="overview" />
      <ProductSection v-else-if="activeMenu === 'product'" :data="productInsight" />
      <ReviewSection v-else-if="activeMenu === 'review'" :data="reviewInsight" />
      <BehaviorSection v-else-if="activeMenu === 'behavior'" :data="behaviorInsight" />
      <ModelSection v-else-if="activeMenu === 'model'" :data="modelInsight" />
      <SystemSection v-else :data="systemStatus" />
    </DashboardShell>
  </div>
</template>

<script setup>
import { computed, ref } from "vue";
import { defineRouteMeta } from "@kesplus/kesplus";
import { use } from "echarts/core";
import { CanvasRenderer } from "echarts/renderers";
import { BarChart, LineChart, PieChart } from "echarts/charts";
import { GridComponent, LegendComponent, TitleComponent, TooltipComponent } from "echarts/components";
import DashboardShell from "./dashboard/components/DashboardShell.vue";
import OverviewSection from "./dashboard/components/OverviewSection.vue";
import ProductSection from "./dashboard/components/ProductSection.vue";
import ReviewSection from "./dashboard/components/ReviewSection.vue";
import BehaviorSection from "./dashboard/components/BehaviorSection.vue";
import ModelSection from "./dashboard/components/ModelSection.vue";
import SystemSection from "./dashboard/components/SystemSection.vue";
import DecisionSectionHead from "@/components/decision/DecisionSectionHead.vue";
import { dashboardMenus } from "./dashboard/modules/menu";
import { useDataCacheStore } from "@/stores/dataCache";

use([CanvasRenderer, BarChart, LineChart, PieChart, GridComponent, LegendComponent, TitleComponent, TooltipComponent]);

defineOptions({
  name: "DecisionDashboardPage",
});

defineRouteMeta({
  name: "home",
  title: "电子商务决策系统",
  isKeepAlive: true,
  icon: "HomeFilled",
  isAffix: true,
});

// 从全局数据缓存 Store 读取（预加载数据，切换页面不重新加载）
const store = useDataCacheStore();

const activeMenu = ref("overview");
const keyword = ref("");

const currentTitle = computed(() => {
  const map = dashboardMenus.reduce((m, i) => { m[i.key] = i.label; return m; }, {});
  return map[activeMenu.value] || "首页总览";
});
const breadcrumb = computed(() => ["控制台", currentTitle.value]);

// 直接从 Store 读取，无需 onMounted 重新请求
const overview = computed(() => store.dashboard.overview ?? null);
const productInsight = computed(() => store.dashboard.productInsight ?? null);
const reviewInsight = computed(() => store.dashboard.reviewInsight ?? null);
const behaviorInsight = computed(() => store.dashboard.behaviorInsight ?? null);
const modelInsight = computed(() => store.dashboard.modelInsight ?? null);
const systemStatus = computed(() => store.dashboard.systemStatus ?? null);
</script>
