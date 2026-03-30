<template>
  <div class="decision-panel" :class="[`decision-panel--${tone}`]">
    <div class="decision-panel__header">
      <div>
        <p class="decision-panel__eyebrow">{{ eyebrow }}</p>
        <h3 class="decision-panel__title">{{ title }}</h3>
      </div>
      <div v-if="extra" class="decision-panel__extra">{{ extra }}</div>
    </div>
    <p v-if="subtitle" class="decision-panel__subtitle">{{ subtitle }}</p>
    <div class="decision-panel__body">
      <slot />
    </div>
  </div>
</template>

<script setup>
defineProps({
  eyebrow: { type: String, default: "决策分析" },
  title: { type: String, required: true },
  subtitle: { type: String, default: "" },
  extra: { type: String, default: "" },
  tone: { type: String, default: "default" },
});
</script>
