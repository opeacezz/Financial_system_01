<template>
  <div class="forecast-overview-page page-container">
    <div class="page-header">
      <h2>商品销售预测概览</h2>
      <div class="header-actions">
        <el-date-picker
          v-model="dateRange"
          type="daterange"
          range-separator="至"
          start-placeholder="开始日期"
          end-placeholder="结束日期"
          value-format="YYYY-MM-DD"
          @change="handleDateChange"
        />
        <el-button type="primary" :loading="overviewLoading" @click="refresh">
          <span v-if="!overviewLoading">刷新预测</span>
          <span v-else>加载中...</span>
        </el-button>
      </div>
    </div>

    <!-- KPI 指标卡片 -->
    <div class="kpi-grid">
      <div class="kpi-card">
        <div class="kpi-icon"><el-icon><TrendCharts /></el-icon></div>
        <div class="kpi-info">
          <span class="kpi-label">预测总销量</span>
          <span class="kpi-value">{{ kpi.totalPredictedSales ?? '—' }}</span>
          <span class="kpi-unit">件</span>
        </div>
      </div>
      <div class="kpi-card">
        <div class="kpi-icon"><el-icon><Money /></el-icon></div>
        <div class="kpi-info">
          <span class="kpi-label">预测总销售额</span>
          <span class="kpi-value">{{ kpi.totalPredictedRevenue ?? '—' }}</span>
          <span class="kpi-unit">元</span>
        </div>
      </div>
      <div class="kpi-card">
        <div class="kpi-icon"><el-icon><DataAnalysis /></el-icon></div>
        <div class="kpi-info">
          <span class="kpi-label">平均置信度</span>
          <span class="kpi-value">{{ avgConfidenceDisplay }}</span>
          <span class="kpi-unit">%</span>
        </div>
      </div>
      <div class="kpi-card">
        <div class="kpi-icon"><el-icon><Cpu /></el-icon></div>
        <div class="kpi-info">
          <span class="kpi-label">模型版本</span>
          <span class="kpi-value kpi-tag">{{ kpi.modelVersion ?? 'v2.1.0' }}</span>
        </div>
      </div>
    </div>

    <!-- 预测趋势图 -->
    <div class="chart-section">
      <div class="section-title">7日销量预测趋势</div>
      <div class="chart-container">
        <BaseChart :option="trendOption" />
      </div>
    </div>

    <!-- 模型说明 -->
    <div v-if="kpi.warning" class="warning-banner">
      <el-icon><Warning /></el-icon>
      <span>{{ kpi.warning }}</span>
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
import { confidenceToPercentDisplay } from "@/utils/confidenceFormat";
import { defineRouteMeta } from "@kesplus/kesplus";
import { buildLineOption } from "@/views/dashboard/modules/chart-options";

use([CanvasRenderer, LineChart, GridComponent, LegendComponent, TooltipComponent]);

defineOptions({ name: "SalesForecastOverviewPage" });
defineRouteMeta({
  name: "salesForecastOverview",
  title: "预测概览",
  icon: "TrendCharts",
  isKeepAlive: true,
});

const store = useDataCacheStore();
const dateRange = ref([]);

const overviewData = computed(() => store.salesForecast.overview);
const overviewLoading = computed(() => store.getLoadingState("salesOverview"));

const kpi = computed(() => overviewData.value || {});

const avgConfidenceDisplay = computed(() => {
  const s = confidenceToPercentDisplay(kpi.value.avgConfidence);
  return s ?? "—";
});

const trendOption = computed(() => {
  if (!overviewData.value || !overviewData.value.dailyTrend) return {};
  const { labels, series } = overviewData.value.dailyTrend;
  return buildLineOption({
    labels,
    series: series.map((item) => ({
      name: item.name,
      type: "line",
      smooth: true,
      data: item.data,
      itemStyle: { color: "#f3b833" },
    })),
  });
});

const handleDateChange = () => {
  if (dateRange.value && dateRange.value.length === 2) {
    store.fetchSalesOverview({ startDate: dateRange.value[0], endDate: dateRange.value[1] });
  }
};

const refresh = () => {
  const params = {};
  if (dateRange.value && dateRange.value.length === 2) {
    params.startDate = dateRange.value[0];
    params.endDate = dateRange.value[1];
  }
  store.fetchSalesOverview(params);
};
</script>

<style scoped>
.forecast-overview-page { padding: 20px; }
.page-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 24px; }
.page-header h2 { margin: 0; color: #5c3d00; }
.header-actions { display: flex; gap: 12px; }
.kpi-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 16px; margin-bottom: 24px; }
.kpi-card { background: #fffaf0; border: 1px solid #ecd9a1; border-radius: 12px; padding: 20px; display: flex; align-items: center; gap: 16px; }
.kpi-icon { width: 48px; height: 48px; background: rgba(243, 184, 51, 0.15); border-radius: 10px; display: flex; align-items: center; justify-content: center; color: #f3b833; font-size: 24px; }
.kpi-info { display: flex; flex-direction: column; }
.kpi-label { font-size: 12px; color: #8b6f34; margin-bottom: 4px; }
.kpi-value { font-size: 22px; font-weight: bold; color: #5c3d00; }
.kpi-unit { font-size: 12px; color: #8b6f34; }
.kpi-tag { font-size: 12px; padding: 2px 8px; background: rgba(243, 184, 51, 0.15); border-radius: 4px; }
.chart-section { background: #fffaf0; border: 1px solid #ecd9a1; border-radius: 12px; padding: 20px; margin-bottom: 24px; }
.section-title { font-size: 14px; font-weight: 600; color: #5c3d00; margin-bottom: 16px; }
.chart-container { height: 320px; }
.warning-banner { background: #fffbe6; border: 1px solid #ffe58f; border-radius: 8px; padding: 12px 16px; display: flex; align-items: center; gap: 8px; color: #ad6800; font-size: 13px; }
</style>
