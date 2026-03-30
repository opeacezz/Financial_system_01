<script setup>
import { ref, toRef, watch } from "vue";
import { useDialogForm, useSelect } from "@@/plugin-platform/utils/hooks";
import { addApi, updateApi, detailApi } from "./utils/api";
import { queryDictParent } from "../dict/utils/api";

defineOptions({ name: "PlatformJobForm", inheritAttrs: false });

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

const required = { message: "必填", required: true };

const formRef = ref();

const { form, reset, submit } = useDialogForm({
  id: toRef(props, "id"),
  formRef,
  default: {
    id: "",
    name: "",
    code: "",
    enabled: 1,
    tenantId: "0",
    jobIndex: 0,
    jobType: "",
    description: "",
  },
  fetchById: (id) => {
    return detailApi({ id });
  },
  save: (model) => {
    if (model.id) {
      return updateApi(model);
    }
    return addApi(model);
  },
});
defineExpose({ submit, reset });
</script>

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
          :min-width="300"
          strict-auto-fit
        >
          <el-form-item
            label="岗位名称"
            prop="name"
            :rules="[required]"
            class="column"
          >
            <el-input
              v-model="form.name"
              placeholder="请输入岗位名称"
            />
          </el-form-item>
          <el-form-item
            label="岗位编码"
            prop="code"
            :rules="[required]"
            class="column"
          >
            <el-input
              v-model="form.code"
              placeholder="请输入岗位编码"
            />
          </el-form-item>
          <el-form-item
            label="岗位类型"
            prop="jobType"
            :rules="[required]"
            class="column"
          >
            <k-dict-select
              class="w-full"
              code="jobType"
              v-model="form.jobType"
              placeholder="请选择岗位类型"
            />
          </el-form-item>

          <el-form-item
            label="排序"
            prop="jobIndex"
            class="column"
          >
            <el-input-number
              :precision="0"
              v-model="form.jobIndex"
            />
          </el-form-item>
          <el-form-item
            label="岗位说明"
            prop="remark"
            class="column"
            data-grid-span="Infinity"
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
