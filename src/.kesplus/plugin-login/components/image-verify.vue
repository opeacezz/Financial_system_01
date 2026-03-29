<template>
  <img
    v-loading="loading"
    :src="data?.img"
    alt="captcha code"
    class="cursor-pointer"
    @click="refresh"
  />
</template>

<script setup>
import { onBeforeMount } from "vue";
import { usePost } from "@kesplus/kesplus";
import { useDateFormat } from "@vueuse/core";
const { data, run, loading } = usePost(
  "/code",
  { appPrefix: false },
  {
    manual: true,
    refreshOnWindowFocus: true,
    onSuccess: (data) => {
      emits("update:modelValue", data.uuid);
    },
  }
);
defineProps({
  modelValue: {
    type: String,
    default: "",
  },
});
const emits = defineEmits(["update:modelValue"]);
const refresh = async () => {
  run({});
};
const bundle_time = useDateFormat(
  import.meta.env.bundle_time,
  "YYYY-MM-DD HH:mm:ss"
);
onBeforeMount(refresh);
defineExpose({ refresh });
onBeforeMount(() => {
  console.log(`%c${bundle_time.value}`, "font-size: 2rem;color:white;");
});
</script>
