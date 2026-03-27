<template>
  <div class="decision-grid decision-grid--two">
    <DecisionPanel title="模型接口预留清单" subtitle="前端先定义标准命名空间，后续可直接切换真实服务">
      <div class="decision-model-list">
        <div v-for="item in data.models" :key="item.name" class="decision-model-item">
          <div>
            <h3>{{ item.name }}</h3>
            <p>{{ item.desc }}</p>
          </div>
          <span class="decision-chip">{{ item.status }}</span>
        </div>
      </div>
    </DecisionPanel>
    <DecisionDataTable title="接口设计指标" caption="建议统一返回轻量 JSON，避免前端二次大计算" :columns="columns" :data="data.metrics" />
  </div>
</template>

<script setup>
import DecisionPanel from "@/components/decision/DecisionPanel.vue";
import DecisionDataTable from "@/components/decision/DecisionDataTable.vue";

defineProps({
  data: { type: Object, required: true },
});

const columns = [
  { prop: "label", label: "指标项", minWidth: 160 },
  { prop: "value", label: "当前设计", minWidth: 220 },
];
</script>
