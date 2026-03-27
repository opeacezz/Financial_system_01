<template>
  <div class="decision-grid decision-grid--two">
    <DecisionPanel title="类目热度走势" subtitle="聚焦 category、brand_id、seller_id 三层维度">
      <BaseChart :option="categoryOption" />
    </DecisionPanel>
    <DecisionPanel title="品牌热度榜" subtitle="品牌竞争格局与曝光表现">
      <BaseChart :option="brandOption" />
    </DecisionPanel>
  </div>

  <div class="decision-grid decision-grid--two">
    <DecisionDataTable title="核心商家表现" caption="建议直接消费后端汇总接口" :columns="sellerColumns" :data="data.sellerRanking" />
    <DecisionDataTable title="商品画像样本" caption="来自商品明细表 product_detail" :columns="productColumns" :data="data.productCards" />
  </div>
</template>

<script setup>
import { computed } from "vue";
import BaseChart from "@/components/decision/BaseChart.vue";
import DecisionPanel from "@/components/decision/DecisionPanel.vue";
import DecisionDataTable from "@/components/decision/DecisionDataTable.vue";
import { buildBarOption, buildLineOption } from "../modules/chart-options";

const props = defineProps({
  data: { type: Object, required: true },
});

const categoryOption = computed(() =>
  buildLineOption({
    labels: props.data.categoryTrend.labels,
    series: props.data.categoryTrend.series.map((item, index) => ({
      name: item.name,
      type: "line",
      smooth: true,
      data: item.data,
      itemStyle: { color: ["#f3b833", "#d18d08", "#8f6a1a"][index] },
    })),
  })
);

const brandOption = computed(() =>
  buildBarOption({
    labels: props.data.brandRanking.map((item) => item.name),
    data: props.data.brandRanking.map((item) => item.value),
    color: "#d79b17",
  })
);

const sellerColumns = [
  { prop: "name", label: "商家 ID", minWidth: 120 },
  { prop: "visits", label: "访问量", minWidth: 120 },
  { prop: "items", label: "商品数", minWidth: 100 },
  { prop: "score", label: "经营评分", minWidth: 120 },
];

const productColumns = [
  { prop: "title", label: "商品标题", minWidth: 280 },
  { prop: "category", label: "类目编码", minWidth: 140 },
  { prop: "brand", label: "品牌 ID", minWidth: 120 },
  { prop: "seller", label: "商家 ID", minWidth: 120 },
];
</script>
