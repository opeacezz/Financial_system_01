<template>
  <div class="decision-page-subview">
    <DecisionSectionHead
      eyebrow="业务分析模块"
      title="用户行为分析"
      subtitle="兼容原有业务入口，但展示层已切换为统一暖黄驾驶舱风格。"
    />
    <BehaviorSection :data="behaviorInsight" />
  </div>
</template>

<script setup>
import { defineRouteMeta } from "@kesplus/kesplus";
import DecisionSectionHead from "@/components/decision/DecisionSectionHead.vue";
import BehaviorSection from "@/views/dashboard/components/BehaviorSection.vue";
import { getDecisionMockData } from "@/views/dashboard/api/mock-data";

defineOptions({
  name: "BehaviorInsightPage",
});

defineRouteMeta({
  title: "用户行为分析",
});

const behaviorInsight = getDecisionMockData("behaviorInsight");
</script>
