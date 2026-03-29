<template>
    <el-form
      ref="formRef"
      :model="form"
      label-width="auto"
    >
      <el-form-item
        label="新密码"
        prop="password"
        :rules="[required, passwordValidator]"
      >
        <el-input
          v-model="form.password"
          show-password
          clearable
          placeholder="请输入新密码"
        />
      </el-form-item>
      <el-form-item
        label="重复新密码"
        prop="password2"
        :rules="[required, confirmValidator]"
      >
        <el-input
          v-model="form.password2"
          show-password
          clearable
          placeholder="请重复输入新密码"
        />
      </el-form-item>
    </el-form>
  </template>

  <script setup>
  import { satisfies, coerce } from "semver";
  import { UserApi } from "./utils/api";
  import { ref, computed, toRef } from "vue";
  import { useDialogForm } from "@@/plugin-platform/utils/hooks";
  import { required, phone, email } from "@@/plugin-platform/utils/validators";
  import { initialState } from "@@/initialState";

  defineOptions({ name: "reset-password", inheritAttrs: false });
  const props = defineProps({
    id: { type: String },
  });
  const formRef = ref();
  const pattern = /^(?=.*[A-Za-z])(?=.*\d)[A-Za-z\d\S]{8,}$/;

  const passwordValidator = {
    pattern,
    message: "必须包含字母和数字且长度至少8位",
  };

  const confirmValidator = {
    validator: () => form.password === form.password2,
    message: "两次密码不一致",
    trigger: "change",
  };

  const { form, reset, submit, closeDialog } = useDialogForm({
    id: toRef(props, "id"),
    formRef,
    default: {
      password: "",
      password2: "",
    },
    fetchById: async (id) => {
      // eslint-disable-next-line promise/param-names
      return { password: "", password2: "" };
    },
    save: async (model) => {
      return satisfies(coerce(initialState.appVersion), ">=3.1.6")
        ? UserApi.resetPasswordv2({
            id: props.id,
            pwd: btoa(form.password),
          })
        : UserApi.resetPassword({
            id: props.id,
            pwd: form.password,
          });
    },
  });
  defineExpose({ submit, reset, close: closeDialog });
  </script>
