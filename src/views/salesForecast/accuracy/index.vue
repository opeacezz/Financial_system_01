<template>
  <div class="forecast-accuracy-page page-container">
    <div class="page-header">
      <h2>预测准确率评估</h2>
      <el-button :loading="accuracyLoading" @click="refresh">刷新指标</el-button>
    </div>

    <!-- 准确率指标 -->
    <div class="kpi-grid">
      <div class="kpi-card kpi-primary">
        <span class="kpi-label">平均绝对百分比误差（MAPE）</span>
        <span class="kpi-value">{{ metrics.mape ?? '—' }}</span>
        <span class="kpi-hint">越低越好，目标 &lt; 15%</span>
      </div>
      <div class="kpi-card">
        <span class="kpi-label">均方根误差（RMSE）</span>
        <span class="kpi-value">{{ metrics.rmse ?? '—' }}</span>
        <span class="kpi-hint">预测值与实际值的偏差</span>
      </div>
      <div class="kpi-card">
        <span class="kpi-label">预测命中率</span>
        <span class="kpi-value">{{ metrics.hitRate ?? '—' }}</span>
        <span class="kpi-hint">误差 &lt; 10% 的比例</span>
      </div>
      <div class="kpi-card">
        <span class="kpi-label">样本数量</span>
        <span class="kpi-value">{{ metrics.sampleCount ?? '—' }}</span>
        <span class="kpi-hint">参与评估的历史样本</span>
      </div>
    </div>

    <!-- 准确率趋势图 -->
    <div class="chart-section">
      <div class="section-title">近30日 MAPE 趋势</div>
      <div class="chart-container">
        <BaseChart :option="trendOption" />
      </div>
    </div>

    <!-- 模型对比 -->
    <div class="table-section">
      <div class="section-title">分模型准确率对比</div>
      <el-table :data="modelCompareData" stripe border size="small">
        <el-table-column prop="modelName" label="模型" min-width="140" />
        <el-table-column prop="mape" label="MAPE" min-width="100" sortable />
        <el-table-column prop="rmse" label="RMSE" min-width="100" sortable />
        <el-table-column prop="hitRate" label="命中率" min-width="100" sortable>
          <template #default="{ row }">{{ row.hitRate }}%</template>
        </el-table-column>
        <el-table-column prop="weight" label="融合权重" min-width="100">
          <template #default="{ row }">{{ row.weight }}%</template>
        </el-table-column>
      </el-table>
    </div>
  </div>
</template>

<script setup>
import { computed } from "vue";
import { use } from "echarts/core";
import { CanvasRenderer } from "echarts/renderers";
import { LineChart } from "echarts/charts";
import { GridComponent, TooltipComponent } from "echarts/components";
import BaseChart from "@/components/decision/BaseChart.vue";
import { useDataCacheStore } from "@/stores/dataCache";
import { defineRouteMeta } from "@kesplus/kesplus";
import { buildLineOption } from "@/views/dashboard/modules/chart-options";

use([CanvasRenderer, LineChart, GridComponent, TooltipComponent]);

defineOptions({ name: "SalesForecastAccuracyPage" });
defineRouteMeta({ name: "salesForecastAccuracy", title: "预测准确率", icon: "Finished", isKeepAlive: true });

const store = useDataCacheStore();

const accuracyData = computed(() => store.salesForecast.accuracy);
const accuracyLoading = computed(() => store.getLoadingState("salesAccuracy"));

const metrics = computed(() => accuracyData.value || {});
const trendOption = computed(() => {
  if (!accuracyData.value) return {};
  const t = accuracyData.value.mapeTrend || { labels: [], series: [] };
  return buildLineOption({
    labels: t.labels,
    series: [{ name: "MAPE", type: "line", smooth: true, data: t.series, itemStyle: { color: "#f3b833" } }],
  });
});
const modelCompareData = computed(() => accuracyData.value?.models || []);

const refresh = () => store.fetchSalesAccuracy();
</script>

<style scoped>
.forecast-accuracy-page { padding: 20px; }
.page-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 24px; }
.page-header h2 { margin: 0; color: #5c3d00; }
.kpi-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 16px; margin-bottom: 24px; }
.kpi-card { background: #fffaf0; border: 1px solid #ecd9a1; border-radius: 12px; padding: 20px; display: flex; flex-direction: column; }
.kpi-primary { border-color: #f3b833; background: linear-gradient(135deg, #fffaf0, #fff3cc); }
.kpi-label { font-size: 12px; color: #8b6f34; margin-bottom: 8px; }
.kpi-value { font-size: 28px; font-weight: bold; color: #5c3d00; margin-bottom: 4px; }
.kpi-hint { font-size: 11px; color: #8b6f34; }
.chart-section { background: #fffaf0; border: 1px solid #ecd9a1; border-radius: 12px; padding: 20px; margin-bottom: 24px; }
.table-section { background: #fffaf0; border: 1px solid #ecd9a1; border-radius: 12px; padding: 20px; }
.section-title { font-size: 14px; font-weight: 600; color: #5c3d00; margin-bottom: 16px; }
.chart-container { height: 260px; }
</style>
