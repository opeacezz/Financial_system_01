<template>
  <div class="">
    <KPage
      no-padding
      mode="transparent"
      class="p-2"
      :min-height="100"
    >
      <KSection>
        <KBlock
          span="4"
          title="个人信息"
          divider
        >
          <el-form
            :model="userInfo"
            label-width="auto"
            label-suffix="："
          >
            <el-form-item>
              <k-image-upload
                class="m-auto h-full"
                v-model="userInfo.avatarPath"
                disabled
              />
            </el-form-item>
            <el-form-item
              label="用户姓名"
              prop="realname"
            >
              <el-text v-text="userInfo.realName" />
            </el-form-item>
            <el-form-item
              label="手机号码"
              prop="phone"
            >
              <el-text v-text="userInfo.phone" />
            </el-form-item>
            <el-form-item
              label="用户邮箱"
              prop="email"
            >
              <el-text v-text="userInfo.email" />
            </el-form-item>
            <el-form-item
              label="所属部门"
              prop="deptName"
            >
              <el-text v-text="userInfo.deptName" />
            </el-form-item>
            <el-row justify="end">
              <el-button
                plain
                @click="handleResetPassword"
              >
                修改密码
              </el-button>
            </el-row>
          </el-form>
        </KBlock>
        <KBlock
          span="8"
          title="基本资料"
          divider
          style="height: calc(100% - 53px)"
        >
          <el-form
            class="flex-1"
            ref="formRef"
            :model="newFormInline"
            label-width="auto"
          >
            <KFormGrid :min-width="300">
              <el-form-item
                label="账号"
                prop="username"
                class="column"
                :rules="[required]"
              >
                <el-input
                  v-model="newFormInline.username"
                  clearable
                  :disabled="!!newFormInline.id"
                  placeholder="请输入账号"
                />
              </el-form-item>
              <el-form-item
                label="姓名"
                prop="realName"
                :rules="[required]"
              >
                <el-input
                  v-model="newFormInline.realName"
                  clearable
                  placeholder="请输入姓名"
                />
              </el-form-item>
              <el-form-item label="工号">
                <el-input
                  v-model="newFormInline.userCode"
                  clearable
                  placeholder="请输入工号"
                />
              </el-form-item>
              <el-form-item
                label="手机号"
                prop="phone"
                :rules="[phone]"
              >
                <el-input
                  v-model="newFormInline.phone"
                  clearable
                  placeholder="请输入手机号"
                />
              </el-form-item>
              <el-form-item
                label="邮箱"
                prop="email"
                :rules="[required, email]"
              >
                <el-input
                  v-model="newFormInline.email"
                  clearable
                  placeholder="请输入邮箱"
                />
              </el-form-item>
              <el-form-item
                label="头像"
                prop="avatarPath"
                data-grid-span="Infinity"
              >
                <k-image-upload
                  v-model="newFormInline.avatarPath"
                  class="h-full"
                  :limit="1"
                />
              </el-form-item>
            </KFormGrid>
          </el-form>
          <div class="flex justify-end gap-2">
            <el-button
              class="m-0"
              plain
              :loading="loading"
              @click="reset"
            >
              重置
            </el-button>
            <el-button
              plain
              class="m-0"
              :loading="loading"
              @click="submit"
            >
              保存
            </el-button>
          </div>
        </KBlock>
      </KSection>
    </KPage>
  </div>
</template>

<script setup>
import { ElMessage, ElMessageBox, ElRow, ElInput } from "element-plus";
import { defineRouteMeta, useUserInfo, logout } from "@kesplus/kesplus";
import { UserApi } from "@@/plugin-platform/pages/user/utils/api";
import { handleResetPassword as _handleResetPassword } from "@@/plugin-platform/pages/user/utils/hook";
import { useDialogForm } from "@@/plugin-platform/utils/hooks";
import { required, phone, email } from "@@/plugin-platform/utils/validators";

defineOptions({
  name: "avatar",
});
defineRouteMeta({
  name: "avatar",
  title: "用户中心",
  icon: "Avatar",
});

const userInfo = useUserInfo();

const formRef = ref();
const {
  form: newFormInline,
  submit,
  reset,
  loading,
} = useDialogForm({
  formRef,
  id: ref(userInfo.value.userId),
  default: {},
  noMessage: true,
  fetchById: async (id) => {
    const cb = await UserApi.getUserById(id);
    userInfo.value = Object.assign({}, userInfo.value, cb);
    return cb;
  },
  save: async () => {
    await UserApi.editCurrentUser(newFormInline);
    ElMessage.success("保存成功");
    userInfo.value = Object.assign({}, userInfo.value, newFormInline);
  },
});
const handleResetPassword = () => {
  _handleResetPassword({
    title: "修改密码",
    id: userInfo.value.userId,
    effect: () => {},
  });
};
</script>

<style lang="scss" scoped>
.from-container {
  margin: 10px;
  .btn-group {
    display: flex;
    flex-direction: row-reverse;
  }
}
:deep(.el-upload-list.is-disabled) {
  .el-upload {
    display: none;
  }
}
</style>
