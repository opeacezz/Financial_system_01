<template>
  <div class="decision-login-bottom">
    <div>{{ model.copyright || "Copyright © 商智云策系统 · 金融电商决策平台" }}</div>
  </div>
</template>

<script setup>
import { initialState } from "@@/initialState";

defineOptions({
  name: "LoginBottom",
});

const model = initialState;
</script>
