<template>
  <div class="decision-grid decision-grid--two">
    <DecisionPanel title="评论情绪分布" subtitle="正负面结果建议由离线情绪模型产出">
      <BaseChart :option="sentimentOption" />
    </DecisionPanel>
    <DecisionPanel title="评论趋势监控" subtitle="监控总评论量与负向评价波动">
      <BaseChart :option="trendOption" />
    </DecisionPanel>
  </div>

  <div class="decision-grid decision-grid--two">
    <DecisionPanel title="高频主题词" subtitle="评论与标题文本做分词清洗后输出">
      <div class="decision-tags">
        <span v-for="item in data.keywords" :key="item.word" class="decision-tag">
          {{ item.word }} {{ item.value }}
        </span>
      </div>
    </DecisionPanel>
    <DecisionDataTable title="差评原因分布" caption="建议后端直接返回主题统计结果" :columns="issueColumns" :data="data.issues" />
  </div>
</template>

<script setup>
import { computed } from "vue";
import BaseChart from "@/components/decision/BaseChart.vue";
import DecisionPanel from "@/components/decision/DecisionPanel.vue";
import DecisionDataTable from "@/components/decision/DecisionDataTable.vue";
import { buildLineOption, buildPieOption } from "../modules/chart-options";

const props = defineProps({
  data: { type: Object, required: true },
});

const sentimentOption = computed(() => buildPieOption(props.data.sentiment));
const trendOption = computed(() =>
  buildLineOption({
    labels: props.data.trend.labels,
    series: [
      {
        name: "评论量",
        type: "line",
        smooth: true,
        data: props.data.trend.total,
        itemStyle: { color: "#f3b833" },
        areaStyle: { color: "rgba(243, 184, 51, 0.16)" },
      },
      {
        name: "负向评价",
        type: "line",
        smooth: true,
        data: props.data.trend.negative,
        itemStyle: { color: "#b14d20" },
      },
    ],
  })
);

const issueColumns = [
  { prop: "topic", label: "问题主题", minWidth: 180 },
  { prop: "rate", label: "占比", minWidth: 100 },
];
</script>
