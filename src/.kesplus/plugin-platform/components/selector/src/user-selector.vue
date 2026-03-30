<template>
  <div class="contents">
    <box
      :class="$attrs.class"
      :clearable="!!(multiple && selectedUsers.length)"
      :disabled="formDisabled || disabled"
      @click="!formDisabled && reveal()"
      @clear="handleDeleteUser()"
    >
      <el-scrollbar @click.stop>
        <div
          class="flex"
          @click="!formDisabled && reveal()"
        >
          <el-tag
            v-for="item of selectedUsers"
            :key="item.id"
            type="info"
            class="mr-1"
            :closable="!(formDisabled || disabled)"
            @close="handleDleteUserByTag(item)"
            @click="!formDisabled && reveal()"
          >
            <slot
              name="tag"
              v-bind="item"
            >
              <template v-if="showDept">
                <span>{{ item.realName }}</span>
                <span class="px-1"> | </span>
                <span>{{ item.deptName }}</span>
              </template>
              <template v-else>
                {{ item.realName }}
              </template>
            </slot>
          </el-tag>
          <div
            v-if="!selectedUsers.length"
            class="w-100% color-[var(--el-text-color-placeholder)] ml-8px"
            @click="!formDisabled && reveal()"
          >
            {{ props.placeholder }}
          </div>
        </div>
      </el-scrollbar>
    </box>
    <el-dialog
      v-model="isRevealed"
      :title="props.title || '人员选择器'"
      class="k-composite-panel"
      width="900px"
      destroy-on-close
      v-bind="$attrs"
      append-to-body
      :close-on-click-modal="false"
      @closed="cancel"
    >
      <MemberSelectorTransfer
        ref="tree"
        :request-method="getDeptMethod"
        :search-request-method="deptSearchMethod"
        :tree-props="{
          props: {
            label: 'name',
            children: 'children',
            isLeaf: (row) => {
              return !row.hasChildren;
            },
          },
          lazy: props.lazy,
        }"
        @node-click="
          (dept) => {
            queryForm.deptId = dept.id;
            queryForm.deptName = dept.name;
          }
        "
      >
        <UserTable
          v-model="userSelectList"
          :multiple="multiple"
          size="small"
          :mode="mode"
          :query="queryForm"
        >
        </UserTable>
        <template #main>
          <el-scrollbar class="user">
            <span class="mr-2 mb-2 nowarp">用户：</span>
            <el-tag
              v-for="item in userSelectList"
              :key="item?.id ?? JSON.stringify(item)"
              class="mr-2 mb-2"
              type="info"
              closable
              @close="handleDeleteUser(item, false)"
            >
              <slot
                name="tag2"
                v-bind="item"
              >
                {{ item.realName }}
              </slot>
            </el-tag>
            <el-tag
              v-if="userSelectList?.length"
              class="pointer mb-2"
              type="danger"
              effect="light"
              :closable="false"
              @click="handleDeleteUser(void 0, false)"
            >
              清空
            </el-tag>
          </el-scrollbar>
        </template>
      </MemberSelectorTransfer>

      <template #footer>
        <div class="dialog-footer">
          <el-button @click="cancel">取消</el-button>
          <el-button
            type="primary"
            @click="confirm"
          >
            确认
          </el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import box from "./components/box.vue";
import { useFormDisabled, useFormItem } from "element-plus";

import {
  queryDeptTree,
  getDeptLazyTreeV2,
} from "../../../pages/dept/utils/api";
import MemberSelectorTransfer from "./components/transfer.vue";
import UserTable from "./components/user-table.vue";
import { UserApi } from "../../../pages/user/utils/api";
import { cloneDeep, isEmpty } from "lodash-es";
import { watch, computed, ref, unref } from "vue";
import { useConfirmDialog } from "@vueuse/core";
import { getUsersByIds } from "./tools";

const props = defineProps({
  title: { type: String, default: "人员选择器" },
  multiple: { type: Boolean, default: false },
  /** 是否显示部门 */
  showDept: { type: Boolean, default: false },
  mode: { type: Number, default: 1 },
  filter: { type: Function, default: () => true },
  disabled: { type: Boolean, default: false },
  placeholder: { type: String, default: "请选择" },
  queryParams: {
    type: Object,
    default: () => ({ id: 0 }),
  },
  lazy: {
    type: Boolean,
    default: true,
  },
});

const formDisabled = useFormDisabled();
const { formItem } = useFormItem();

const modelRef = defineModel({ type: [String, Array], default: "" });
const labelRef = defineModel("label", { type: [String, Array], default: "" });
const valuesRef = defineModel("values", {
  type: Array,
  default: () => [],
  required: false,
});

const { isRevealed, reveal, confirm, cancel, onReveal, onConfirm, onCancel } =
  useConfirmDialog();

watch(
  () => props.modelValue,
  () => {
    formItem?.validate?.("change").catch(console.warn);
  }
);

watch(isRevealed, (value) => {
  !value && formItem?.validate?.("blur").catch(console.warn);
});

const queryForm = ref({
  cascade: true,
});

// 缓存的所有用户
const userCacheMaps = reactive(new Map());
// 数据选中用户
const selectedUsers = computed(() => {
  let userIds = Array.isArray(modelRef.value)
    ? modelRef.value
    : modelRef.value?.split(",").filter(Boolean);
  userIds ||= [];
  return userIds.map((id) => userCacheMaps.get(id)).filter(Boolean);
});

// #region 临时选中的用户（不是modelValue的数据）
const userSelectList = ref([]);
const userMapRef = computed(() => {
  const userIdsMap = new Map();
  userSelectList.value.forEach((user) => {
    userIdsMap.set(user.id, user);
    userCacheMaps.set(user.id, user);
  });
  return userIdsMap;
});
// #endregion

onConfirm(handleConfirm);

onReveal(() => {
  firstCall = true;
  Object.assign(
    queryForm.value,
    {
      blurry: "",
      cascade: true,
      enabled: 1,
    },
    props.queryParams
  );
  // 同步选中的人员数据
  let userIds = Array.isArray(modelRef.value)
    ? modelRef.value
    : modelRef.value?.split(",").filter(Boolean);
  userIds ||= [];
  userSelectList.value = userIds.map((id) => userCacheMaps.get(id));
});

function handleDleteUserByTag(user) {
  let userIds = Array.isArray(modelRef.value)
    ? modelRef.value
    : modelRef.value?.split(",").filter(Boolean);
  userIds ||= [];
  userSelectList.value = userIds.map((id) => userCacheMaps.get(id));
  handleDeleteUser(user);
}

function handleDeleteUser(user, isEmit = true) {
  if (!user) {
    userSelectList.value = [];
  } else {
    userMapRef.value.delete(user.id);
    userSelectList.value = Array.from(userMapRef.value.values());
  }
  isEmit && handleConfirm();
}

function handleConfirm() {
  const userMap = userMapRef.value;
  const users = Array.from(userMap.values());
  if (props.mode === 1) {
    modelRef.value = Array.from(userMap.keys()).join(",");
    labelRef.value = users.map((u) => u.realName).join(",");
  } else {
    modelRef.value = Array.from(userMap.keys());
    labelRef.value = users.map((u) => u.realName);
  }
  valuesRef.value = users;
}

// 填充缓存数据用于显示
watch(
  [modelRef, labelRef],
  async ([userIds, labels]) => {
    userIds = Array.isArray(userIds)
      ? userIds
      : userIds?.split(",").filter(Boolean);
    userIds ||= [];
    // 如果没有ids则不执行
    if (!userIds?.length) return;
    // 如果有labels且labels长度与userIds相等
    if (labelRef.value && !props.showDept) {
      // 如果是显示部门信息，这时标签记录的是不足的，除非将部门信息也存储
      labels = Array.isArray(labels)
        ? labels
        : labels?.split(",").filter(Boolean);
      labels ||= [];
      if (userIds.length === labels.length) {
        userIds.forEach((id, i) => {
          // 设置冗余人员名称
          if (!userCacheMaps.has(id)) {
            userCacheMaps.set(id, {
              id,
              realName: labels.at(i),
            });
          }
        });
      }
    }
    // labels 之外的如果还有
    const noneExistedUserIds = userIds.filter((id) => {
      return !userCacheMaps.has(id);
    });
    // 如果所有的用户都有了就不取了
    if (!noneExistedUserIds.length) return;
    const users = await getUsersByIds(noneExistedUserIds);
    users.forEach((user) => {
      userCacheMaps.set(user.id, user);
    });
  },
  {
    deep: true,
    immediate: true,
  }
);

defineExpose({
  show: () => (visible.value = true),
});

// #region tree
const tree = ref();
let firstCall = true;

const onceParamsRequest = () => {
  return (id, params) => {
    if (firstCall) {
      firstCall = false;
      return getDeptLazyTreeV2({ pid: id, ...params, enabled: 1 });
    } else {
      return getDeptLazyTreeV2({ pid: id, enabled: 1 });
    }
  };
};

const fn = onceParamsRequest();

const getDeptMethod = (id) => {
  if (props.lazy) {
    return fn(id, props.queryParams);
  }
  return queryDeptTree({ ...(props.queryParams || {}), enabled: 1 });
};

const deptSearchMethod = (name) => {
  if (props.lazy) {
    return getDeptLazyTreeV2({
      pid: 0,
      deptName: name,
      ...(props.queryParams || {}),
      enabled: 1,
    });
  }
  return queryDeptTree({
    blurry: name,
    ...(props.queryParams || {}),
    enabled: 1,
  });
};
// #endregion
</script>

<style lang="scss" scoped>
.mr-10 {
  margin-right: 10px;
}

.dept,
.user {
  height: 60px;
  display: flex;
  align-items: center;
  flex-wrap: wrap;
}

.nowarp {
  white-space: nowarp;
}

.pointer {
  cursor: pointer;
}

:deep(.contents .el-popper) {
  display: none;
}
</style>
