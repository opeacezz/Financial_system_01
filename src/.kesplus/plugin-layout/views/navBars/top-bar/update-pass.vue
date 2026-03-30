<template>
  <el-form
    ref="formRef"
    :model="form"
    :rules="rules"
    size="small"
    label-width="88px"
  >
    <el-form-item label="旧密码" prop="oldPass">
      <el-input v-model="form.oldPass" type="password" />
    </el-form-item>
    <el-form-item label="新密码" prop="newPass">
      <el-input v-model="form.newPass" type="password" />
    </el-form-item>
    <el-form-item label="确认密码" prop="confirmPass">
      <el-input v-model="form.confirmPass" type="password" />
    </el-form-item>
  </el-form>
</template>

<script setup>
import { ref } from "vue";
const form = ref({ oldPass: "", newPass: "", confirmPass: "" });
const confirmPass = (rule, value, callback) => {
  if (value) {
    if (form.value.newPass !== value) {
      callback(new Error("两次输入的密码不一致"));
    } else {
      callback();
    }
  } else {
    callback(new Error("请再次输入密码"));
  }
};
const rules = {
  oldPass: [
    {
      required: true,
      message: "请输入旧密码",
      trigger: "blur",
    },
  ],
  newPass: [
    {
      required: true,
      message: "请输入新密码",
      trigger: "blur",
    },
    {
      min: 6,
      max: 20,
      message: "长度在 6 到 20 个字符",
      trigger: "blur",
    },
  ],
  confirmPass: [
    {
      required: true,
      message: "请输入确认密码",
      trigger: "blur",
    },
    { required: true, validator: confirmPass, trigger: "blur" },
  ],
};

const formRef = ref();
function getRef() {
  return formRef.value;
}

defineExpose({ getRef,form });
</script>

<style scoped></style>
