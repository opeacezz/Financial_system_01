<template>
  <div class="decision-grid decision-grid--two">
    <DecisionPanel title="系统接入状态" subtitle="确认 KES、数据库与模型服务三类链路状态">
      <div class="decision-status-list">
        <div v-for="item in data.statusCards" :key="item.name" class="decision-status-card" :class="`tone-${item.tone}`">
          <strong>{{ item.name }}</strong>
          <span>{{ item.status }}</span>
          <p>{{ item.detail }}</p>
        </div>
      </div>
    </DecisionPanel>
    <DecisionPanel title="预处理策略" subtitle="避免原始 1GB 日志与评论文本直出前端">
      <ul class="decision-bullet-list">
        <li v-for="item in data.preprocess" :key="item">{{ item }}</li>
      </ul>
    </DecisionPanel>
  </div>
</template>

<script setup>
import DecisionPanel from "@/components/decision/DecisionPanel.vue";

defineProps({
  data: { type: Object, required: true },
});
</script>
