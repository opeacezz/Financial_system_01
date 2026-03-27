<template>
  <div class="decision-login-page">
    <div class="decision-login-page__backdrop"></div>
    <Top />
    <div class="decision-login-card glass-card">
      <div class="decision-login-card__intro">
        <p class="decision-login-card__eyebrow">KES 企业级应用</p>
        <h1>商智云策系统</h1>
        <p>
          聚焦行为日志、商品维表、评论文本三类核心数据，为电子商务决策场景提供统一洞察入口。
        </p>
        <div class="decision-login-badges">
          <span>暖黄官网风</span>
          <span>KES 接口兼容</span>
          <span>模型接口预留</span>
        </div>
      </div>

      <div class="decision-login-card__form">
        <h3>{{ $t("login.login") }}</h3>
        <el-form
          ref="formRef"
          :model="baseForm"
          :show-message="false"
          :rules="formRules"
          autocomplete="off"
          size="large"
          @validate="validate"
        >
          <el-form-item prop="username">
            <el-input v-model="baseForm.username" :placeholder="$t('login.usernamePlaceholder')" />
          </el-form-item>
          <el-form-item prop="password">
            <el-input
              v-model="baseForm.password"
              show-password
              autocomplete="new-password"
              :placeholder="$t('login.passwordPlaceholder')"
            />
          </el-form-item>
          <el-form-item prop="captchaValue">
            <el-input v-model="baseForm.captchaValue" class="captcha" :placeholder="$t('login.verifyCode')">
              <template #append>
                <Captcha ref="codeRef" v-model="baseForm.uuid" class="h-full w-full" />
              </template>
            </el-input>
          </el-form-item>
          <div v-if="validErrmsg" class="decision-login-error">{{ validErrmsg }}</div>
          <el-form-item>
            <el-button class="decision-login-submit" type="primary" :loading="loading" @click="doLogin(false)">
              {{ $t("login.login") }}
            </el-button>
          </el-form-item>
          <el-form-item v-if="ldap">
            <el-button class="decision-login-secondary" :loading="loading" @click="doLogin(true)">
              {{ $t("login.ldap") }}
            </el-button>
          </el-form-item>
        </el-form>
      </div>
    </div>
    <Bottom />
  </div>
</template>

<script setup>
import { computed, ref, unref } from "vue";
import { Captcha, defineRouteMeta, useLogin } from "@kesplus/kesplus";
import Top from "./components/top.vue";
import Bottom from "./components/bottom.vue";

const formRef = ref();
const errs = ref({});
const codeRef = ref();

defineRouteMeta({
  layout: {
    navigation: null,
  },
});

defineOptions({
  name: "CustomerLoginPage",
});

const { baseForm, formRules, loading, doLogin, ldap, error } = useLogin(formRef, codeRef);

const validate = (prop, isValid, message) => {
  if (!isValid) {
    errs.value[prop] = message;
  } else {
    delete errs.value[prop];
  }
};

const validErrmsg = computed(() => {
  const keys = Object.keys(errs.value);
  if (keys.length) {
    return errs.value[keys.at(keys.length - 1)];
  }
  if (unref(error)) {
    return unref(error);
  }
  return false;
});
</script>
