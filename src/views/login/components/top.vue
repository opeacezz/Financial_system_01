<template>
  <div class="decision-login-top">
    <div class="decision-login-top__brand">
      <div class="decision-login-top__logo">SC</div>
      <div>
        <strong>{{ model.appName || "商智云策系统" }}</strong>
        <span>KingbaseES · KES Plus</span>
      </div>
    </div>
  </div>
</template>

<script setup>
import { initialState } from "@@/initialState";

defineOptions({
  name: "LoginTop",
});

const model = initialState;
</script>
