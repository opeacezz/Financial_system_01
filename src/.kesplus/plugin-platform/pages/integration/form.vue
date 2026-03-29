<script setup>
import { ref, toRef, watch } from "vue";
import { useDialogForm } from "@@/plugin-platform/utils/hooks";
import { useSchame, useFunction, usePackage } from "./utils/form";
import { addApi, updateApi, detailApi } from "./utils/api";
import { isEqual } from "lodash-es";
defineOptions({ inheritAttrs: false, name: "PlatformIntegrationForm" });

const { options: schemaOptions } = useSchame();
const props = defineProps({
  id: {
    type: String,
    default: "",
  },
  row: {
    type: Object,
    default: () => ({ type: 0 }),
  },
});

const required = { message: "必填", required: true };

const formRef = ref();

const {
  form,
  reset: $reset,
  submit,
} = useDialogForm({
  id: toRef(props, "id"),
  formRef,
  default: Object.assign(
    {
      code: "",
      deptId: "",
      remark: "",
      publicKey: null,
      type: 0,
      schemaName: "",
      enabled: 1,
      funcName: "",
      privateKey: null,
      pkgName: "",
      name: "",
      id: "",
    },
    props.row
  ),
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
const { options: pkgOptions } = usePackage(form);
const { options: funOptions } = useFunction(form);
//修复系统集成表单回显、重置问题 暂时这么写没想到更好的方法
let watcherPkg = watch(
  () => [form.type, form.schemaName],
  (newVal, oldVal) => {
    if (isEqual(newVal, oldVal)) return;
    form.pkgName = "";
  }
);
let watcherFunc = watch(
  () => [form.pkgName],
  (newVal, oldVal) => {
    if (isEqual(newVal, oldVal)) return;
    form.funcName = "";
  }
);
defineExpose({
  submit,
  reset: () => {
    watcherPkg();
    watcherFunc();
    $reset();
    watcherPkg = watch(
      () => [form.type, form.schemaName],
      (newVal, oldVal) => {
        if (isEqual(newVal, oldVal)) return;
        form.pkgName = "";
      }
    );
    watcherFunc = watch(
      () => [form.pkgName],
      (newVal, oldVal) => {
        if (isEqual(newVal, oldVal)) return;
        form.funcName = "";
      }
    );
  },
});
</script>

<template>
  <el-form
    ref="formRef"
    :model="form"
    label-width="100px"
  >
  <KPage min-height="100" :no-padding="true">
        
         <KSection>
           <KFormGrid
      :minWidth="300"
      strictAutoFit
    >
      <el-form-item
        label="名称"
        prop="name"
        :rules="[required]"
        class="column"
      >
        <el-input v-model="form.name" />
      </el-form-item>
      <el-form-item
        label="编码"
        prop="code"
        :rules="[required]"
        class="column"
      >
        <el-input v-model="form.code" />
      </el-form-item>
      <el-form-item
        label="类型"
        prop="type"
        class="column"
        data-grid-span="-1"
      >
        <el-radio-group v-model="form.type">
          <el-radio :label="0">服务端</el-radio>
          <el-radio :label="1">客户端</el-radio>
        </el-radio-group>
      </el-form-item>
      <el-form-item
        label="公钥"
        prop="publicKey"
        :rules="[required]"
        class="column"
        data-grid-span="Infinity"
      >
        <el-input v-model="form.publicKey" />
      </el-form-item>
      <el-form-item
        label="私钥"
        prop="privateKey"
        :rules="[required]"
        class="column"
        data-grid-span="Infinity"
      >
        <el-input v-model="form.privateKey" />
      </el-form-item>
      <el-form-item
        label="模式名称"
        prop="schemaName"
        :rules="[required]"
        class="column"
      >
        <el-select v-model="form.schemaName">
          <el-option
            v-for="name in schemaOptions"
            :key="name"
            :label="name"
            :value="name"
          />
        </el-select>
      </el-form-item>
      <el-form-item
        label="包名"
        prop="pkgName"
        :rules="[required]"
        class="column"
      >
        <el-select v-model="form.pkgName">
          <el-option
            v-for="name in pkgOptions"
            :key="name"
            :label="name"
            :value="name"
          />
        </el-select>
      </el-form-item>
      <el-form-item
        label="函数名"
        prop="funcName"
        :rules="[required]"
        class="column"
      >
        <el-select v-model="form.funcName">
          <el-option
            v-for="name in funOptions"
            :key="name"
            :label="name"
            :value="name"
          />
        </el-select>
      </el-form-item>
      <el-form-item
        label="状态"
        prop="enabled"
        :rules="[required]"
        class="column"
      >
        <el-select-v2
          :options="[
            { label: '启用', value: 1 },
            { label: '禁用', value: 0 },
          ]"
          :model-value="Number(form.enabled)"
          @update:model-value="(value) => (form.enabled = value)"
        />
      </el-form-item>
      <el-form-item
        label="备注"
        prop="remark"
        class="column"
        data-grid-span="Infinity"
      >
        <el-input
          v-model="form.remark"
          type="textarea"
          placeholder="请输入备注"
        />
      </el-form-item>
    </KFormGrid>
         </KSection></KPage>
   
  </el-form>
</template>
