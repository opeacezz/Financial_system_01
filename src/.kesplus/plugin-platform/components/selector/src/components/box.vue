<template>
  <div
    class="el-select"
    @click="emit('handleClick')"
  >
    <div
      ref="_ref"
      class="el-select__wrapper"
      :class="{ 'is-disabled': disabled }"
      tabindex="0"
      @focus="handleFocus"
      @blur="handleBlur"
    >
      <div class="el-select__selection is-near">
        <slot></slot>
      </div>
      <div
        v-if="clearable && !props.disabled"
        class="el-select__suffix"
        @click.stop="() => emit('clear')"
      >
        <el-icon class="select__icon"><CircleClose></CircleClose></el-icon>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from "vue";
import { CircleClose } from "@element-plus/icons-vue";
import { useFocusController, useFormItem } from "element-plus";
const props = defineProps({
  clearable: {
    type: Boolean,
    default: false,
  },
  disabled: Boolean,
});
const emit = defineEmits(["handleClick", "clear"]);
const { formItem } = useFormItem();
const _ref = ref();

const { handleFocus, handleBlur } = useFocusController(_ref, {
  beforeFocus() {
    _ref.value.classList.add("is-focused");
    return props.disabled;
  },
  afterBlur() {
    _ref.value.classList.remove("is-focused");
    formItem?.validate?.("blur").catch(console.warn);
  },
});
</script>
