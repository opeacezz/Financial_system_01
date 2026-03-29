<script setup>
import { ref, toRef } from "vue";
import { useDialogForm } from "@@/plugin-platform/utils/hooks";
import { addApi, updateApi, detailApi } from "./utils/api";
defineOptions({ name: "LoginSSO", inheritAttrs: false });

const props = defineProps({
  id: String,
  row: Object,
});

const required = { message: "必填", required: true };
const ldapRep = {
  pattern: /^ldap:\/\/\d{1,3}(?:\.\d{1,3}){3}:\d{1,5}$/,
  message: "请输入正确的 IDAP URL 格式",
  trigger: "blur",
};

const formRef = ref();

const { form, reset, submit } = useDialogForm({
  id: toRef(props, "id"),
  formRef,
  default: {
    id: "",
    urls: "",
    password: "",
    base: "",
    userDn: "",
    enabled: 1,
    tenantId: "0",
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
  <KDialogForm>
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
            :max-columns="2"
            strict-auto-fit
          >
            <el-form-item
              label="LDAP地址"
              prop="urls"
              :rules="[required, ldapRep]"
              class="column"
              data-grid-span="2"
            >
              <el-input v-model="form.urls" />
            </el-form-item>
            <el-form-item
              label="用户DN"
              prop="userDn"
              :rules="[required]"
              class="column"
            >
              <el-input v-model="form.userDn" />
            </el-form-item>
            <el-form-item
              label="base"
              prop="base"
              :rules="[required]"
              class="column"
            >
              <el-input v-model="form.base" />
            </el-form-item>
            <el-form-item
              label="密码"
              prop="password"
              :rules="[required]"
              class="column"
            >
              <el-input
                v-model="form.password"
                type="password"
                show-password
              />
            </el-form-item>
            <el-form-item
              label="状态"
              prop="enabled"
              :rules="[required]"
              class="column"
              data-grid-span="-1"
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
          </KFormGrid>
        </KSection>
      </KPage>
    </el-form>
  </KDialogForm>
</template>
