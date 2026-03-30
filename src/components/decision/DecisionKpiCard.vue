<template>
  <div class="decision-kpi">
    <div class="decision-kpi__label">{{ label }}</div>
    <div class="decision-kpi__value-row">
      <div class="decision-kpi__value">{{ value }}</div>
      <div class="decision-kpi__trend">{{ trend }}</div>
    </div>
    <div class="decision-kpi__hint">{{ hint }}</div>
  </div>
</template>

<script setup>
defineProps({
  label: { type: String, required: true },
  value: { type: String, required: true },
  trend: { type: String, default: "" },
  hint: { type: String, default: "" },
});
</script>
