<script setup>
import { toRef, ref } from "vue";
import { formRules } from "./utils/rule";
import { useDialogForm } from "@@/plugin-platform/utils/hooks";
import { operationGet, operationAdd, operationPut } from "./utils/api";
const props = defineProps({
  id: { type: String, default: "" },
  row: { type: Object, default: () => ({}) },
});
const roleFormRef = ref();

const { form, submit, reset } = useDialogForm({
  default: { name: "", code: "", restfulDirId: "", id: "" },
  id: toRef(props.id),
  fetchById: (id) => operationGet({ id }),
  save: (model) => {
    if (model.id) {
      return operationPut(model);
    }
    return operationAdd({ ...model, restfulDirId: props.row.restfulDirId });
  },
  formRef: roleFormRef,
});
const required = { message: "必填", required: true };
defineExpose({ submit, reset });
</script>

<template>
  <el-form
    ref="roleFormRef"
    :model="form"
    :rules="formRules"
    label-width="82px"
  >
    <el-form-item label="功能" prop="name" :rules="[required]">
      <el-input v-model="form.name" clearable placeholder="请输入功能名称" />
    </el-form-item>

    <el-form-item label="功能编码" prop="code" :rules="[required]">
      <el-input v-model="form.code" clearable placeholder="请输入功能编码" />
    </el-form-item>
  </el-form>
</template>
