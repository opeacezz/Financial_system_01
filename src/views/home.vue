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
import { useDashboardState } from "./dashboard/modules/use-dashboard-state";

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

const {
  activeMenu,
  keyword,
  breadcrumb,
  currentTitle,
  overview,
  productInsight,
  reviewInsight,
  behaviorInsight,
  modelInsight,
  systemStatus,
  fetchOverview,
  fetchProductInsight,
  fetchReviewInsight,
  fetchBehaviorInsight,
  fetchModelInsight,
  fetchSystemStatus,
} = useDashboardState();

// 页面挂载时自动拉取真实数据
import { onMounted } from "vue";
onMounted(() => {
  fetchOverview();
  fetchProductInsight();
  fetchReviewInsight();
  fetchBehaviorInsight();
  fetchModelInsight();
  fetchSystemStatus();
});
</script>
