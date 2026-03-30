<template>
  <Wrapper
    :icon-src="img403"
    title="请求过多，请稍后再试"
    sub-title=""
  >
    <template #title>
      <el-button
        text
        loading
        >请求过多，请稍后再试</el-button
      >
    </template>
  </Wrapper>
</template>
<script>
import { defineComponent } from "vue";
import img403 from "../assets/403.png";
import Wrapper from "./components/Wrapper.vue";

export default defineComponent({
  name: "PageNoAuth",
  components: {
    Wrapper,
  },
  setup() {
    return {
      img403,
    };
  },
});
</script>
