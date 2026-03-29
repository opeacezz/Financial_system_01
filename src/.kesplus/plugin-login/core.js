import Captcha from "./components/image-verify.vue";
import { satisfies, coerce } from "semver";
import { reactive, computed, onMounted, onBeforeUnmount, ref } from "vue";
import { useRouter } from "vue-router";
import {
  plugin,
  useI18n,
  usePost,
  ApplyPluginsType,
} from "@kesplus/kesplus";
import { asyncUserInfo } from "./store/index.js";
import { initialState } from "@@/initialState";


function bytesToBase64(str) {
    const bytes = new TextEncoder().encode(str)
    const binString = Array.from(bytes, byte => String.fromCodePoint(byte)).join("");
    return btoa(binString);
}

// 获取插件的 login 配置
let config;
export function getLoginConfig() {
  if (config) {
    return config;
  }
  config = plugin.applyPlugins({
    key: "defineLoginConfig",
    type: ApplyPluginsType.modify,
    initialValue: {
      loginPath: "/login",
    },
  });
  return config;
}

const useLogin = (form, codeRef) => {
  const model = initialState
  const { t } = useI18n();
  const isLoginByLdap = ref(false);
  const router = useRouter();
  const {
    loading: loginLoading,
    run,
    data: loginData,
    error: loginError,
  } = usePost(
    () =>
      satisfies(coerce(initialState.appVersion), ">=3.1.6")
        ? "/login/v2"
        : "/login",
    { appPrefix: false, ignoreError: true },
    {
      manual: true,
      onError: () => {
        codeRef?.value.refresh();
      },
      onSuccess: (data) => {
        asyncUserInfo(data).then(() => {
           router.push({ path: "/" });
        });
      },
    }
  );
  const {
    loading: ldapLoading,
    run: ldapRun,
    data: ldapData,
    error: ldapError,
  } = usePost(
    () =>
      satisfies(coerce(initialState.appVersion), ">=3.1.6")
        ? "/login/ldap/v2"
        : "/login/ldap",
    { appPrefix: false, ignoreError: true },
    {
      manual: true,
      onError: () => {
        codeRef?.value.refresh();
      },
      onSuccess: (data) => {
        asyncUserInfo(data).then(() => {
           router.push({ path: "/" });
        });
      },
    }
  );
  const baseForm = reactive({
    uuid: "",
    username: "",
    password: "",
    captchaValue: "",
    remember: false,
  });
  const formRules = reactive({
    username: [
      {
        required: true,
        message: t("login.usernamePlaceholder"),
        trigger: "blur",
      },
    ],
    password: [
      {
        required: true,
        message: t("login.passwordPlaceholder"),
        trigger: "blur",
      },
    ],
    captchaValue: [
      {
        required: true,
        message: t("login.verifyCode"),
        trigger: "blur",
      },
    ],
  });
  const ldap = computed(() => {
    return model.ldapEnabled;
  });
  const doLogin = async (isLdap) => {
    if(isLdap === undefined){
      isLoginByLdap.value = unref(ldap)
    } else {
        isLoginByLdap.value = isLdap;
    }
    await form.value.validate().then(() => {
      const params = { ...baseForm };
      if (satisfies(coerce(initialState.appVersion), ">=3.1.6")) {
        params.password = bytesToBase64(baseForm.password);
      }
      if (!unref(isLoginByLdap)) {
        run(params);
      } else {
        ldapRun(params);
      }
    });
    return data;
  };

  function onkeypress({ code }) {
    if (["NumpadEnter", "Enter"].includes(code)) {
      doLogin();
    }
  }
  onMounted(() => {
    window.document.addEventListener("keypress", onkeypress);
  });
  const loading = computed(() => {
    return isLoginByLdap.value ? loginLoading.value : loginLoading.value;
  });
  const data = computed(() => {
    return isLoginByLdap.value ? ldapData.value : loginData.value;
  });
  const error = computed(() => {
    const remoteError = isLoginByLdap.value ? ldapError : loginError;
    return  remoteError.value?.message ?? remoteError.value ?? ""
  });
  onBeforeUnmount(() => {
    window.document.removeEventListener("keypress", onkeypress);
  });
  return {
    baseForm,
    formRules,
    doLogin,
    loading,
    ldap,
    error,
    ldapLoading,
    ldapData,
    ldapError,
  };
};

export { Captcha, useLogin };
export * from "./store";
