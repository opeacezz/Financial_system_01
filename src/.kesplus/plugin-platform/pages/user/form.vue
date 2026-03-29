<template>
  <KDialogForm>
    <el-form
      ref="ruleFormRef"
      v-loading="jobLoading && deptLoading"
      :model="newFormInline"
      label-width="auto"
    >
      <KPage
        min-height="100"
        :no-padding="true"
      >
        <KSection>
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
              label="角色"
              prop="roleIds"
              :error="roleError"
              :rules="[required]"
            >
              <KRolePicker
                v-model="newFormInline.roleIds"
                class="w-full"
                collapse-tags
                :disabled="userInfo.userId === props.formInline.id"
              />
            </el-form-item>
            <el-form-item
              label="地址"
              prop="address"
              :error="roleError"
            >
              <k-dict-select
                :modelValue="newFormInline.address?.split('/')?.at(-1)"
                @update:rowValue="
                  (val) => (newFormInline.address = val?.join('/'))
                "
                style="width: 100%"
                code="country"
                type="cascader"
              />
            </el-form-item>
            <el-form-item
              label="部门"
              prop="currentDeptId"
              :error="deptError"
              :rules="[required]"
            >
              <el-tree-select
                v-model="newFormInline.currentDeptId"
                :data="deptOptions"
                :loading="deptLoading"
                node-key="id"
                :props="{ label: 'deptName' }"
                :check-strictly="true"
                :expand-on-click-node="false"
                :check-on-click-node="true"
                :default-expanded-keys="
                  [newFormInline.currentDeptId].filter(Boolean)
                "
                clearable
                placeholder="请选择部门"
                class="w-full"
              />
            </el-form-item>
            <el-form-item
              label="主岗位"
              prop="jobIds"
              :rules="[required]"
              :error="jobError"
            >
              <el-select-v2
                v-model="modelJobids"
                class="w-full"
                :options="jobOptions"
                filterable
                collapse-tags
                collapse-tags-tooltip
                multiple
                :remote-method="(value) => jobFetch(value)"
                :loading="jobLoading"
              />
            </el-form-item>
            <!-- <el-form-item label="副部门">
                  <el-tree-select
                    v-model="subDepts"
                    :data="deptOptions"
                    multiple
                    show-checkbox
                    :loading="deptLoading"
                    collapse-tags
                    collapse-tags-tooltip
                    node-key="id"
                    :props="{ label: 'deptName' }"
                    :check-strictly="true"
                    :expand-on-click-node="false"
                    :check-on-click-node="true"
                    :default-expanded-keys="subDepts?.filter(Boolean)"
                    clearable
                    placeholder="请选择部门"
                    class="w-full"
                  />
                </el-form-item>
                <el-form-item
                  data-grid-span="Infinity"
                  v-for="item of subJobs"
                  :label="`${getDeptNameById(item.subDeptId, deptOptions)}(副岗)`"
                  :key="item.subDeptId"
                >
                  <el-select-v2
                    v-model="item.subJobIds"
                    class="w-full"
                    :options="jobOptions"
                    filterable
                    collapse-tags
                    collapse-tags-tooltip
                    multiple
                    :remote-method="(value) => jobFetch(value)"
                    :loading="jobLoading"
                  />
                </el-form-item> -->
            <el-form-item data-grid-span="Infinity">
              <KTable
                :data="subJobs"
                :columns="columns"
                hide-on-single-page
                @selection-change="handleSelectionChange"
              >
                <template #subDeptId="{ row, $index }">
                  <el-tree-select
                    v-model="row.subDeptId"
                    :data="deptOptions"
                    :loading="deptLoading"
                    collapse-tags
                    collapse-tags-tooltip
                    node-key="id"
                    :props="{ label: 'deptName', disabled: isDeptDisabled }"
                    :check-strictly="true"
                    :expand-on-click-node="false"
                    :check-on-click-node="true"
                    :default-expanded-keys="subDepts?.filter(Boolean)"
                    clearable
                    placeholder="请选择部门"
                    class="w-full"
                  />
                </template>
                <template #subJobIds="{ row, $index }">
                  <el-select
                    v-model="row.subJobIds"
                    class="w-full"
                    collapse-tags
                    collapse-tags-tooltip
                    multiple
                    :max-collapse-tags="2"
                    :loading="jobLoading"
                  >
                    <el-option
                      v-for="item of jobOptions"
                      :key="item.value"
                      :value="item.value"
                      :label="item.label"
                    ></el-option>
                  </el-select>
                </template>
                <template #operationHeader>
                  <el-button
                    size="small"
                    text
                    type="primary"
                    @click="onAdd"
                  >
                    <el-icon size="18">
                      <CirclePlus />
                    </el-icon>
                  </el-button>
                </template>
                <template #operation="{ $index }">
                  <el-button
                    size="small"
                    text
                    type="danger"
                    :icon="useRenderIcon('Delete')"
                    @click="onDelete($index)"
                  >
                    删除
                  </el-button>
                </template>
              </KTable>
            </el-form-item>
            <el-form-item
              label="排序"
              prop="userSort"
            >
              <el-input-number
                v-model="newFormInline.userSort"
                class="w-full"
                :precision="0"
                clearable
              />
            </el-form-item>
            <el-form-item
              label="状态"
              prop="enabled"
            >
              <el-switch
                v-model="newFormInline.enabled"
                :active-value="1"
                :inactive-value="0"
              />
            </el-form-item>
            <el-form-item
              label="头像"
              prop="avatarPath"
            >
              <k-image-upload v-model="newFormInline.avatarPath" />
            </el-form-item>
            <el-form-item
              label="备注"
              prop="remark"
            >
              <el-input
                v-model="newFormInline.remark"
                clearable
                placeholder="请输入备注"
                type="textarea"
              />
            </el-form-item>
            <el-form-item
              v-if="!formInline.id"
              label="初始密码"
              data-grid-span="Infinity"
            >
              <el-icon
                :size="16"
                class="my-auto"
                title="初始密码为: K!ngb2se"
              >
                <component is="Warning" />
              </el-icon>
            </el-form-item>
          </KFormGrid>
        </KSection>
      </KPage>
    </el-form>
  </KDialogForm>
</template>

<script setup>
import { ref, computed, watch, triggerRef, nextTick } from "vue";
import { useSelect } from "@@/plugin-platform/utils/hooks";
import { required, phone, email } from "@@/plugin-platform/utils/validators";
import * as JobApis from "@@/plugin-platform/pages/job/utils/api";
import * as DeptApis from "@@/plugin-platform/pages/dept/utils/api";
import { getAllRoleTree } from "@@/plugin-platform/pages/role/utils/api";
import KRolePicker from "@@/plugin-platform/components/k-role-picker/index.vue";
import { useUserInfo, useDialogForm } from "@kesplus/kesplus";

const userInfo = useUserInfo();
defineOptions({ name: "PlatformUser", inheritAttrs: false });
const props = defineProps({
  formInline: {
    type: Object,
    default: () => ({
      username: "",
      realName: "",
      userCode: "",
      phone: "",
      email: "",
      currentDeptId: "",
      enabled: 1,
      id: null,
      jobIds: "",
      roleIds: "",
      avatarPath: "",
      userSort: 0,
      remark: "",
    }),
  },
});

const { closeDialog } = useDialogForm({
  id: ref(),
  default: props.formInline,
  fetchById: () => ({}),
  save: () => Promise.resolve(),
});
const ruleFormRef = ref();
const newFormInline = ref(props.formInline);
const subDepts = ref([]);
const columns = [
  {
    label: "副部门",

    prop: "subDeptId",
    width: "200px",
    align: "center",
    slot: "subDeptId",
  },
  {
    label: "副岗位",

    prop: "subJobIds",

    slot: "subJobIds",
    align: "center",
  },
  {
    label: "操作",
    width: "80px",
    align: "center",
    fixed: "right",
    slot: "operation",
    headerSlot: "operationHeader",
    showOverflowTooltip: false,
  },
];
const modelJobids = computed({
  get: () => {
    return newFormInline.value.jobIds?.split?.(",").filter?.(Boolean);
  },
  set: (newVal) => {
    newFormInline.value.jobIds = newVal.filter(Boolean).join(",");
  },
});
const onAdd = () => {
  subJobs.value.push({
    subDeptId: "",
    subJobIds: [],
  });
};
const isDeptDisabled = (row) => {
  return subJobs.value.map((v) => v.subDeptId).includes(row.id);
};

const onDelete = (index) => {
  subJobs.value.splice(index, 1);
};
function getRef() {
  return ruleFormRef.value;
}

defineExpose({
  getRef,
  getFormData: () => {
    return newFormInline.value;
  },
  closeDialog,
  validate: async () => {
    const hasDeptEmpty = subJobs.value.find((v) => !v.subDeptId);
    const hasJobEmpty = subJobs.value.find((v) => !v.subJobIds?.length);
    if (hasDeptEmpty) return Promise.reject("副部门不能为空");
    if (hasJobEmpty) return Promise.reject("副岗不能为空");
    return Promise.resolve();
  },
});

const {
  loading: jobLoading,
  options: jobOptions,
  error: jobError,
  fetch: jobFetch,
} = useSelect({
  fetch: (keyword) => {
    const blurry = keyword?.at?.(0);
    return new Promise((ok, fail) => {
      JobApis.listApi(blurry)
        .then((result) => {
          const callback = result ?? [];
          ok(
            callback.map((item) => {
              return {
                label: item.name,
                value: item.id,
              };
            })
          );
        })
        .catch(fail);
    });
  },
  immediate: true,
});

const {
  loading: deptLoading,
  options: deptOptions,
  error: deptError,
} = useSelect({
  fetch: async () => {
    return new Promise((ok, fail) => {
      DeptApis.queryDeptTree({
        deptName: "",
        deptCode: "",
        simple: false,
        enabled: 1,
      })
        .then((result) => {
          ok(result || []);
        })
        .catch(fail);
    });
  },
  immediate: true,
});
const {
  loading: roleLoading,
  options: roleOptions,
  error: roleError,
} = useSelect({
  fetch: async () => {
    return new Promise((ok, fail) => {
      getAllRoleTree()
        .then((result) => {
          ok(result || []);
        })
        .catch(fail);
    });
  },
  immediate: true,
});
const getDeptNameById = (id, arr = []) => {
  for (const item of arr) {
    if (item.id === id) return item.deptName;
    if (item.children?.length) {
      const res = getDeptNameById(id, item.children);
      if (res) return res;
    }
  }
  return;
};

const subJobs = ref([]);
watch(
  subDepts,
  () => {
    const res = [];
    subDepts.value.forEach((deptId) => {
      res.push({
        subDeptId: deptId,
        subJobIds: [],
      });
    });
    subJobs.value = res;
  },
  {
    deep: true,
  }
);
watch(
  subJobs,
  () => {
    const res = [];
    subJobs.value.forEach((v) => {
      v.subJobIds?.forEach((jobId) => {
        res.push({
          subJobId: jobId,
          subDeptId: v.subDeptId,
        });
      });
    });
    newFormInline.value.subJobs = res;
  },
  {
    deep: true,
  }
);
const init = () => {
  if (newFormInline.value?.subJobs?.length) {
    subDepts.value = Array.from(
      new Set(newFormInline.value.subJobs.map((v) => v.subDeptId))
    );
    const res = [];
    subDepts.value.forEach((deptId) => {
      const arr = newFormInline.value.subJobs
        .filter((v) => v.subDeptId === deptId)
        .map((v) => v.subJobId);
      res.push({
        subDeptId: deptId,
        subJobIds: arr,
      });
    });
    nextTick(() => {
      subJobs.value = res ?? [];
    });
  }
};
init();
</script>

<style lang="scss" scoped>
:deep(.k-image-upload) {
  .el-upload--picture-card {
    height: 68px;
    width: 68px;
  }
  .el-upload-list__item {
    width: 68px;
    height: 68px;
  }
}
</style>
