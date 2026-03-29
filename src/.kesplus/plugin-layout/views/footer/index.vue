<template>
  <div
    id="kesplus-layout-footer"
    class="footer-text"
    v-html="
      initialState.copyright ||
      initialState.footer ||
      'Copyright © 中电科金仓（北京）科技股份有限公司'
    "
  />
</template>

<script setup>
import { initialState } from "@@/initialState";
import { onMounted, nextTick } from "vue";
defineOptions({
  name: "LayoutFooter",
});
onMounted(() => {
  nextTick(() => {
    const footerHeight = document.querySelector(
      "#kesplus-layout-footer"
    ).clientHeight;
    document.documentElement.style.setProperty(
      "--kesplus-page-footer-height",
      `${footerHeight}px`
    );
  });
});
</script>
