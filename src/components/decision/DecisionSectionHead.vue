<template>
  <div class="decision-section-head">
    <div>
      <p class="decision-section-head__eyebrow">{{ eyebrow }}</p>
      <h2 class="decision-section-head__title">{{ title }}</h2>
    </div>
    <p v-if="subtitle" class="decision-section-head__subtitle">{{ subtitle }}</p>
  </div>
</template>

<script setup>
defineProps({
  eyebrow: { type: String, default: "商智云策" },
  title: { type: String, required: true },
  subtitle: { type: String, default: "" },
});
</script>
