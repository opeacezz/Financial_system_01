<template>
  <Wrapper
    :icon-src="img403"
    :title="$t('layout.pageNoAuth')"
    sub-title=""
  />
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
