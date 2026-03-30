import { addDialog } from "@@/plugin-platform/components/dialog/hook";
import { message } from "@@/plugin-platform/utils/message";
import UpdatePassword from "./update-pass.vue";
import { h, ref } from "vue";
import { request } from "@kesplus/kesplus";
function updatePass(params) {
  return request.put("/system/v2/user/pwd", params, { appPrefix: true });
}
function changePass() {
  const formRef = ref();
  addDialog({
    title: "修改密码",
    component: "el-dialog",
    width: "30%",
    draggable: true,
    fullscreenIcon: true,
    closeOnClickModal: false,
    contentRenderer: () => h(UpdatePassword, { ref: formRef }),
    beforeSure: (done) => {
      const FormRef = formRef.value.getRef();
      const curData = formRef.value.form;
      FormRef.validate((valid) => {
        if (valid) {
          const params = {
            oldPwd: btoa(curData.oldPass),
            pwd: btoa(curData.newPass),
          };
          updatePass(params).then(() => {
            message(`密码修改成功`, {
              type: "success",
            });
            done();
          });
        } else {
          done(false);
        }
      });
    },
  });
}
export { changePass };
