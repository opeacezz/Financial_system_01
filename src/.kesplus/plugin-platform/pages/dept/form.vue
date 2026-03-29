<script setup>
import { computed, ref, toRef, watch } from "vue";
import { useDialogForm, useSelect } from "@@/plugin-platform/utils/hooks";
import { useDialogContext } from "@@/plugin-platform/components/dialog/hook";
import {
  addApi,
  detailApi,
  lazyQueryDeptLeaderTree,
  pageApi,
  updateApi,
} from "./utils/api";

defineOptions({
  name: "PlatformDept",
});
// 部门

const props = defineProps({
  id: {
    type: String,
    default: "",
  },
  row: {
    type: Object,
    default: () => ({}),
  },
});
const COMPANY = 0; // 公司
const DEPT = 1; // 不允许选自己 和 自己的下级作为自己的上级
const treeProps = {
  label: "deptName",
  disabled: (node) =>
    isChildren(
      getDataInfoById(deptOptions.value, props.id)?.children,
      node.id
    ) || node.id === props.id,
};

const isDeptTypeDisabled = props.id && props.row.deptType == COMPANY;
const { options } = useDialogContext();
const required = { message: "必填", required: true };

const formRef = ref();

const { form, reset, submit } = useDialogForm({
  id: toRef(props, "id"),
  formRef,
  default: {
    pid: "",
    deptName: null,
    deptCode: null,
    moduleId: null,
    deptType: null,
    enabled: 1,
    deptShortName: null,
    managerUserId: "",
    managerPhone: null,
    deptPosition: null,
    deptResponsibility: null,
    treeSort: 0,
    expansion: {},
    ...props.row,
  },
  fetchById: async (id) => {
    const callback = await detailApi({ id });
    callback.expansion ||= {};
    return callback;
  },
  save: (model) => {
    if (model.id) {
      return updateApi(model);
    }
    return addApi(model);
  },
});
const parentIsCompany = computed(() => {
  if (!form.pid) return true;
  const res = getDataInfoById(deptOptions.value, form.pid);
  return res?.deptType === COMPANY;
});
const hasDeptChild = computed(() => {
  if (!props.id) return false;
  const currentNode = getDataInfoById(deptOptions.value, form.pid);
  const _hasDept = (list) => {
    if (!list) return false;
    let res = false;
    for (const item of list) {
      if (item.deptType === DEPT) return true;
      if (item.children?.length) res = _hasDept(item.children);
    }
    return res;
  };
  return _hasDept(currentNode.children);
});

const perfixLabel = computed(() => {
  return form.deptType == COMPANY ? "公司" : "部门";
});

function updatePhoneNumber(rawData) {
  form.managerPhone = rawData[0]?.phone;
}
function isChildren(list, id) {
  if (!list) return false;
  for (const item of list) {
    if (item.id === id) return true;
    if (item.children?.length) return isChildren(item.children, id);
  }
  return false;
}

function getDataInfoById(dataList, id) {
  if (!dataList || !Array.isArray(dataList)) return 1;
  for (const item of dataList) {
    if (item.id === id) return item;
    if (item.children?.length) {
      const res = getDataInfoById(item.children, id);
      if (res) return res;
    }
  }
}

function resetForm() {
  form.deptHeader = "";
  form.deptMajorLeader = "";
  form.deptChargerLeader = "";
  form.managerUserId = "";
}

watch(perfixLabel, (title) => {
  options.title = options.title?.slice(0, 2).concat(title);
});

// #region 获取部门
const {
  loading: deptLoading,
  options: deptOptions,
  error: deptError,
} = useSelect({
  fetch: async () => {
    return pageApi({ simple: false });
  },
  immediate: true,
});
// #endregion
watch(
  () => form.pid,
  () => {
    // 没有上级只能是公司
    if (!form.pid) form.deptType = COMPANY;
    if (!parentIsCompany.value) form.deptType = DEPT;
  },
  { immediate: true }
);
defineExpose({
  submit,
  reset,
  setKeys: (obj) => {
    Object.assign(form, obj);
  },
});
</script>

<template>
  <el-form
    ref="formRef"
    :model="form"
    label-width="100px"
    label-position="right"
  >
    <KPage
      min-height="100"
      :no-padding="true"
    >
      <KSection>
        <KFormGrid
          :min-width="300"
          strict-auto-fit
        >
          <el-form-item
            label="所属上级"
            prop="pid"
            :rules="[]"
            :error="deptError"
            data-grid-span="Infinity"
          >
            <el-tree-select
              v-model="form.pid"
              clearable
              class="w-full"
              :data="deptOptions"
              :loading="deptLoading"
              node-key="id"
              :props="treeProps"
              :check-strictly="true"
              :expand-on-click-node="true"
              :check-on-click-node="true"
              filterable
            />
          </el-form-item>
          <el-form-item
            label="类型"
            prop="deptType"
            :rules="[required]"
          >
            <el-select-v2
              v-model="form.deptType"
              :disabled="!form.pid || !parentIsCompany || hasDeptChild"
              class="w-full"
              :options="[
                { label: '公司', value: COMPANY },
                { label: '部门', value: DEPT },
              ]"
              @change="resetForm"
            />
          </el-form-item>
          <el-form-item
            :label="`${perfixLabel}名称`"
            prop="deptName"
            :rules="[required]"
          >
            <el-input
              v-model="form.deptName"
              :placeholder="`请输入${perfixLabel}名称`"
              clearable
            />
          </el-form-item>
          <el-form-item
            :label="`${perfixLabel}简称`"
            prop="deptType"
            :rules="[]"
          >
            <el-input
              v-model="form.deptShortName"
              placeholder="请输入名称"
              clearable
            />
          </el-form-item>
          <el-form-item
            :label="`${perfixLabel}编码`"
            prop="deptCode"
            :rules="[required]"
          >
            <el-input
              v-model="form.deptCode"
              :placeholder="`请输入${perfixLabel}编码`"
              clearable
            />
          </el-form-item>

          <el-form-item
            label="排序"
            prop="treeSort"
            :rules="[]"
          >
            <el-input-number
              v-model="form.treeSort"
              :precision="0"
              class="w-full"
            />
          </el-form-item>
          <el-form-item
            v-if="form.deptType === COMPANY"
            :label="`${perfixLabel}领导`"
            prop="managerUserId"
            :rules="[]"
          >
            <KUserSelector
              v-model="form.managerUserId"
              :multiple="false"
              @raw-data="updatePhoneNumber"
            />
          </el-form-item>
          <template v-else>
            <el-form-item
              label="部门负责人"
              prop="deptHeader"
              :rules="[]"
            >
              <KUserSelector v-model="form.deptHeader" />
            </el-form-item>
            <el-form-item
              label="部门主管领导"
              prop="deptMajorLeader"
              :rules="[]"
            >
              <KUserSelector v-model="form.deptMajorLeader" />
            </el-form-item>
            <el-form-item
              label="部门分管领导"
              prop="deptChargerLeader"
              :rules="[]"
            >
              <KUserSelector v-model="form.deptChargerLeader" />
            </el-form-item>
          </template>
          <el-form-item
            label="预算部门"
            prop="expansion.budgetDeptId"
            :rules="[]"
          >
            <KDeptSelector
              v-model="form.expansion.budgetDeptId"
              v-model:label="form.budgetDeptName"
              @update:label="form.expansion.budgetDeptName"
            />
          </el-form-item>
          <el-form-item
            label="销售事业部"
            prop="expansion.divisionId"
            :rules="[]"
          >
            <KDeptSelector
              v-model="form.expansion.divisionId"
              v-model:label="form.divisionName"
              @update:label="form.expansion.divisionName"
            />
          </el-form-item>
          <el-form-item
            label="一级部门"
            prop="expansion.majorDeptId"
            :rules="[]"
          >
            <KDeptSelector
              v-model="form.expansion.majorDeptId"
              v-model:label="form.majorDeptName"
              @update:label="form.expansion.majorDeptName"
            />
          </el-form-item>
          <el-form-item
            :label="`${perfixLabel}位置`"
            prop="deptPosition"
            :rules="[]"
            data-grid-span="Infinity"
          >
            <el-input
              v-model="form.deptPosition"
              maxlength="32"
            />
          </el-form-item>
          <el-form-item
            :label="`${perfixLabel}说明`"
            prop="deptResponsibility"
            :rules="[]"
            data-grid-span="Infinity"
          >
            <el-input
              v-model="form.deptResponsibility"
              maxlength="255"
              type="textarea"
              :rows="5"
            />
          </el-form-item>
          <!-- <template v-if="form.id">
          <el-form-item
            :label="`${perfixLabel}人数`"
            prop="userCount"
            readPretty
          >
            <el-input-number
              v-model="form.userCount"
              class="w-full"
              readonly
              :controls="false"
            />
          </el-form-item>
          <el-form-item
            label="联系信息"
            prop="deptType"
            :rules="[]"
            data-grid-span="-1"
            readPretty
          >
            <el-input
              v-model="form.managerPhone"
              readonly
            />
          </el-form-item>
        </template> -->
        </KFormGrid>
      </KSection>
    </KPage>
  </el-form>
</template>

<style lang="scss" scoped>
// 样式优先级问题不能删
.w-full {
  width: 100%;
}
</style>
