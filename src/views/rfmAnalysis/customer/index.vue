<template>
  <div class="rfm-customer-page">
    <div class="rfm-customer-page__hero">
      <div class="hero-text">
        <h1>客户 RFM 详情</h1>
        <p>浏览全部客户画像，支持模糊搜索；点击行展开查看 RFM 指标与风险标签</p>
      </div>
      <div class="hero-toolbar">
        <el-input
          v-model="searchKeyword"
          class="search-input"
          placeholder="模糊搜索：客户 ID、分群名称、综合得分…"
          clearable
          :prefix-icon="Search"
        />
        <el-button type="primary" class="refresh-btn" :loading="listLoading" @click="reloadList">
          刷新列表
        </el-button>
      </div>
    </div>

    <div class="rfm-customer-page__stats">
      <div class="stat-pill">
        <span class="stat-pill__label">客户总数</span>
        <span class="stat-pill__value">{{ allRows.length }}</span>
      </div>
      <div class="stat-pill stat-pill--accent">
        <span class="stat-pill__label">当前匹配</span>
        <span class="stat-pill__value">{{ filteredRows.length }}</span>
      </div>
    </div>

    <div class="table-shell">
      <el-table
        v-loading="listLoading"
        :data="filteredRows"
        row-key="customerId"
        class="customer-table"
        border
        stripe
        highlight-current-row
        :expand-row-keys="expandedKeys"
        @expand-change="onExpandChange"
      >
        <el-table-column type="expand" width="48">
          <template #default="{ row }">
            <div class="expand-panel" v-loading="detailLoading && detailCustomerId === row.customerId">
              <template v-if="detailForRow(row)">
                <div class="detail-card">
                  <div class="detail-card__head">
                    <div>
                      <span class="detail-card__eyebrow">客户画像</span>
                      <div class="detail-card__title">
                        客户ID：<strong>{{ detailForRow(row).customerId }}</strong>
                      </div>
                    </div>
                    <el-tag type="warning" effect="dark" round size="large" class="segment-tag">
                      {{ detailForRow(row).segment || detailForRow(row).segmentName || "未知分群" }}
                    </el-tag>
                  </div>

                  <div class="detail-metrics">
                    <div
                      v-for="m in metricBlocks(detailForRow(row))"
                      :key="m.key"
                      class="metric-tile"
                    >
                      <div
                        class="metric-ring"
                        :style="{ '--pct': m.pct, '--hue': m.hue }"
                      >
                        <span class="metric-ring__num">{{ m.display }}</span>
                      </div>
                      <span class="metric-tile__label">{{ m.label }}</span>
                      <span class="metric-tile__desc">{{ m.desc }}</span>
                    </div>
                  </div>

                  <div class="detail-card__tags">
                    <span
                      v-if="detailForRow(row).churnProbability != null"
                      class="pill pill--churn"
                    >
                      流失概率：{{ (Number(detailForRow(row).churnProbability) * 100).toFixed(1) }}%
                    </span>
                    <span
                      v-if="detailForRow(row).riskLevel"
                      class="pill"
                      :class="riskPillClass(detailForRow(row).riskLevel)"
                    >
                      风险等级：{{ detailForRow(row).riskLevel }}
                    </span>
                  </div>
                </div>
              </template>
              <div v-else-if="!detailLoading" class="expand-placeholder">
                暂无详情数据，请稍后重试
              </div>
            </div>
          </template>
        </el-table-column>

        <el-table-column type="index" label="#" width="56" align="center" />
        <el-table-column prop="customerId" label="客户 ID" min-width="160" show-overflow-tooltip />
        <el-table-column prop="segmentName" label="所属分群" min-width="140">
          <template #default="{ row }">
            <el-tag size="small" effect="plain" class="row-segment-tag">
              {{ row.segmentName || "—" }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="rfmScore" label="综合得分" width="110" align="center" sortable>
          <template #default="{ row }">
            <span class="score-chip">{{ row.rfmScore ?? "—" }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="rScore" label="R" width="72" align="center" sortable />
        <el-table-column prop="fScore" label="F" width="72" align="center" sortable />
        <el-table-column prop="mScore" label="M" width="72" align="center" sortable />
        <el-table-column prop="totalAmount" label="累计消费" min-width="120" sortable>
          <template #default="{ row }">
            ¥{{ Number(row.totalAmount || 0).toLocaleString() }}
          </template>
        </el-table-column>
        <el-table-column prop="orderCount" label="订单数" width="96" align="center" sortable />
        <el-table-column prop="lastDate" label="最近购买" min-width="120" show-overflow-tooltip />
        <el-table-column label="操作" width="100" align="center" fixed="right">
          <template #default="{ row }">
            <el-button link type="primary" @click.stop="toggleExpand(row)">
              {{ expandedKeys.includes(row.customerId) ? "收起" : "展开" }}
            </el-button>
          </template>
        </el-table-column>
      </el-table>
    </div>
  </div>
</template>

<script setup>
import { computed, nextTick, ref, watch } from "vue";
import { Search } from "@element-plus/icons-vue";
import { useRfmCustomerDetail, useRfmRanking } from "../hooks/useRfmAnalysis";
import { defineRouteMeta } from "@kesplus/kesplus";

defineOptions({ name: "RfmCustomerDetailPage" });
defineRouteMeta({ name: "rfmCustomer", title: "客户详情", icon: "UserFilled", isKeepAlive: true });

const LIST_TOP_N = 500;
const searchKeyword = ref("");
const expandedKeys = ref([]);
const detailCustomerId = ref("");

// 使用全局数据缓存 Store（Ranking 数据在登录后预加载，详情实时请求）
const store = useDataCacheStore();
const listLoading = computed(() => store.getLoadingState("rfmRanking"));
const detailLoading = computed(() => store.getLoadingState("rfmCustomer"));

// 列表数据：优先从 Store 读取（已预加载），同时也保留手动刷新能力
const allRows = computed(() => store.rfmAnalysis.ranking || []);

const filteredRows = computed(() => {
  const kw = searchKeyword.value.trim().toLowerCase();
  const rows = allRows.value;
  if (!kw) return rows;
  return rows.filter((row) => {
    const id = String(row.customerId ?? "").toLowerCase();
    const seg = String(row.segmentName ?? "").toLowerCase();
    const score = String(row.rfmScore ?? "");
    const r = String(row.rScore ?? "");
    const f = String(row.fScore ?? "");
    const m = String(row.mScore ?? "");
    return (
      id.includes(kw) ||
      seg.includes(kw) ||
      score.includes(kw) ||
      r.includes(kw) ||
      f.includes(kw) ||
      m.includes(kw)
    );
  });
});

function clampPct(n, max = 5) {
  const v = Number(n);
  if (Number.isNaN(v) || max <= 0) return "0%";
  const ratio = Math.min(Math.max(v / max, 0), 1);
  return `${ratio * 100}%`;
}

function metricBlocks(d) {
  const r = d.rScore;
  const f = d.fScore;
  const m = d.mScore;
  const total = d.rfmScore;
  return [
    {
      key: "r",
      label: "R 值",
      display: r ?? "—",
      desc: typeof r === "number" ? `最近活跃度得分 ${r}` : "最近购买相关得分",
      pct: clampPct(r, 5),
      hue: "42",
    },
    {
      key: "f",
      label: "F 值",
      display: f ?? "—",
      desc: typeof f === "number" ? `购买频次得分 ${f}` : "频次相关得分",
      pct: clampPct(f, 5),
      hue: "38",
    },
    {
      key: "m",
      label: "M 值",
      display: m ?? "—",
      desc: typeof m === "number" ? `消费金额得分 ${m}` : "金额相关得分",
      pct: clampPct(m, 5),
      hue: "32",
    },
    {
      key: "t",
      label: "综合得分",
      display: total ?? "—",
      desc: "客户价值综合评级",
      pct: clampPct(total, 5),
      hue: "28",
    },
  ];
}

function riskPillClass(level) {
  if (level === "高") return "pill--risk-high";
  if (level === "中") return "pill--risk-mid";
  return "pill--risk-low";
}

function detailForRow(row) {
  if (detailCustomerId.value === row.customerId) {
    return store.rfmAnalysis.customerDetails[row.customerId] || null;
  }
  return null;
}

function reloadList() {
  store.fetchRfmRanking({ topN: LIST_TOP_N });
}

function onExpandChange(row, expandedRows) {
  const open = expandedRows.some((r) => r.customerId === row.customerId);
  if (open) {
    expandedKeys.value = [row.customerId];
    detailCustomerId.value = row.customerId;
    nextTick(() => {
      store.fetchRfmCustomerDetail(row.customerId);
    });
  } else {
    expandedKeys.value = [];
    if (detailCustomerId.value === row.customerId) {
      detailCustomerId.value = "";
    }
  }
}

function toggleExpand(row) {
  const id = row.customerId;
  if (expandedKeys.value.includes(id)) {
    expandedKeys.value = [];
    detailCustomerId.value = "";
  } else {
    expandedKeys.value = [id];
    detailCustomerId.value = id;
    nextTick(() => {
      store.fetchRfmCustomerDetail(id);
    });
  }
}

reloadList();
</script>

<style scoped>
.rfm-customer-page {
  min-height: 100%;
  padding: 20px 24px 32px;
  background: linear-gradient(165deg, #fff9e8 0%, #f7f2e8 38%, #f0ebe3 100%);
  box-sizing: border-box;
}

.rfm-customer-page__hero {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-end;
  justify-content: space-between;
  gap: 20px;
  margin-bottom: 20px;
}

.hero-text h1 {
  margin: 0 0 8px;
  font-size: 22px;
  font-weight: 700;
  color: #3d2f0a;
  letter-spacing: 0.02em;
}

.hero-text p {
  margin: 0;
  font-size: 13px;
  color: #7a6a47;
  max-width: 520px;
  line-height: 1.55;
}

.hero-toolbar {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  align-items: center;
}

.search-input {
  width: min(420px, 100%);
}

.search-input :deep(.el-input__wrapper) {
  border-radius: 999px;
  box-shadow: 0 2px 12px rgba(212, 165, 40, 0.12);
  border: 1px solid rgba(212, 165, 40, 0.35);
  background: rgba(255, 255, 255, 0.92);
}

.refresh-btn {
  border-radius: 999px;
  padding: 0 22px;
  font-weight: 600;
  box-shadow: 0 4px 14px rgba(215, 155, 23, 0.35);
}

.rfm-customer-page__stats {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  margin-bottom: 16px;
}

.stat-pill {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  padding: 8px 16px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.75);
  border: 1px solid rgba(212, 165, 40, 0.25);
  backdrop-filter: blur(8px);
}

.stat-pill--accent {
  background: linear-gradient(120deg, rgba(243, 184, 51, 0.25), rgba(255, 255, 255, 0.85));
  border-color: rgba(243, 184, 51, 0.45);
}

.stat-pill__label {
  font-size: 12px;
  color: #6b5c38;
}

.stat-pill__value {
  font-size: 18px;
  font-weight: 700;
  color: #4a3b12;
}

.table-shell {
  background: rgba(255, 255, 255, 0.88);
  border-radius: 16px;
  padding: 8px 8px 12px;
  border: 1px solid rgba(212, 165, 40, 0.22);
  box-shadow: 0 16px 40px rgba(80, 60, 20, 0.08);
}

.customer-table {
  --el-table-border-color: rgba(212, 165, 40, 0.2);
  --el-table-header-bg-color: rgba(255, 246, 220, 0.9);
  border-radius: 12px;
  overflow: hidden;
}

.customer-table :deep(.el-table__expanded-cell) {
  padding: 0;
  background: transparent;
}

.row-segment-tag {
  border-color: rgba(243, 184, 51, 0.45);
  color: #6b4e0a;
}

.score-chip {
  display: inline-block;
  min-width: 2.5em;
  padding: 2px 10px;
  border-radius: 999px;
  font-weight: 700;
  font-size: 13px;
  color: #5c3d00;
  background: linear-gradient(135deg, rgba(243, 184, 51, 0.35), rgba(255, 255, 255, 0.9));
}

.expand-panel {
  padding: 20px 24px 24px;
  background: linear-gradient(180deg, rgba(255, 250, 235, 0.95), rgba(255, 255, 255, 0.65));
  border-top: 1px solid rgba(212, 165, 40, 0.15);
}

.expand-placeholder {
  padding: 24px;
  text-align: center;
  color: #8b7355;
  font-size: 13px;
}

.detail-card {
  max-width: 1100px;
  margin: 0 auto;
  padding: 22px 24px 20px;
  border-radius: 16px;
  background: linear-gradient(145deg, #fffdf8 0%, #fff7e4 100%);
  border: 1px solid rgba(236, 217, 161, 0.85);
  box-shadow: 0 12px 32px rgba(92, 61, 0, 0.08);
}

.detail-card__head {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 16px;
  margin-bottom: 22px;
}

.detail-card__eyebrow {
  display: block;
  font-size: 11px;
  text-transform: uppercase;
  letter-spacing: 0.12em;
  color: #a68b4a;
  margin-bottom: 6px;
}

.detail-card__title {
  font-size: 15px;
  color: #4a3b12;
}

.detail-card__title strong {
  font-size: 17px;
  color: #2f2408;
}

.segment-tag {
  font-weight: 600;
  border: none;
}

.detail-metrics {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 16px;
  margin-bottom: 20px;
}

@media (max-width: 1024px) {
  .detail-metrics {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

.metric-tile {
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  padding: 18px 12px 16px;
  border-radius: 14px;
  background: rgba(255, 255, 255, 0.65);
  border: 1px solid rgba(236, 217, 161, 0.55);
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.8);
}

.metric-ring {
  --pct: 40%;
  --hue: 42;
  position: relative;
  width: 88px;
  height: 88px;
  border-radius: 50%;
  margin-bottom: 12px;
  background: conic-gradient(
    hsl(var(--hue), 78%, 52%) var(--pct),
    rgba(236, 217, 161, 0.45) 0
  );
  display: flex;
  align-items: center;
  justify-content: center;
}

.metric-ring::after {
  content: "";
  position: absolute;
  width: 64px;
  height: 64px;
  border-radius: 50%;
  background: #fffaf0;
  box-shadow: inset 0 2px 8px rgba(92, 61, 0, 0.06);
}

.metric-ring__num {
  position: relative;
  z-index: 1;
  font-size: 22px;
  font-weight: 800;
  color: #3d2f0a;
}

.metric-tile__label {
  font-size: 14px;
  font-weight: 700;
  color: #4a3b12;
  margin-bottom: 4px;
}

.metric-tile__desc {
  font-size: 11px;
  line-height: 1.45;
  color: #7a6a47;
}

.detail-card__tags {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}

.pill {
  display: inline-flex;
  align-items: center;
  padding: 6px 14px;
  border-radius: 999px;
  font-size: 12px;
  font-weight: 600;
}

.pill--churn {
  background: linear-gradient(120deg, #ffe4ec, #fff5f8);
  color: #b12a5c;
  border: 1px solid rgba(177, 42, 92, 0.2);
}

.pill--risk-high {
  background: linear-gradient(120deg, #ffe8e0, #fff5f0);
  color: #c43d1a;
  border: 1px solid rgba(196, 61, 26, 0.25);
}

.pill--risk-mid {
  background: linear-gradient(120deg, #fff3d9, #fffaf0);
  color: #a66b00;
  border: 1px solid rgba(166, 107, 0, 0.28);
}

.pill--risk-low {
  background: linear-gradient(120deg, #e8f8ef, #f4fff8);
  color: #1f7a45;
  border: 1px solid rgba(31, 122, 69, 0.22);
}
</style>
