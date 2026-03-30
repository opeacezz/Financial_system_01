<template>
  <div class="behavior-overview-page page-container">
    <div class="page-header">
      <h2>用户行为分析概览</h2>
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
        <el-button type="primary" :loading="overviewLoading" @click="refresh">
          {{ overviewLoading ? '加载中...' : '刷新数据' }}
        </el-button>
      </div>
    </div>

    <!-- KPI 指标 -->
    <div class="kpi-grid">
      <div class="kpi-card">
        <div class="kpi-icon"><el-icon><User /></el-icon></div>
        <div class="kpi-info">
          <span class="kpi-label">访客数（UV）</span>
          <span class="kpi-value">{{ kpi.uv ?? '—' }}</span>
        </div>
      </div>
      <div class="kpi-card">
        <div class="kpi-icon"><el-icon><View /></el-icon></div>
        <div class="kpi-info">
          <span class="kpi-label">浏览量（PV）</span>
          <span class="kpi-value">{{ kpi.pv ?? '—' }}</span>
        </div>
      </div>
      <div class="kpi-card">
        <div class="kpi-icon"><el-icon><TrendCharts /></el-icon></div>
        <div class="kpi-info">
          <span class="kpi-label">转化率</span>
          <span class="kpi-value">{{ kpi.conversionRate ?? '—' }}%</span>
        </div>
      </div>
      <div class="kpi-card">
        <div class="kpi-icon"><el-icon><Goods /></el-icon></div>
        <div class="kpi-info">
          <span class="kpi-label">热销商品数</span>
          <span class="kpi-value">{{ kpi.hotItemCount ?? '—' }}</span>
        </div>
      </div>
    </div>

    <!-- 行为趋势图 + 热卖商品 -->
    <div class="grid-two">
      <div class="chart-section">
        <div class="section-title">UV / PV 趋势</div>
        <div class="chart-container">
          <BaseChart :option="trendOption" />
        </div>
      </div>
      <div class="table-section">
        <div class="section-title">热销商品 TOP 10</div>
        <el-table :data="hotItems" stripe border size="small">
          <el-table-column type="index" label="排名" width="60" />
          <el-table-column prop="itemId" label="商品ID" min-width="120" />
          <el-table-column prop="category" label="类目" min-width="120" />
          <el-table-column prop="salesCount" label="销量" min-width="100" sortable />
        </el-table>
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
import { normalizeBehaviorOverview } from "../utils/normalizeBehaviorApi";
import { defaultBehaviorDateRange, getBehaviorQueryParams } from "../utils/behaviorDateParams";

use([CanvasRenderer, LineChart, GridComponent, LegendComponent, TooltipComponent]);

defineOptions({ name: "BehaviorOverviewPage" });
defineRouteMeta({ name: "behaviorOverview", title: "行为概览", icon: "DataAnalysis", isKeepAlive: true });

const store = useDataCacheStore();
const dateRange = ref(defaultBehaviorDateRange());

const overviewLoading = computed(() => store.getLoadingState("behaviorOverview"));

const overviewPayload = computed(() => normalizeBehaviorOverview(store.userBehavior.overview));

const kpi = computed(() => overviewPayload.value || {});

const trendOption = computed(() => {
  const d = overviewPayload.value || {};
  const trend = d.trend || {};
  return buildLineOption({
    labels: trend.labels || [],
    series: [
      { name: "UV", type: "line", smooth: true, data: trend.uv || [], itemStyle: { color: "#f3b833" } },
      { name: "PV", type: "line", smooth: true, data: trend.pv || [], itemStyle: { color: "#d79b17" } },
    ],
  });
});

const hotItems = computed(() => overviewPayload.value?.hotItems || []);

const handleSearch = () => refresh();
const refresh = () => {
  store.fetchBehaviorOverview(getBehaviorQueryParams(dateRange));
};
</script>

<style scoped>
.behavior-overview-page { padding: 20px; }
.page-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 24px; }
.page-header h2 { margin: 0; color: #5c3d00; }
.header-actions { display: flex; gap: 12px; }
.kpi-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 16px; margin-bottom: 24px; }
.kpi-card { background: #fffaf0; border: 1px solid #ecd9a1; border-radius: 12px; padding: 20px; display: flex; align-items: center; gap: 16px; }
.kpi-icon { width: 48px; height: 48px; background: rgba(243, 184, 51, 0.15); border-radius: 10px; display: flex; align-items: center; justify-content: center; color: #f3b833; font-size: 24px; }
.kpi-info { display: flex; flex-direction: column; }
.kpi-label { font-size: 12px; color: #8b6f34; margin-bottom: 4px; }
.kpi-value { font-size: 22px; font-weight: bold; color: #5c3d00; }
.grid-two { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; }
.chart-section, .table-section { background: #fffaf0; border: 1px solid #ecd9a1; border-radius: 12px; padding: 20px; }
.section-title { font-size: 14px; font-weight: 600; color: #5c3d00; margin-bottom: 16px; }
.chart-container { height: 280px; }
</style>
