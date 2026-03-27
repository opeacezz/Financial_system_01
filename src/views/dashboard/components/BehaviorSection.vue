<template>
  <div class="decision-grid decision-grid--two">
    <DecisionPanel title="行为构成占比" subtitle="可扩展为点击、收藏、加购、购买漏斗">
      <BaseChart :option="shareOption" />
    </DecisionPanel>
    <DecisionPanel title="高峰时段分布" subtitle="vtime 转标准时间后按小时聚合">
      <BaseChart :option="hourOption" />
    </DecisionPanel>
  </div>

  <div class="decision-grid decision-grid--two">
    <DecisionPanel title="用户分群建议" subtitle="高活跃、潜力、回流和新访客分层">
      <div class="decision-segment-list">
        <div v-for="item in data.userSegments" :key="item.name" class="decision-segment-item">
          <strong>{{ item.name }}</strong>
          <span>{{ item.value }} 人</span>
        </div>
      </div>
    </DecisionPanel>
    <DecisionDataTable title="行为明细样本" caption="页面仅保留轻量样本，完整明细建议走分页接口" :columns="columns" :data="data.tables" />
  </div>
</template>

<script setup>
import { computed } from "vue";
import BaseChart from "@/components/decision/BaseChart.vue";
import DecisionPanel from "@/components/decision/DecisionPanel.vue";
import DecisionDataTable from "@/components/decision/DecisionDataTable.vue";
import { buildBarOption, buildPieOption } from "../modules/chart-options";

const props = defineProps({
  data: { type: Object, required: true },
});

const shareOption = computed(() => buildPieOption(props.data.actionShare));
const hourOption = computed(() =>
  buildBarOption({
    labels: props.data.timeHeatmap.hours,
    data: props.data.timeHeatmap.values,
    color: "#c98b11",
  })
);

const columns = [
  { prop: "itemId", label: "商品 ID", minWidth: 130 },
  { prop: "userId", label: "用户 ID", minWidth: 130 },
  { prop: "actionType", label: "行为类型", minWidth: 110 },
  { prop: "actionTime", label: "行为时间", minWidth: 180 },
  { prop: "dt", label: "分区日期", minWidth: 120 },
];
</script>
