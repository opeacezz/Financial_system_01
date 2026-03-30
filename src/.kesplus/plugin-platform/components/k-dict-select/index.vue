<script setup>
import { getDictWithCode } from "@@/plugin-platform/components/dict/api";
import { computed, ref, watch, nextTick, onBeforeMount, unref } from "vue";
import { isEmpty, keyBy } from "lodash-es";

const props = defineProps({
  code: String,
  multiple: { type: Boolean, default: false },
  preLoad: { type: Boolean, default: false },
  shortName: { type: Boolean, default: true },
  modelValue: { type: [String, Array], default: "" },
  mode: { type: Number, default: 1 },
  values: { type: Array, required: false, default: () => [] },
  filter: { type: Function, default: () => (val) => true },
  leafOnly: {
    type: Boolean,
    default: true,
  },
  type: {
    type: String,
    default: "select",
  },
  checkStrictly: {
    type: Boolean,
    default: false,
  },
});
// const loadingStatus = ref(false);

const label = defineModel("label", { type: [String, Array], default: "" });
const emits = defineEmits([
  "update:values",
  "update:model-value",
  "update:name",
  "update:options",
  "update:row-value",
]);
const data = ref([]);
const dictKey = computed(() => {
  return props.shortName ? "shortName" : "name";
});
const keyedOption = computed(() => {
  if (props.type !== "select") {
    return recursionKeyed(data.value);
  } else {
    return keyBy(data.value, "val");
  }
});

function formatCallback(e) {
  if (e === void 0 || e === null) return e;
  const val = data.value?.at?.(0)?.val;
  switch (typeof val) {
    case "string":
      return String(e);
    case "number":
      if (e === "" || val === null || val === void 0) return e;
      return Number(e);
    case "boolean":
      if (e === "" || val === null || val === void 0) return e;
      return Boolean(e);
    default:
      return e;
  }
}

const value = computed({
  get: () => {
    let callback;
    if (props.mode === 1) {
      callback = props.multiple
        ? props.modelValue?.split?.(",")?.filter?.(Boolean)
        : props.modelValue;
    } else {
      callback = props.modelValue;
    }
    if (data.value.length > 0) {
      if (props.multiple) {
        callback ||= [];
        return callback.map(formatCallback);
      }
      return formatCallback(callback);
    }
    return callback;
  },
  set: updateSelectModelValue,
});

function updateSelectModelValue(values) {
  const tempValues = (props.multiple ? values : [values]) ?? [];
  emits("update:row-value", values);
  if (props.type === "cascader") {
    let cascaderValues = [];
    cascaderValues = props.leafOnly
      ? props.multiple
        ? values?.map((v) => v.at(-1))
        : [values?.at(-1)]
      : values;

    const flattenValues = cascaderValues?.join(",").split(",") ?? [];

    emits(
      "update:model-value",
      props.multiple
        ? props.mode === 1
          ? cascaderValues?.join(",")
          : cascaderValues
        : cascaderValues.at(-1),
    );
    emits(
      "update:values",
      flattenValues.map((dictVal) => ({
        value: dictVal,
        label: keyedOption.value?.[dictVal]?.[dictKey.value],
      })),
    );
    emits(
      "update:name",
      flattenValues
        ?.map((dictVal) => keyedOption.value?.[dictVal]?.[dictKey.value])
        .filter(Boolean),
    );
    return;
  }
  if (props.mode === 1) {
    emits("update:model-value", props.multiple ? values?.join(",") : values);
    label.value = unref(keyedOption)?.[values]?.[unref(dictKey)];
    emits(
      "update:values",
      tempValues.map((dictVal) => ({
        value: dictVal,
        label: keyedOption.value?.[dictVal]?.[dictKey.value],
      })),
    );
    emits(
      "update:name",
      props.multiple
        ? values
            ?.map((dictVal) => keyedOption.value?.[dictVal]?.[dictKey.value])
            .filter(Boolean)
            .join(",")
        : keyedOption.value?.[values]?.[dictKey.value],
    );
  } else {
    emits("update:model-value", values);
    emits(
      "update:values",
      tempValues.map((dictVal) => ({
        value: dictVal,
        label: keyedOption.value?.[dictVal]?.[dictKey.value],
      })),
    );
    if (props.multiple) {
      emits(
        "update:name",
        values
          ?.map((dictVal) => keyedOption.value?.[dictVal]?.[dictKey.value])
          .filter(Boolean),
      );
    } else {
      emits("update:name", keyedOption.value?.[values]?.[dictKey.value]);
    }
  }
}
function recursionKeyed(data, key = "val", res = {}, childKey = "children") {
  res = Object.assign(res, keyBy(data, key));
  for (const item of data) {
    if (item.children?.length) {
      res = recursionKeyed(item.children, key, res, childKey);
    }
  }
  return res;
}

async function init() {
  if (!props.preLoad && [null, undefined].includes(props.modelValue)) return;
  if (unref(label)) {
    if (typeof unref(label) === "string") {
      data.value = [
        { name: unref(label), val: props.modelValue, shortName: unref(label) },
      ];
      return;
    }
    if (Array.isArray(unref(label))) {
      if (unref(label).some((item) => typeof item === "object")) {
        if (import.meta.env.DEV) {
          console.warn(
            `字典label类型错误，期望字符串或者字符串数组。值为${label}`,
          );
        }
        let values = props.modelValue;
        if (!Array.isArray(props.modelValue)) {
          values = [props.modelValue];
        }
        data.value = unref(label).map((item, index) => {
          return {
            name: item.label,
            shortName: item.label,
            val: values[index],
          };
        });
      } else {
        let initModelVale = props.modelValue;
        if (typeof initModelVale === "string") {
          initModelVale = initModelVale.split(",");
        }
        data.value = initModelVale.map((id, index) => {
          return {
            name: unref(label)[index],
            val: id,
            shortName: unref(label)[index],
          };
        });
      }
    }
    return;
  }
  getDictData();
}
async function getDictData() {
  const res = await getDictWithCode(props.code);
  data.value = res ?? [];
  emits("update:options", res);
  // }
}
function handleShow(status) {
  status && getDictData();
}
const clear = watch(
  () => props.modelValue,
  async () => {
    if (![void 0, null, ""].includes(props.modelValue)) {
      await getDictData();
      nextTick(() => {
        clear();
      });
    }
  },
);
onBeforeMount(init);
</script>

<template>
  <template v-if="props.type === 'tree'">
    <el-tree-select
      v-model="value"
      :props="{ label: dictKey }"
      node-key="val"
      :multiple="props.multiple"
      v-bind="$attrs"
      :data="data"
      @focus="getDictData"
    />
  </template>
  <template v-else-if="props.type === 'cascader'">
    <el-cascader
      v-model="value"
      :props="{
        label: dictKey,
        value: 'val',
        multiple: props.multiple,
        checkStrictly: props.checkStrictly,
      }"
      node-key="val"
      :multiple="props.multiple"
      :options="data"
      v-bind="$attrs"
      @visible-change="handleShow"
    />
  </template>
  <template v-else>
    <el-select
      v-model="value"
      :multiple="props.multiple"
      v-bind="$attrs"
      @focus="getDictData"
    >
      <el-option
        v-for="item of data"
        :key="item.val"
        :label="item[dictKey]"
        :value="item.val"
      />
    </el-select>
  </template>
</template>

<style lang="scss" scoped></style>
