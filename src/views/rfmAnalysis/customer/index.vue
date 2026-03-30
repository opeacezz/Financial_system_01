<template>
  <div class="rfm-customer-detail-page page-container">
    <div class="page-header">
      <h2>RFM 客户详情</h2>
      <div class="header-actions">
        <el-input
          v-model="customerId"
          placeholder="请输入客户ID"
          style="width: 220px"
          clearable
        />
        <el-button type="primary" :loading="detailLoading" @click="handleSearch">
          查询
        </el-button>
      </div>
    </div>

    <!-- 客户 RFM 雷达卡 -->
    <div v-if="customerDetail" class="customer-card">
      <div class="customer-header">
        <div class="customer-id">
          <span class="label">客户ID：</span>
          <span class="value">{{ customerDetail.customerId }}</span>
        </div>
        <div class="customer-segment">
          <el-tag type="warning" size="large">{{ customerDetail.segment || '未知分群' }}</el-tag>
        </div>
      </div>

      <div class="rfm-scores">
        <div class="score-item score-r">
          <div class="score-ring" :style="{ '--pct': (customerDetail.rScore || 0) * 20 + '%' }">
            <span class="score-num">{{ customerDetail.rScore }}</span>
          </div>
          <span class="score-label">R值</span>
          <span class="score-desc">最近购买距今 {{ customerDetail.rScore }} 天</span>
        </div>
        <div class="score-item score-f">
          <div class="score-ring" :style="{ '--pct': (customerDetail.fScore || 0) * 20 + '%' }">
            <span class="score-num">{{ customerDetail.fScore }}</span>
          </div>
          <span class="score-label">F值</span>
          <span class="score-desc">购买频次 {{ customerDetail.fScore }} 次</span>
        </div>
        <div class="score-item score-m">
          <div class="score-ring" :style="{ '--pct': (customerDetail.mScore || 0) * 20 + '%' }">
            <span class="score-num">{{ customerDetail.mScore }}</span>
          </div>
          <span class="score-label">M值</span>
          <span class="score-desc">累计消费 ¥{{ customerDetail.mScore }}</span>
        </div>
        <div class="score-item score-total">
          <div class="score-ring score-total-ring" :style="{ '--pct': (customerDetail.rfmScore || 0) * 10 + '%' }">
            <span class="score-num">{{ customerDetail.rfmScore }}</span>
          </div>
          <span class="score-label">综合得分</span>
          <span class="score-desc">客户价值评级</span>
        </div>
      </div>

      <div class="customer-tags">
        <el-tag v-if="customerDetail.churnProbability" type="danger">
          流失概率：{{ (customerDetail.churnProbability * 100).toFixed(1) }}%
        </el-tag>
        <el-tag v-if="customerDetail.riskLevel" :type="customerDetail.riskLevel === '高' ? 'danger' : customerDetail.riskLevel === '中' ? 'warning' : 'success'">
          风险等级：{{ customerDetail.riskLevel }}
        </el-tag>
      </div>
    </div>

    <!-- 空状态 -->
    <div v-else class="empty-state">
      <el-empty description="请输入客户ID查询详情" />
    </div>
  </div>
</template>

<script setup>
import { computed, ref } from "vue";
import { useRfmCustomerDetail } from "../hooks/useRfmAnalysis";
import { defineRouteMeta } from "@kesplus/kesplus";

defineOptions({ name: "RfmCustomerDetailPage" });
defineRouteMeta({ name: "rfmCustomer", title: "客户详情", icon: "UserFilled" });

const customerId = ref("");
const { data: detailData, loading: detailLoading, run: fetchDetail } = useRfmCustomerDetail(customerId);

const customerDetail = computed(() => detailData.value || null);

const handleSearch = () => {
  if (customerId.value) {
    fetchDetail();
  }
};
</script>

<style scoped>
.rfm-customer-detail-page { padding: 20px; }
.page-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 24px; }
.page-header h2 { margin: 0; color: #5c3d00; }
.header-actions { display: flex; gap: 12px; }
.customer-card { background: #fffaf0; border: 1px solid #ecd9a1; border-radius: 12px; padding: 28px; }
.customer-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 24px; }
.customer-id .label { font-size: 13px; color: #8b6f34; }
.customer-id .value { font-size: 16px; font-weight: bold; color: #5c3d00; }
.rfm-scores { display: grid; grid-template-columns: repeat(4, 1fr); gap: 20px; margin-bottom: 20px; }
.score-item { display: flex; flex-direction: column; align-items: center; padding: 20px; background: rgba(243, 184, 51, 0.08); border-radius: 12px; }
.score-ring { width: 80px; height: 80px; border-radius: 50%; background: conic-gradient(#f3b833 var(--pct), #ecd9a1 0); display: flex; align-items: center; justify-content: center; margin-bottom: 12px; }
.score-ring::before { content: ''; width: 60px; height: 60px; background: #fffaf0; border-radius: 50%; }
.score-total-ring { background: conic-gradient(#d79b17 var(--pct), #ecd9a1 0); }
.score-num { position: relative; font-size: 24px; font-weight: bold; color: #5c3d00; z-index: 1; }
.score-label { font-size: 14px; font-weight: bold; color: #5c3d00; margin-bottom: 4px; }
.score-desc { font-size: 11px; color: #8b6f34; text-align: center; }
.customer-tags { display: flex; gap: 12px; }
.empty-state { padding: 60px; }
</style>
