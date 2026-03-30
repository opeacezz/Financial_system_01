<template>
  <div class="rfm-overview-page page-container">
    <div class="page-header">
      <h2>RFM 客户分析概览</h2>
      <div class="header-actions">
        <el-date-picker
          v-model="refDate"
          type="date"
          placeholder="选择参考日期"
          value-format="YYYY-MM-DD"
          @change="handleSearch"
        />
        <el-button type="primary" :loading="store.getLoadingState('rfmOverview')" @click="refresh">
          {{ store.getLoadingState('rfmOverview') ? '加载中...' : '刷新数据' }}
        </el-button>
      </div>
    </div>

    <!-- KPI 指标卡片 -->
    <div class="kpi-grid">
      <div class="kpi-card">
        <div class="kpi-icon"><el-icon><User /></el-icon></div>
        <div class="kpi-info">
          <span class="kpi-label">客户总数</span>
          <span class="kpi-value">{{ kpi.totalCustomers ?? '—' }}</span>
        </div>
      </div>
      <div class="kpi-card">
        <div class="kpi-icon"><el-icon><Timer /></el-icon></div>
        <div class="kpi-info">
          <span class="kpi-label">平均最近购买天数（R）</span>
          <span class="kpi-value">{{ kpi.avgR ?? '—' }} 天</span>
        </div>
      </div>
      <div class="kpi-card">
        <div class="kpi-icon"><el-icon><Sell /></el-icon></div>
        <div class="kpi-info">
          <span class="kpi-label">平均购买频次（F）</span>
          <span class="kpi-value">{{ kpi.avgF ?? '—' }}</span>
        </div>
      </div>
      <div class="kpi-card">
        <div class="kpi-icon"><el-icon><Money /></el-icon></div>
        <div class="kpi-info">
          <span class="kpi-label">平均消费金额（M）</span>
          <span class="kpi-value">{{ kpi.avgM ?? '—' }} 元</span>
        </div>
      </div>
    </div>

    <!-- 分群饼图 -->
    <div class="grid-two">
      <div class="chart-section">
        <div class="section-title">客户分群占比</div>
        <div class="chart-container">
          <BaseChart :option="pieOption" />
        </div>
      </div>
      <div class="table-section">
        <div class="section-title">分群明细</div>
        <el-table :data="segmentTableData" stripe border size="small">
          <el-table-column prop="segmentName" label="分群名称" min-width="120" />
          <el-table-column prop="customerCount" label="客户数" min-width="100" sortable />
          <el-table-column prop="percentage" label="占比" min-width="80" sortable>
            <template #default="{ row }">{{ row.percentage }}%</template>
          </el-table-column>
          <el-table-column prop="avgR" label="平均R" min-width="80" />
          <el-table-column prop="avgF" label="平均F" min-width="80" />
          <el-table-column prop="avgM" label="平均M" min-width="80" />
        </el-table>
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
import { PieChart } from "echarts/charts";
import { LegendComponent, TooltipComponent } from "echarts/components";
import BaseChart from "@/components/decision/BaseChart.vue";
import { useDataCacheStore } from "@/stores/dataCache";
import { defineRouteMeta } from "@kesplus/kesplus";
import { buildPieOption } from "@/views/dashboard/modules/chart-options";

use([CanvasRenderer, PieChart, LegendComponent, TooltipComponent]);

defineOptions({ name: "RfmOverviewPage" });
defineRouteMeta({ name: "rfmOverview", title: "RFM概览", icon: "User", isKeepAlive: true });

const store = useDataCacheStore();
const refDate = ref("");

// 直接从 Store 读取（预加载数据，切换页面不重新加载）
const overviewData = computed(() => store.rfmAnalysis.overview);

const kpi = computed(() => {
  const d = overviewData.value || {};
  const metrics = d.rfmMetrics || {};
  return {
    totalCustomers: d.totalCustomers,
    avgR: metrics.avgR,
    avgF: metrics.avgF,
    avgM: metrics.avgM,
    warning: d.warning,
  };
});

const segmentTableData = computed(() => overviewData.value?.segments || []);

const pieOption = computed(() => {
  const segs = overviewData.value?.segments || [];
  return buildPieOption(segs.map((s) => ({ name: s.segmentName, value: s.customerCount })));
});

const handleSearch = () => refresh();
const refresh = () => {
  const params = {};
  if (refDate.value) params.referenceDate = refDate.value;
  store.fetchRfmOverview(params);
};
</script>

<style scoped>
.rfm-overview-page { padding: 20px; }
.page-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 24px; }
.page-header h2 { margin: 0; color: #5c3d00; }
.header-actions { display: flex; gap: 12px; }
.kpi-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 16px; margin-bottom: 24px; }
.kpi-card { background: #fffaf0; border: 1px solid #ecd9a1; border-radius: 12px; padding: 20px; display: flex; align-items: center; gap: 16px; }
.kpi-icon { width: 48px; height: 48px; background: rgba(243, 184, 51, 0.15); border-radius: 10px; display: flex; align-items: center; justify-content: center; color: #f3b833; font-size: 24px; }
.kpi-info { display: flex; flex-direction: column; }
.kpi-label { font-size: 12px; color: #8b6f34; margin-bottom: 4px; }
.kpi-value { font-size: 22px; font-weight: bold; color: #5c3d00; }
.grid-two { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; margin-bottom: 24px; }
.chart-section, .table-section { background: #fffaf0; border: 1px solid #ecd9a1; border-radius: 12px; padding: 20px; }
.section-title { font-size: 14px; font-weight: 600; color: #5c3d00; margin-bottom: 16px; }
.chart-container { height: 280px; }
.warning-banner { background: #fffbe6; border: 1px solid #ffe58f; border-radius: 8px; padding: 12px 16px; display: flex; align-items: center; gap: 8px; color: #ad6800; font-size: 13px; }
</style>
