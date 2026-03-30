<script setup>
import { ref, toRef } from "vue";
import { useDialogForm } from "@@/plugin-platform/utils/hooks";
import { addApi, updateApi } from "./utils/api";
import { required } from "@@/plugin-platform/utils/validators";
defineOptions({ name: "PlatformSerialForm", inheritAttrs: false });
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

const formRef = ref();

const { form, reset, submit } = useDialogForm({
  id: toRef(props, "id"),
  formRef,
  default: {
    dateFormat: "yyyymmddhh24missff",
    length: 1,
    startNumber: 0,
    ...props.row,
  },
  fetchById: async () => {
    return props.row;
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
    label-width="auto"
  >
    <KPage
      min-height="100"
      :no-padding="true"
    >
      <KSection>
        <KFormGrid
          :min-width="300"
          :max-columns="2"
          strict-auto-fit
        >
          <el-form-item
            label="名称"
            prop="name"
            :rules="[required]"
          >
            <el-input v-model="form.name" />
          </el-form-item>
          <el-form-item
            label="编号"
            prop="code"
            :rules="[required]"
          >
            <el-input v-model="form.code" />
          </el-form-item>
          <el-form-item
            label="前缀"
            prop="prefix"
          >
            <el-input v-model="form.prefix" />
          </el-form-item>
          <el-form-item
            label="后缀"
            prop="suffix"
          >
            <el-input v-model="form.suffix" />
          </el-form-item>
          <el-form-item
            label="是否使用日期"
            prop="useDate"
          >
            <el-switch v-model="form.useDate" />
          </el-form-item>
          <el-form-item
            v-if="form.useDate"
            label="日期格式"
            prop="dateFormat"
            :rules="[required]"
          >
            <el-input
              v-model="form.dateFormat"
              placeholder="yyyymmddhh24missff"
            />
          </el-form-item>
          <el-form-item
            label="长度"
            prop="length"
            :rules="[required]"
            data-grid-span="2"
          >
            <el-input-number v-model="form.length" />
          </el-form-item>
          <el-form-item
            label="开始序号"
            prop="startNumber"
            :rules="[required]"
            data-grid-span="2"
          >
            <el-input-number v-model="form.startNumber" />
          </el-form-item>
          <el-form-item
            label="排序"
            prop="sort"
            :rules="[required]"
            data-grid-span="2"
          >
            <el-input-number
              :precision="0"
              v-model="form.sort"
            />
          </el-form-item>
        </KFormGrid>
      </KSection>
    </KPage>
  </el-form>
</template>
