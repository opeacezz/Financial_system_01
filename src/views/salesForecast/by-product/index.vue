<template>
  <div class="forecast-by-product-page page-container">
    <div class="page-header">
      <h2>商品维度销售预测</h2>
      <div class="header-actions">
        <el-input-number
          v-model="topN"
          :min="5"
          :max="50"
          placeholder="Top N"
          style="width: 120px"
        />
        <el-button type="primary" :loading="productLoading" @click="refresh">
          查询
        </el-button>
      </div>
    </div>

    <!-- 预测柱状图 -->
    <div class="chart-section">
      <div class="section-title">重点商品预测销量排行</div>
      <div class="chart-container">
        <BaseChart :option="rankOption" />
      </div>
    </div>

    <!-- 商品明细表 -->
    <div class="table-section">
      <div class="section-title">商品预测明细</div>
      <el-table :data="productTableData" stripe border size="small">
        <el-table-column prop="productName" label="商品名称" min-width="260" show-overflow-tooltip />
        <el-table-column prop="category" label="类目" min-width="120" />
        <el-table-column prop="predictedSales" label="预测销量" min-width="100" sortable />
        <el-table-column prop="predictedRevenue" label="预测销售额" min-width="120" sortable>
          <template #default="{ row }">{{ row.predictedRevenue }} 元</template>
        </el-table-column>
        <el-table-column prop="confidence" label="置信度" min-width="80" sortable>
          <template #default="{ row }">{{ formatConfidenceWithUnit(row.confidence) }}</template>
        </el-table-column>
        <el-table-column prop="lastYearSamePeriod" label="去年同期" min-width="100" />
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
import { formatConfidenceWithUnit } from "@/utils/confidenceFormat";
import { defineRouteMeta } from "@kesplus/kesplus";
import { buildBarOption } from "@/views/dashboard/modules/chart-options";

use([CanvasRenderer, BarChart, GridComponent, TooltipComponent]);

defineOptions({ name: "SalesForecastByProductPage" });
defineRouteMeta({ name: "salesForecastByProduct", title: "商品维预测", icon: "Goods", isKeepAlive: true });

const store = useDataCacheStore();
const topN = ref(10);

const productData = computed(() => store.salesForecast.byProduct);
const productLoading = computed(() => store.getLoadingState("salesByProduct"));

const rankOption = computed(() => {
  if (!productData.value) return {};
  const rows = productData.value.products || [];
  return buildBarOption({
    labels: rows.map((r) => r.productName?.slice(0, 8) || ""),
    data: rows.map((r) => r.predictedSales),
    color: "#f3b833",
  });
});

const productTableData = computed(() => productData.value?.products || []);

const refresh = () => {
  store.fetchSalesByProduct({ topN: topN.value });
};
</script>

<style scoped>
.forecast-by-product-page { padding: 20px; }
.page-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 24px; }
.page-header h2 { margin: 0; color: #5c3d00; }
.header-actions { display: flex; gap: 12px; }
.chart-section { background: #fffaf0; border: 1px solid #ecd9a1; border-radius: 12px; padding: 20px; margin-bottom: 24px; }
.table-section { background: #fffaf0; border: 1px solid #ecd9a1; border-radius: 12px; padding: 20px; }
.section-title { font-size: 14px; font-weight: 600; color: #5c3d00; margin-bottom: 16px; }
.chart-container { height: 300px; }
</style>
