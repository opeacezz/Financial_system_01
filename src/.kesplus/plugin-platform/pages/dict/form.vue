<template>
  <el-form
    ref="formRef"
    :model="form"
    label-width="100px"
  >
    <KPage
      min-height="100"
      :no-padding="true"
    >
      <KSection>
        <KFormGrid
          :min--width="300"
          strict-auto-fit
          :max-columns="2"
        >
          <el-form-item
            label="上级"
            prop="pid"
            :rules="[]"
            :error="dictError"
            data-grid-span="2"
          >
            <el-tree-select
              v-model="form.pid"
              placeholder="请选择上级"
              clearable
              render-after-expand
              :data="dictOptions"
              :loading="dictLoading"
              check-strictly
              :lazy="treeLazy"
              :load="dictLoader"
              node-key="id"
              :props="{
                label: (node) => {
                  return node.shortName || row.name;
                },
                value: 'id',
              }"
              :expand-on-click-node="false"
              :check-on-click-node="true"
              filterable
              :style="{ width: '100%' }"
              @node-click="handleNodeClick"
            />
          </el-form-item>
          <el-form-item
            label="字典名称"
            prop="name"
            :rules="[required]"
          >
            <el-input
              v-model="form.name"
              clearable
            />
          </el-form-item>
          <el-form-item
            label="字典简称"
            prop="shortName"
            :rules="[required]"
          >
            <el-input
              v-model="form.shortName"
              clearable
            />
          </el-form-item>
          <template v-if="!form.pid || form.pid === '0'">
            <el-form-item
              label="字典编码"
              prop="code"
              :rules="[required]"
            >
              <el-input
                v-model="form.code"
                clearable
              />
            </el-form-item>
            <el-form-item
              label="字典值类型"
              prop="valType"
              :rules="[required]"
            >
              <el-select-v2
                v-model="form.valType"
                :options="valTypeOptions"
              />
            </el-form-item>
          </template>

          <template v-else>
            <el-form-item
              label="字典值类型"
              prop="valType"
              :rules="[required]"
            >
              <el-select-v2
                v-model="form.valType"
                :options="valTypeOptions"
                disabled
              />
            </el-form-item>
            <el-form-item
              label="字典值"
              prop="val"
              :rules="[required, dictValidate]"
            >
              <!-- <el-input v-model="form.val" placeholder="请输入字典值" clearable /> -->
              <component
                :is="dictValComponent"
                :model-value="form.val"
                clearable
                @update:model-value="(value) => (form.val = value)"
              ></component>
            </el-form-item>
          </template>
          <el-form-item
            label="字典排序"
            prop="sort"
            :rules="[]"
          >
            <el-input-number
              v-model="form.sort"
              :precision="0"
              clearable
            />
          </el-form-item>
          <el-form-item
            label="状态"
            prop="enabled"
            :rules="[]"
            data-grid-span="1"
          >
            <el-switch
              v-model="form.enabled"
              :active-value="1"
              :inactive-value="2"
            />
          </el-form-item>
          <el-form-item
            label="字典描述"
            prop="description"
            :rules="[descValidate]"
            data-grid-span="2"
          >
            <el-input
              v-model="form.description"
              type="textarea"
            />
          </el-form-item>
        </KFormGrid>
      </KSection>
    </KPage>
  </el-form>
</template>

<script setup>
import { computed, ref, toRef } from "vue";
import { useSelect, useDialogForm } from "@@/plugin-platform/utils/hooks";
import { ElInput, ElInputNumber, ElSwitch } from "element-plus";
import {
  addApi,
  updateApi,
  detailApi,
  queryDictTree,
  getDicPathById,
} from "./utils/api";
import { initialState } from "@@/initialState";
import { satisfies, coerce } from "semver";

const treeLazy = computed(() => {
  return satisfies(coerce(initialState.appVersion), ">=3.1.7");
});

defineOptions({ name: "PlatformDict", inheritAttrs: false });

const props = defineProps({
  id: {
    type: String,
    default: "",
  },
  row: {
    type: Object,
    default: () => ({}),
  },
});

const valTypeOptions = [
  { label: "数值", value: "int" },
  { label: "布尔", value: "boolean" },
  { label: "文本", value: "varchar" },
];
const required = { message: "必填", required: true };
const validateDictVal = (rule, value, cb) => {
  if (value === void 0) {
    cb(new Error("请输入字典值"));
  } else if (form.valType === "int" && typeof value !== "number") {
    cb(new Error("请输入数值类型"));
  } else if (form.valType === "varchar" && typeof value !== "string") {
    cb(new Error("请输入文本类型"));
  } else {
    cb();
  }
};
const validateDescription = (rule, value, cb) => {
  if (!value) return cb();
  const MAX_LENGTH = 256;
  const _chineseStringLength = (str) => {
    const enCharsLength = str.replace(/[\u4E00-\u9FA5]/g, "").length;
    const znCharsLenngth = str.length - enCharsLength;
    return znCharsLenngth * 2 + enCharsLength;
  };
  const length = _chineseStringLength(value);
  if (MAX_LENGTH < length) {
    cb(new Error(`输入不能超过256个字符(中文算两个)，当前长度${length}`));
    return;
  }
  cb();
};
const dictValidate = { validator: validateDictVal, trigger: "blur" };
const descValidate = { validator: validateDescription, trigger: "change" };
const formRef = ref();

const { form, reset, submit } = useDialogForm({
  id: toRef(props, "id"),
  formRef,
  default: {
    id: "",
    moduleCode: "",
    code: "",
    name: "",
    valType: "varchar",
    val: void 0,
    sort: 0,
    parentName: "",
    pid: "",
    enabled: 1,
    description: "",
    ...props.row,
  },
  fetchById: async (id) => {
    const res = await detailApi({ id });
    res.pid = res.pid !== "0" ? res.pid : "";
    res.valType === "int" && (res.val = Number(res.val));
    return res;
  },
  save: (model) => {
    if (!model.pid || model.pid === "0") {
      Reflect.deleteProperty(model, "pid");
      model.isRoot = 1;
    }
    if (model.id) {
      return updateApi(model);
    }
    return addApi(model);
  },
});

const dictValComponent = computed(() => {
  const res = {
    varchar: ElInput,
    int: ElInputNumber,
    boolean: ElSwitch,
  };
  const initValMap = {
    varchar: "",
    int: 0,
    boolean: false,
    number: 0,
  };
  if (form.val === undefined) {
    form.val = initValMap[form.valType];
  }
  return res[form.valType];
});
defineExpose({ submit, reset });

// #region 获取字典
const {
  loading: dictLoading,
  options: dictOptions,
  error: dictError,
} = useSelect({
  fetch: async () => {
    if (treeLazy.value) {
      return await getDicPathById();
    }
    const content = await queryDictTree({});
    return content;
  },
  immediate: true,
});

const handleNodeClick = (node) => {
  form.valType = node.valType ?? "varchar";
};

const dictLoader = (node, resolve) => {
  queryDictTree({ pid: node.key || "0" }).then((res) => {
    if (node.key == "0") {
      resolve(res[0].children || []);
      return;
    }
    resolve(res || []);
  });
};
// #endregion
</script>
