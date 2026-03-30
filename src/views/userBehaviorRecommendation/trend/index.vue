<template>
  <div class="behavior-trend-page page-container">
    <div class="page-header">
      <h2>用户行为趋势</h2>
      <div class="header-actions">
        <el-date-picker
          v-model="dateRange"
          type="daterange"
          range-separator="至"
          start-placeholder="开始日期"
          end-placeholder="结束日期"
          value-format="YYYY-MM-DD"
          @change="handleSearch"
        />
        <el-button type="primary" :loading="trendLoading" @click="refresh">
          {{ trendLoading ? '加载中...' : '查询趋势' }}
        </el-button>
      </div>
    </div>

    <!-- 行为趋势折线图 -->
    <div class="chart-section">
      <div class="section-title">各行为类型趋势</div>
      <div class="chart-container">
        <BaseChart :option="trendOption" />
      </div>
    </div>

    <!-- 行为漏斗 -->
    <div class="funnel-section">
      <div class="section-title">行为转化漏斗</div>
      <div class="funnel-grid">
        <div v-for="item in funnelData" :key="item.name" class="funnel-item">
          <div class="funnel-bar" :style="{ width: item.pct + '%', background: item.color }"></div>
          <div class="funnel-info">
            <span class="funnel-name">{{ item.name }}</span>
            <span class="funnel-value">{{ item.value.toLocaleString() }}</span>
            <span class="funnel-pct">{{ item.pct }}%</span>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed, ref } from "vue";
import { use } from "echarts/core";
import { CanvasRenderer } from "echarts/renderers";
import { LineChart } from "echarts/charts";
import { GridComponent, LegendComponent, TooltipComponent } from "echarts/components";
import BaseChart from "@/components/decision/BaseChart.vue";
import { useDataCacheStore } from "@/stores/dataCache";
import { defineRouteMeta } from "@kesplus/kesplus";
import { buildLineOption } from "@/views/dashboard/modules/chart-options";
import { normalizeBehaviorTrend } from "../utils/normalizeBehaviorApi";
import { defaultBehaviorDateRange, getBehaviorQueryParams } from "../utils/behaviorDateParams";

use([CanvasRenderer, LineChart, GridComponent, LegendComponent, TooltipComponent]);

defineOptions({ name: "BehaviorTrendPage" });
defineRouteMeta({ name: "behaviorTrend", title: "行为趋势", icon: "TrendCharts", isKeepAlive: true });

const store = useDataCacheStore();
const dateRange = ref(defaultBehaviorDateRange());

const trendLoading = computed(() => store.getLoadingState("behaviorTrend"));

const trendPayload = computed(() => normalizeBehaviorTrend(store.userBehavior.trend));

const trendOption = computed(() => {
  const d = trendPayload.value || {};
  if (Array.isArray(d.series) && d.series.length && !d.click?.length) {
    const colors = ["#f3b833", "#d79b17", "#c98b11", "#a56a00"];
    return buildLineOption({
      labels: d.labels || [],
      series: d.series.map((item, i) => ({
        name: item.name,
        type: "line",
        smooth: true,
        data: item.data || [],
        itemStyle: { color: colors[i % colors.length] },
      })),
    });
  }
  return buildLineOption({
    labels: d.labels || [],
    series: [
      { name: "点击", type: "line", smooth: true, data: d.click || [], itemStyle: { color: "#f3b833" } },
      { name: "收藏", type: "line", smooth: true, data: d.collect || [], itemStyle: { color: "#d79b17" } },
      { name: "加购", type: "line", smooth: true, data: d.cart || [], itemStyle: { color: "#c98b11" } },
      { name: "购买", type: "line", smooth: true, data: d.buy || [], itemStyle: { color: "#a56a00" } },
    ],
  });
});

const funnelData = computed(() => {
  const d = trendPayload.value || {};
  const click = d.totalClick || 0;
  const collect = d.totalCollect || 0;
  const cart = d.totalCart || 0;
  const buy = d.totalBuy || 0;
  const colors = ["#f3b833", "#d79b17", "#c98b11", "#a56a00"];
  return [
    { name: "点击", value: click, pct: 100, color: colors[0] },
    { name: "收藏", value: collect, pct: click > 0 ? Math.round(collect / click * 100) : 0, color: colors[1] },
    { name: "加购", value: cart, pct: click > 0 ? Math.round(cart / click * 100) : 0, color: colors[2] },
    { name: "购买", value: buy, pct: click > 0 ? Math.round(buy / click * 100) : 0, color: colors[3] },
  ];
});

const handleSearch = () => refresh();
const refresh = () => {
  store.fetchBehaviorTrend(getBehaviorQueryParams(dateRange));
};
</script>

<style scoped>
.behavior-trend-page { padding: 20px; }
.page-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 24px; }
.page-header h2 { margin: 0; color: #5c3d00; }
.header-actions { display: flex; gap: 12px; }
.chart-section { background: #fffaf0; border: 1px solid #ecd9a1; border-radius: 12px; padding: 20px; margin-bottom: 24px; }
.funnel-section { background: #fffaf0; border: 1px solid #ecd9a1; border-radius: 12px; padding: 20px; }
.section-title { font-size: 14px; font-weight: 600; color: #5c3d00; margin-bottom: 16px; }
.chart-container { height: 300px; }
.funnel-grid { display: flex; flex-direction: column; gap: 16px; }
.funnel-item { display: flex; align-items: center; gap: 16px; }
.funnel-bar { height: 36px; min-width: 40px; border-radius: 6px; transition: width 0.5s ease; display: flex; align-items: center; padding: 0 12px; }
.funnel-info { display: flex; align-items: center; gap: 12px; min-width: 280px; }
.funnel-name { font-size: 13px; color: #5c3d00; font-weight: bold; min-width: 40px; }
.funnel-value { font-size: 13px; color: #8b6f34; }
.funnel-pct { font-size: 13px; color: #8b6f34; margin-left: auto; }
</style>
