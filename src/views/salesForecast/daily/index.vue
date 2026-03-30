<template>
  <div class="forecast-daily-page page-container">
    <div class="page-header">
      <h2>日粒度销售预测</h2>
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
        <el-button type="primary" :loading="dailyLoading" @click="refresh">
          查询预测
        </el-button>
      </div>
    </div>

    <!-- 置信区间图 -->
    <div class="chart-section">
      <div class="section-title">每日预测销量（含置信区间）</div>
      <div class="chart-container">
        <BaseChart :option="dailyOption" />
      </div>
    </div>

    <!-- 日粒度明细表 -->
    <div class="table-section">
      <div class="section-title">每日预测明细</div>
      <el-table :data="dailyTableData" stripe border size="small">
        <el-table-column prop="date" label="日期" min-width="120" />
        <el-table-column prop="predictedSales" label="预测销量" min-width="100" />
        <el-table-column prop="lowerBound" label="下限（95%）" min-width="120" />
        <el-table-column prop="upperBound" label="上限（95%）" min-width="120" />
        <el-table-column prop="confidence" label="置信度" min-width="80">
          <template #default="{ row }">{{ formatConfidenceWithUnit(row.confidence) }}</template>
        </el-table-column>
      </el-table>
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
import { formatConfidenceWithUnit } from "@/utils/confidenceFormat";
import { defineRouteMeta } from "@kesplus/kesplus";

use([CanvasRenderer, LineChart, GridComponent, LegendComponent, TooltipComponent]);

defineOptions({ name: "SalesForecastDailyPage" });
defineRouteMeta({ name: "salesForecastDaily", title: "日粒度预测", icon: "Calendar", isKeepAlive: true });

const store = useDataCacheStore();
const dateRange = ref([]);

const dailyData = computed(() => store.salesForecast.daily);
const dailyLoading = computed(() => store.getLoadingState("salesDaily"));

const dailyOption = computed(() => {
  if (!dailyData.value) return {};
  const rows = dailyData.value.daily || [];
  return {
    tooltip: { trigger: "axis" },
    legend: { bottom: 0, textStyle: { color: "#8b6f34" } },
    grid: { left: 24, right: 18, top: 36, bottom: 42, containLabel: true },
    xAxis: {
      type: "category",
      boundaryGap: false,
      data: rows.map((r) => r.date),
      axisLine: { lineStyle: { color: "#ecd9a1" } },
      axisLabel: { color: "#8c6a19" },
    },
    yAxis: {
      type: "value",
      axisLine: { show: false },
      splitLine: { lineStyle: { color: "rgba(217, 182, 92, 0.18)" } },
      axisLabel: { color: "#8c6a19" },
    },
    series: [
      {
        name: "预测销量",
        type: "line",
        smooth: true,
        data: rows.map((r) => r.predictedSales),
        itemStyle: { color: "#f3b833" },
        areaStyle: { color: "rgba(243, 184, 51, 0.18)" },
      },
      {
        name: "上限",
        type: "line",
        smooth: true,
        data: rows.map((r) => r.upperBound),
        itemStyle: { color: "#d79b17", opacity: 0.4 },
        lineStyle: { type: "dashed", opacity: 0.4 },
      },
      {
        name: "下限",
        type: "line",
        smooth: true,
        data: rows.map((r) => r.lowerBound),
        itemStyle: { color: "#d79b17", opacity: 0.4 },
        lineStyle: { type: "dashed", opacity: 0.4 },
      },
    ],
  };
});

const dailyTableData = computed(() => dailyData.value?.daily || []);

const handleSearch = () => refresh();
const refresh = () => {
  const params = {};
  if (dateRange.value && dateRange.value.length === 2) {
    params.startDate = dateRange.value[0];
    params.endDate = dateRange.value[1];
  }
  store.fetchSalesDaily(params);
};
</script>

<style scoped>
.forecast-daily-page { padding: 20px; }
.page-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 24px; }
.page-header h2 { margin: 0; color: #5c3d00; }
.header-actions { display: flex; gap: 12px; }
.chart-section { background: #fffaf0; border: 1px solid #ecd9a1; border-radius: 12px; padding: 20px; margin-bottom: 24px; }
.table-section { background: #fffaf0; border: 1px solid #ecd9a1; border-radius: 12px; padding: 20px; }
.section-title { font-size: 14px; font-weight: 600; color: #5c3d00; margin-bottom: 16px; }
.chart-container { height: 300px; }
</style>
