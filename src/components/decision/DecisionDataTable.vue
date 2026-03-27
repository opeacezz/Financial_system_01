<template>
  <div class="decision-table-card">
    <div class="decision-table-card__title-row">
      <h3>{{ title }}</h3>
      <span v-if="caption">{{ caption }}</span>
    </div>
    <el-table :data="data" stripe class="decision-table-card__table">
      <el-table-column
        v-for="column in columns"
        :key="column.prop"
        :prop="column.prop"
        :label="column.label"
        :min-width="column.minWidth || 120"
        show-overflow-tooltip
      />
    </el-table>
  </div>
</template>

<script setup>
defineProps({
  title: { type: String, required: true },
  caption: { type: String, default: "" },
  columns: { type: Array, required: true },
  data: { type: Array, default: () => [] },
});
</script>
