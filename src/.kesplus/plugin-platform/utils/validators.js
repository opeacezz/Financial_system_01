import isEmpty from "lodash-es/isEmpty";

export function isPhone(value) {
  if (isEmpty(value)) {
    return false;
  }
  return /^(?:1(?:3[\d]|4[5-79]|5[0-35-9]|6[5-7]|7[0-8]|8[\d]|9[01256789])\d{8}|0\d{2}-?\d{8}|0\d{3}-?\d{7,8})(?:-\d+)?$/.test(
    value
  );
}

export function isEmail(email) {
  // 定义正则表达式
  const regex = /^[^]*[^@\s]+@([a-zA-Z0-9\-]+\.)+[a-zA-Z]{2,4}$/;

  // 检查输入是否为字符串且不为空
  if (typeof email !== "string" || email.trim() === "") {
    return false;
  }

  // 使用正则表达式匹配电子邮件地址
  return regex.test(email);
}

export const required = { required: true, message: "必填" };

export const phone = {
  validator: (rule, value, callback) => {
    if (!value) {
      callback();
    } else if (!isPhone(value)) {
      callback(new Error("请输入正确的手机号/固定电话格式"));
    } else {
      callback();
    }
  },
};
export const email = {
  validator: (rule, value, callback) => {
    if (!value) {
      callback();
    } else if (!isEmail(value)) {
      callback(new Error("请输入正确的邮箱格式"));
    } else {
      callback();
    }
  },
  trigger: "blur",
};

export const lengthValidate = (length) => ({
  validator: (rule, value, callback) => {
    if (value === "") {
      callback();
    } else if (String(value).length > Number(length)) {
      callback(new Error(`长度必须不能超过${length}`));
    } else {
      callback();
    }
  },
  trigger: "blur",
});
