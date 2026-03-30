<template>
  <div class="rfm-segments-page page-container">
    <div class="page-header">
      <h2>RFM 客户分群列表</h2>
      <el-button :loading="store.getLoadingState('rfmSegments')" @click="refresh">
        {{ store.getLoadingState('rfmSegments') ? '加载中...' : '刷新' }}
      </el-button>
    </div>

    <!-- 分群卡片 -->
    <div class="segment-grid">
      <div
        v-for="item in segmentCards"
        :key="item.segmentCode"
        class="segment-card"
        :class="'segment-' + item.segmentCode?.toLowerCase()"
      >
        <div class="segment-header">
          <span class="segment-name">{{ item.segmentName }}</span>
          <span class="segment-badge">{{ item.percentage }}%</span>
        </div>
        <div class="segment-stats">
          <div class="stat-item">
            <span class="stat-label">客户数</span>
            <span class="stat-value">{{ item.customerCount }}</span>
          </div>
          <div class="stat-item">
            <span class="stat-label">平均R</span>
            <span class="stat-value">{{ item.avgR }}天</span>
          </div>
          <div class="stat-item">
            <span class="stat-label">平均F</span>
            <span class="stat-value">{{ item.avgF }}</span>
          </div>
          <div class="stat-item">
            <span class="stat-label">平均M</span>
            <span class="stat-value">¥{{ item.avgM }}</span>
          </div>
        </div>
        <div class="segment-tags">
          <el-tag v-for="char in (item.characteristics || '').split(',')" :key="char" size="small" type="info">
            {{ char.trim() }}
          </el-tag>
        </div>
      </div>
    </div>

    <!-- 分群表格 -->
    <div class="table-section">
      <div class="section-title">分群明细表</div>
      <el-table :data="segmentTableData" stripe border size="small">
        <el-table-column prop="segmentName" label="分群名称" min-width="120" />
        <el-table-column prop="customerCount" label="客户数" min-width="100" sortable />
        <el-table-column prop="percentage" label="占比" min-width="80" sortable>
          <template #default="{ row }">{{ row.percentage }}%</template>
        </el-table-column>
        <el-table-column prop="avgR" label="平均R值" min-width="100" />
        <el-table-column prop="avgF" label="平均F值" min-width="100" />
        <el-table-column prop="avgM" label="平均M值" min-width="100" />
        <el-table-column prop="totalRevenue" label="贡献营收" min-width="120">
          <template #default="{ row }">¥{{ (row.totalRevenue || 0).toLocaleString() }}</template>
        </el-table-column>
        <el-table-column prop="characteristics" label="特征标签" min-width="200" show-overflow-tooltip />
      </el-table>
    </div>
  </div>
</template>

<script setup>
import { computed } from "vue";
import { useDataCacheStore } from "@/stores/dataCache";
import { defineRouteMeta } from "@kesplus/kesplus";

defineOptions({ name: "RfmSegmentsPage" });
defineRouteMeta({ name: "rfmSegments", title: "客户分群", icon: "Grid", isKeepAlive: true });

const store = useDataCacheStore();

const segmentsData = computed(() => store.rfmAnalysis.segments);
const segmentTableData = computed(() => segmentsData.value || []);
const segmentCards = computed(() => segmentsData.value || []);

const refresh = () => store.fetchRfmSegments();
</script>

<style scoped>
.rfm-segments-page { padding: 20px; }
.page-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 24px; }
.page-header h2 { margin: 0; color: #5c3d00; }
.segment-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(280px, 1fr)); gap: 16px; margin-bottom: 24px; }
.segment-card { background: #fffaf0; border: 1px solid #ecd9a1; border-radius: 12px; padding: 20px; }
.segment-card.segment-vip { border-color: #f3b833; background: linear-gradient(135deg, #fffaf0, #fff3cc); }
.segment-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 16px; }
.segment-name { font-size: 16px; font-weight: bold; color: #5c3d00; }
.segment-badge { background: #f3b833; color: #fff; border-radius: 20px; padding: 2px 10px; font-size: 12px; }
.segment-stats { display: grid; grid-template-columns: repeat(2, 1fr); gap: 12px; margin-bottom: 12px; }
.stat-item { display: flex; flex-direction: column; }
.stat-label { font-size: 11px; color: #8b6f34; }
.stat-value { font-size: 18px; font-weight: bold; color: #5c3d00; }
.segment-tags { display: flex; flex-wrap: wrap; gap: 6px; }
.table-section { background: #fffaf0; border: 1px solid #ecd9a1; border-radius: 12px; padding: 20px; }
.section-title { font-size: 14px; font-weight: 600; color: #5c3d00; margin-bottom: 16px; }
</style>
