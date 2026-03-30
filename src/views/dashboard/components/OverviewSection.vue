<template>
  <div class="decision-grid decision-grid--kpi">
    <DecisionKpiCard
      v-for="item in data.kpis"
      :key="item.label"
      :label="item.label"
      :value="item.value"
      :trend="item.trend"
      :hint="item.hint"
    />
  </div>

  <div class="decision-grid decision-grid--two">
    <DecisionPanel title="全站热度趋势" subtitle="基于访问日志与评论数据的7日监测" extra="已做聚合预处理">
      <BaseChart :option="trendOption" />
    </DecisionPanel>
    <DecisionPanel title="类目热度排行" subtitle="按 item_id 关联商品维表后输出" tone="accent">
      <BaseChart :option="rankingOption" />
    </DecisionPanel>
  </div>

  <DecisionDataTable
    title="热门商品监控"
    caption="仅展示预处理后的 Top 榜单，避免页面加载原始明细"
    :columns="columns"
    :data="data.hotProducts"
  />
</template>

<script setup>
import { computed } from "vue";
import BaseChart from "@/components/decision/BaseChart.vue";
import DecisionPanel from "@/components/decision/DecisionPanel.vue";
import DecisionKpiCard from "@/components/decision/DecisionKpiCard.vue";
import DecisionDataTable from "@/components/decision/DecisionDataTable.vue";
import { buildBarOption, buildLineOption } from "../modules/chart-options";

const props = defineProps({
  data: { type: Object, required: true },
});

const trendOption = computed(() =>
  buildLineOption({
    labels: props.data.trend.labels,
    series: [
      {
        name: "访问量",
        type: "line",
        smooth: true,
        data: props.data.trend.visits,
        itemStyle: { color: "#f3b833" },
        areaStyle: { color: "rgba(243, 184, 51, 0.18)" },
      },
      {
        name: "评论量",
        type: "line",
        smooth: true,
        data: props.data.trend.reviews,
        itemStyle: { color: "#a56a00" },
      },
    ],
  })
);

const rankingOption = computed(() =>
  buildBarOption({
    labels: props.data.categoryRanking.map((item) => item.name),
    data: props.data.categoryRanking.map((item) => item.value),
  })
);

const columns = [
  { prop: "name", label: "商品名称", minWidth: 260 },
  { prop: "category", label: "核心类目", minWidth: 140 },
  { prop: "seller", label: "商家 ID", minWidth: 120 },
  { prop: "heat", label: "综合热度", minWidth: 120 },
];
</script>
