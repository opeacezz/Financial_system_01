<template>
  <div class="rfm-ranking-page page-container">
    <div class="page-header">
      <h2>RFM 客户价值排名</h2>
      <div class="header-actions">
        <el-input-number
          v-model="topN"
          :min="5"
          :max="100"
          placeholder="Top N"
          style="width: 120px"
        />
        <el-select v-model="segmentFilter" placeholder="全部客户" clearable style="width: 140px">
          <el-option label="S1 重要价值客户" value="S1" />
          <el-option label="S2 重要保持客户" value="S2" />
          <el-option label="S3 重要发展客户" value="S3" />
          <el-option label="S4 一般价值客户" value="S4" />
          <el-option label="S5 一般客户" value="S5" />
        </el-select>
        <el-button type="primary" :loading="store.getLoadingState('rfmRanking')" @click="refresh">
          查询
        </el-button>
      </div>
    </div>

    <!-- TOP10 柱状图 -->
    <div class="chart-section">
      <div class="section-title">客户价值 TOP 10</div>
      <div class="chart-container">
        <BaseChart :option="rankOption" />
      </div>
    </div>

    <!-- 排名表格 -->
    <div class="table-section">
      <div class="section-title">完整排名</div>
      <el-table :data="rankingTableData" stripe border size="small">
        <el-table-column type="index" label="排名" width="70" />
        <el-table-column prop="customerId" label="客户ID" min-width="140" />
        <el-table-column prop="segmentName" label="所属分群" min-width="120">
          <template #default="{ row }">
            <el-tag size="small">{{ row.segmentName || '—' }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="rScore" label="R值" min-width="80" sortable />
        <el-table-column prop="fScore" label="F值" min-width="80" sortable />
        <el-table-column prop="mScore" label="M值" min-width="80" sortable />
        <el-table-column prop="rfmScore" label="综合得分" min-width="100" sortable>
          <template #default="{ row }">
            <strong>{{ row.rfmScore }}</strong>
          </template>
        </el-table-column>
        <el-table-column prop="totalAmount" label="累计消费" min-width="120" sortable>
          <template #default="{ row }">¥{{ (row.totalAmount || 0).toLocaleString() }}</template>
        </el-table-column>
        <el-table-column prop="orderCount" label="订单数" min-width="100" sortable />
        <el-table-column prop="lastDate" label="最近购买" min-width="120" />
      </el-table>
    </div>
  </div>
</template>

<script setup>
import { computed, ref } from "vue";
import { use } from "echarts/core";
import { CanvasRenderer } from "echarts/renderers";
import { BarChart } from "echarts/charts";
import { GridComponent, TooltipComponent } from "echarts/components";
import BaseChart from "@/components/decision/BaseChart.vue";
import { useDataCacheStore } from "@/stores/dataCache";
import { defineRouteMeta } from "@kesplus/kesplus";
import { buildBarOption } from "@/views/dashboard/modules/chart-options";

use([CanvasRenderer, BarChart, GridComponent, TooltipComponent]);

defineOptions({ name: "RfmRankingPage" });
defineRouteMeta({ name: "rfmRanking", title: "客户排名", icon: "Rank", isKeepAlive: true });

const store = useDataCacheStore();
const topN = ref(20);
const segmentFilter = ref("");

// 直接从 Store 读取（预加载数据）
const rankingData = computed(() => store.rfmAnalysis.ranking || []);

const rankingTableData = computed(() => rankingData.value);

const rankOption = computed(() => {
  const rows = rankingData.value || [];
  const top10 = rows.slice(0, 10);
  return buildBarOption({
    labels: top10.map((r) => r.customerId?.slice(0, 8) || ""),
    data: top10.map((r) => r.rfmScore || 0),
    color: "#f3b833",
  });
});

const refresh = () => {
  const params = { topN: topN.value };
  if (segmentFilter.value) params.segmentFilter = segmentFilter.value;
  store.fetchRfmRanking(params);
};
</script>

<style scoped>
.rfm-ranking-page { padding: 20px; }
.page-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 24px; }
.page-header h2 { margin: 0; color: #5c3d00; }
.header-actions { display: flex; gap: 12px; }
.chart-section { background: #fffaf0; border: 1px solid #ecd9a1; border-radius: 12px; padding: 20px; margin-bottom: 24px; }
.table-section { background: #fffaf0; border: 1px solid #ecd9a1; border-radius: 12px; padding: 20px; }
.section-title { font-size: 14px; font-weight: 600; color: #5c3d00; margin-bottom: 16px; }
.chart-container { height: 300px; }
</style>
