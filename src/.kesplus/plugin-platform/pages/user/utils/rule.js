import { reactive } from "vue";
import { phone, email } from "@@/plugin-platform/utils/validators";
/** 自定义表单规则校验 */
export const formRules = reactive({
  username: [{ required: true, message: "账号为必填项", trigger: "blur" }],
  phone: [
    Object.assign(
      {
        trigger: "blur",
        // trigger: "click" // 如果想在点击确定按钮时触发这个校验，trigger 设置成 click 即可
      },
      phone
    ),
  ],
  email: [email],
  enabled: [{ required: true, message: "状态为必填项", trigger: "blur" }],
});
