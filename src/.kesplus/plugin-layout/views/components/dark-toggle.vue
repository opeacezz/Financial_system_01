<template>
    <el-switch
        v-model="isDark"
        inline-prompt
        active-icon="Sunny"
        inactive-icon="Moon"
    />
</template>
<script setup>
import { useDark } from "@vueuse/core";

const isDark = useDark();
</script>
