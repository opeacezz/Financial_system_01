<script setup>
import { ref, reactive } from "vue";
import { formRules } from "./utils/rule";
import { useRole } from "./utils/hook";
import { loadPermissos, RoleApi, getPermissionList } from "./utils/api";
import KRolePicker from "@@/plugin-platform/components/k-role-picker/index.vue";
import { cloneDeep } from "lodash-es";
defineOptions({
  name: "PlatformRoleForm",
});
const props = defineProps({
  id: {
    type: String,
    default: "",
  },
  formInline: {
    type: Object,
    default: () => ({
      appId: "",
      moduleId: "",
      name: "",
      code: "",
      level: 0,
      dataScope: "",
      deptIds: "",
      description: "",
      enabled: 1,
      globalFlag: false,
      treeType: "roles",
      objType: "obj",
      roleId: "",
    }),
  },
  isEdit: {
    type: Boolean,
  },
  dataList: {
    type: Object,
    default: [],
  },
});
const NODE_KEY = "id";
const treeProp = {
  label: "name",
};
const roleFormRef = ref();
const newFormInline = ref(props.formInline);
const permissionList = ref([]);
const required = { message: "必填", required: true };
const charactor = {
  pattern: /^\w+$/,
  message: "名称不能包含特殊字符",
};
const data = ref(cloneDeep(props.dataList));
const filterRole = (input) => {
  if (!input) data.value = cloneDeep(props.dataList);
  else
    data.value = cloneDeep(
      props.dataList.filter((item) => item.name.indexOf(input) >= 0)
    );
};

function getRef() {
  return roleFormRef.value;
}

const init = async () => {
  const res = await getPermissionList();
  permissionList.value = res;
};
init();
defineExpose({ getRef });
const { moduleLoading, moduleOptions, moduleError } = useRole();
</script>

<template>
  <el-form
    ref="roleFormRef"
    :model="newFormInline"
    :rules="formRules"
    label-width="100px"
    label-position="left"
    style="height: 100%"
  >
    <el-form-item
      label="角色名称"
      prop="name"
      :rules="[required]"
    >
      <el-input
        v-model="newFormInline.name"
        clearable
        placeholder="请输入角色名称"
      />
    </el-form-item>
    <el-form-item
      label="角色编码"
      prop="code"
      :rules="[
        required,
        charactor,
        { type: 'string', max: 25, message: '最多25个字符' },
      ]"
    >
      <el-input
        v-model="newFormInline.code"
        clearable
        placeholder="请输入角色编码"
      />
    </el-form-item>
    <el-form-item
      label="关联角色权限"
      prop="roleIds"
      v-if="!isEdit"
    >
      <KRolePicker
        class="w-full"
        v-model="newFormInline.roleIds"
        show-checkbox
      />
    </el-form-item>
    <el-form-item label="描述信息">
      <el-input
        v-model="newFormInline.description"
        placeholder="请输入描述信息"
        type="textarea"
      />
    </el-form-item>
  </el-form>
</template>

<style scoped lang="scss">
.select-container {
  display: flex;

  .right,
  .left {
    flex: 1;
  }
}
</style>
