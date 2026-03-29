<template>
  <div class="contents">
    <box
      :class="$attrs.class"
      :clearable="!!(multiple && displayValue.length)"
      :disabled="formDisabled || disabled"
      @handle-click="handleFocus"
      @clear="clear"
    >
      <el-scrollbar @click.stop>
        <div class="flex" @click="handleFocus">
          <template v-if="displayValue.length">
            <el-tag
              v-for="item of displayValue"
              :key="item.id"
              type="info"
              :closable="!(formDisabled || disabled)"
              @close="removeTag(item)"
              >{{ item.name }}</el-tag
            >
          </template>
          <div
            v-else
            class="w-100% color-[var(--el-text-color-placeholder)] ml-8px"
            @click.stop="handleFocus"
          >
            {{ props.placeholder }}
          </div>
        </div>
      </el-scrollbar>
    </box>
    <el-dialog
      v-model="visible"
      class="k-composite-panel"
      width="40%"
      append-to-body
      :title="props.title || '组织选择器'"
      destroy-on-close
      v-bind="$attrs"
      :close-on-click-modal="false"
    >
      <MemberSelectorTransfer
        ref="tree"
        v-model="deptSelectList"
        v-model:dialog="visible"
        :lazy="props.lazy"
        :request-method="getDeptMethod"
        :search-request-method="deptSearchMethod"
        :tree-props="treeProps"
        :multiple="props.multiple"
        @inited="() => (value = cloneDeep(deptSelectList))"
      >
        <template #main>
          <el-scrollbar class="dept">
            <span class="mr-10 mb-2 nowarp">部门:</span>
            <el-tag
              v-for="item in deptSelectList"
              :key="item.value ?? JSON.stringify(item)"
              class="mr-2 mb-2"
              type="success"
              closable
              @close="handleRemoveTag(item)"
              >{{ item.name }}</el-tag
            >
            <el-tag
              v-if="deptSelectList?.length"
              class="pointer mb-2"
              type="danger"
              :closable="false"
              effect="light"
              @click="clearTags"
              >清空</el-tag
            >
          </el-scrollbar>
        </template>
      </MemberSelectorTransfer>

      <template #footer>
        <div class="dialog-footer">
          <el-button @click="cancel">取消</el-button>

          <el-button type="primary" @click="confirm">确认</el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import MemberSelectorTransfer from "./components/transfer.vue";
import { useFormDisabled, useFormItem } from "element-plus";

import {
  queryDeptTree,
  getDeptLazyTreeV2,
  getDeptInfoById,
} from "../../../pages/dept/utils/api";
import { ref, computed, watch, unref } from "vue";
import { cloneDeep, isEmpty, castArray } from "lodash-es";
import box from "./components/box.vue";

const props = defineProps({
  multiple: { type: Boolean, default: false },
  mode: { type: Number, default: 1 },
  lazy: { type: Boolean, default: true },
  placeholder: { type: String, default: "" },
  query: {
    type: Object,
    default: () => {},
  },
  queryParams: {
    type: Object,
    default: () => ({ id: 0 }),
  },
  disabled: { type: Boolean, default: false },
});

const tree = ref();
const visible = ref(false);
const deptSelectList = ref([]);
const formDisabled = useFormDisabled();
const { formItem } = useFormItem();
let openFlag = false;
watch(
  () => props.modelValue,
  () => {
    formItem?.validate?.("change").catch(console.warn);
  },
);

const modelValue = defineModel({ type: [String, Array] });
const labelValue = defineModel("label", { type: [String, Array], default: "" });
const modelValues = defineModel("values", { type: Array, default: () => [] });
const midModelValue = computed({
  get: () => {
    if (props.mode === 1) {
      if (modelValue.value === "") return [];
      return modelValue.value?.split(",");
    }
    return modelValue.value;
  },
  set: (val) => {
    if (props.mode === 1) {
      modelValue.value = val.join(",");
    } else {
      modelValue.value = val;
    }
  },
});
const displayValue = ref([]);

let deptFrom;
let rawData = [];
const treeProps = {
  props: {
    label: "name",
    children: "children",
    disabled: () => {
      if (!props.multiple) return deptSelectList.value.length >= 1;
      return false;
    },
  },
  lazy: props.lazy,
  showCheckbox: true,
};
const emit = defineEmits(["raw-data"]);

let firstCall = true;
const onceParamsRequest = () => {
  return (id, params) => {
    if (firstCall) {
      firstCall = false;
      return getDeptLazyTreeV2({ pid: id, ...params, enabled: 1 });
    } else {
      return getDeptLazyTreeV2({ pid: id, enabled: 1 });
    }
  };
};

const fn = onceParamsRequest();
const getDeptMethod = (id) => {
  if (props.lazy) {
    return fn(id, props.queryParams);
  }
  return queryDeptTree({ id, enabled: 1 });
};
const getRawData = () => {
  rawData = tree.value.getSelected();
  return rawData;
};
const deptSearchMethod = (name) => {
  if (props.lazy) {
    return getDeptLazyTreeV2({
      pid: 0,
      deptName: name,
      ...props.query,
      enabled: 1,
    });
  }
  return queryDeptTree({ blurry: name, enabled: 1 });
};
const handleRemoveTag = (tag) => {
  deptSelectList.value.splice(deptSelectList.value.indexOf(tag), 1);
  tree.value.setChecked(tag.value, false);
};
const removeTag = (tag) => {
  const index = midModelValue.value.indexOf(tag.value);
  rawData.splice(index, 1);
  displayValue.value.splice(index, 1);

  deptSelectList.value.splice(index, 1);
  midModelValue.value = cloneDeep(deptSelectList.value);
  emit("raw-data", rawData);
};
const handleFocus = () => {
  if (formDisabled.value) return;
  openFlag = true;
  visible.value = true;
};
const confirm = () => {
  midModelValue.value = deptSelectList.value.map((v) => v.value);
  displayValue.value = cloneDeep(deptSelectList.value);
  modelValues.value = deptSelectList.value;
  modelValues.value = cloneDeep(deptSelectList.value);
  if (props.multiple) {
    labelValue.value = props.mode === 1 ? displayValue.value.map((item) => item.name).join(',') : displayValue.value.map((item) => item.name)
  } else {
    labelValue.value = displayValue.value?.[0]?.name;
  }
  emit("raw-data", getRawData());
  cancel();
};
const cancel = () => {
  visible.value = false;
};
const checkData = (data) => {
  if (!data || !Array.isArray(data)) return false;
  if (!data.length) return true;
  if (typeof data[0] !== "object") return false;
  return true;
};
const formatData = async (data) => {
  if (!data || !Array.isArray(data)) return [];
  if (typeof data[0] !== "string") throw new Error("error type!!");
  // const res = [];
  // const _getElementById = (node, id) => {
  //   if (node.id === id) return node;
  //   let res;
  //   if (node.children && node.children.length) {
  //     node.children.forEach((v) => {
  //       if (_getElementById(v, id)) res = _getElementById(v, id);
  //     });
  //   }
  //   return res;
  // };
  // 如果不可见，并且没有v-model，那么不做任何事情。
  if (isEmpty(unref(modelValue))) {
    return [];
  }
  if (!openFlag) {
    // 如果不可见，但是传入了v-model 和 label
    if (!isEmpty(unref(labelValue))) {
      const res = [];
      let labels = unref(labelValue);
      if (typeof unref(labelValue) === "string") {
        labels = unref(labelValue).split(",");
      }
      if (typeof unref(modelValue) === "string") {
        unref(modelValue)
          .split(",")
          .forEach((id, index) => {
            res.push({
              id,
              name: labels[index],
            });
          });
      }
      return res;
    }
  }
  /**
   * 如果不可见，并且传入了id，补偿查询名称
   */
  if (Array.isArray(unref(modelValue))) {
    return await Promise.all(
      modelValue.value.map(async (item) => {
        const data = await getDeptInfoById(item);
        return { name: data?.deptName, value: data?.id };
      }),
    );
  }
  const deptInfo = await getDeptInfoById(unref(modelValue));
  if (isEmpty(deptInfo)) {
    return [];
  }
  return castArray(deptInfo).map((info) => {
    return { name: info?.deptName, value: info?.id };
  });
};
const init = async () => {
  const res = cloneDeep(midModelValue.value);
  if (!checkData(res)) {
    //通过id去找对应的节点构造数据
    deptSelectList.value = await formatData(res);
    displayValue.value = cloneDeep(deptSelectList.value);
  } else {
    deptSelectList.value = res;
    displayValue.value = cloneDeep(deptSelectList.value);
  }
};
init();
const clear = () => {
  midModelValue.value = [];
  tree.value?.clearAllSelect();
  emit("raw-data", []);
};
const clearTags = () => {
  deptSelectList.value = [];
  tree.value?.clearAllSelect();
};

watch(visible, (value) => {
  if (value) {
    init();
  } else {
    formItem?.validate?.("blur").catch(console.warn);
    firstCall = true; // 重置第一次call，不然有参数的情况会有问题
  }
});

watch(modelValue, () => {
  init();
});
</script>

<style lang="scss" scoped>
.mr-10 {
  margin-right: 10px;
}

.mr-5 {
  margin-right: 5px;
}

.mb-5 {
  margin-bottom: 5px;
}

.dept,
.user {
  height: 60px;
  display: flex;
  align-items: center;
  flex-wrap: wrap;
}

.nowarp {
  white-space: nowrap;
}

.pointer {
  cursor: pointer;
}
</style>
