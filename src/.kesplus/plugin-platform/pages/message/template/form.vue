<script setup>
import { ref, toRef, computed } from "vue";
import { ElMessage } from "element-plus";
import { isEmpty } from "lodash-es";
import { useDialogForm, useSelect } from "@@/plugin-platform/utils/hooks";
import { addApi, updateApi, detailApi, sendApi, listApi } from "./utils/api";
import * as JobApis from "@@/plugin-platform/pages/job/utils/api";
import * as DeptApis from "@@/plugin-platform/pages/dept/utils/api";
import KRolePicker from "@@/plugin-platform/components/k-role-picker/index.vue";
import dayjs from "dayjs";

const props = defineProps({
  id: String,
  row: Object,
  isSend: {
    type: Boolean,
    default: false,
  },
  placeholders: Object,
});

const required = { message: "必填", required: true };

const formRef = ref();

const { form, reset, submit, closeDialog } = useDialogForm({
  id: toRef(props, "id"),
  formRef,
  default: {
    name: "",
    categoryCode: "system",
    content: "",
    title: "",
    code: "",
    linkUrl: "",
    receiveScope: {
      all: true,
    },
    reminderMethod: 0,
    messageData: {},
    type: "html",
  },
  fetchById: async (id) => {
    const res = await detailApi({ id });
    res.messageData ||= {};
    return res;
  },
  noMessage: true,
  save: async (model) => {
    if (!model.receiveScope.all) {
      const scope = model.receiveScope;
      if (
        isEmpty(scope.depts) &&
        isEmpty(scope.roles) &&
        isEmpty(scope.jobs) &&
        isEmpty(scope.users)
      ) {
        ElMessage.error("通知部门、通知角色、通知岗位、通知用户至少填一个");
        return Promise.reject(
          "通知部门、通知角色、通知岗位、通知用户至少填一个"
        );
      }
    }
    if (!props.isSend) {
      if (model.id) await updateApi(model);
      else await addApi(model);
      // ElMessage.success(`${model.id ? "更新" : "保存"}成功`);
    } else {
      await sendApi(model);
      ElMessage.success(`发送成功`);
    }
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
const list = ref([]);
const shotcut = [
  {
    text: "一小时后",
    value: dayjs().add(1, "hour"),
  },
  {
    text: "三小时后",
    value: dayjs().add(3, "hour"),
  },
  {
    text: "十二小时后",
    value: dayjs().add(12, "hour"),
  },
  {
    text: "一天后",
    value: dayjs().add(23, "hour"),
  },
];
const init = async () => {
  if (props.send) {
    form.messageData = {};
  }
  list.value = await listApi();
};
init();

function isDisabledData(data) {
  const nowTime = dayjs();
  return nowTime.isAfter(data);
}

function placeholderPaser(str) {
  const regex = /\${(.*?)}/g;
  const matches = [];
  let match;
  while ((match = regex.exec(str)) !== null) {
    matches.push(match[1]);
  }
  return matches;
}

const placeholders = computed(() => {
  const titlePhs = placeholderPaser(form.title);
  const contentPhs = placeholderPaser(form.content);
  return Array.from(new Set([].concat(titlePhs).concat(contentPhs)));
});
defineExpose({ submit, reset, closeDialog });
</script>

<template>
  <KDialogForm>
    <el-form
      ref="formRef"
      :model="form"
    >
      <KPage
        min-height="100"
        :no-padding="true"
      >
        <KSection>
          <KFormGrid
            :min-width="300"
            :max-columns="2"
            strict-auto-fit
          >
            <el-form-item
              label="模板名称"
              prop="name"
              :rules="[required]"
              class="column"
              data-grid-span="1"
            >
              <el-input v-model="form.name" />
            </el-form-item>
            <el-form-item
              :label="props.isSend ? '模板' : '模板编码'"
              prop="code"
              :rules="[required]"
              class="column"
              data-grid-span="1"
            >
              <el-select
                v-if="props.isSend"
                v-model="form.code"
              >
                <el-option
                  v-for="item of list"
                  :key="item.code"
                  :value="item.code"
                  :label="item.name"
                >
                  <span class="float-left">{{ item.name }}</span>
                  <el-text class="float-right">编号: {{ item.code }}</el-text>
                </el-option>
              </el-select>
              <el-input
                v-else
                v-model="form.code"
              ></el-input>
            </el-form-item>
            <!-- <el-form-item
          label="跳转地址"
          prop="linkUrl"
          class="column"
          data-grid-span="1"
        >
          <el-input v-model="form.linkUrl" />
        </el-form-item> -->
            <el-form-item
              label="类型"
              prop="categoryCode"
              :rules="[required]"
              class="column"
              data-grid-span="1"
            >
              <k-dict-select
                v-model="form.categoryCode"
                :shortName="false"
                code="message_category"
              />
            </el-form-item>
            <el-form-item
              label="全员接收"
              prop="receiveScope.all"
              :rules="[required]"
              class="column"
            >
              <el-checkbox v-model="form.receiveScope.all" />
            </el-form-item>
            <el-form-item
              label="提醒方式"
              prop="reminderMethod"
              :rules="[required]"
              class="column"
            >
              <el-select v-model="form.reminderMethod">
                <el-option
                  :value="0"
                  label="站内消息"
                ></el-option>
                <el-option
                  :value="1"
                  label="弹窗消息"
                ></el-option>
              </el-select>
            </el-form-item>
            <template v-if="!form.receiveScope.all">
              <el-form-item
                label="通知部门"
                prop="receiveScope.depts"
                class="column"
                data-grid-span="2"
              >
                <el-tree-select
                  :modelValue="
                    form.receiveScope.depts?.split(',').filter(Boolean)
                  "
                  @update:model-value="
                    (val) => (form.receiveScope.depts = val.join(','))
                  "
                  multiple
                  :data="deptOptions"
                  show-checkbox
                  :loading="deptLoading"
                  node-key="id"
                  :props="{ label: 'deptName' }"
                  :check-strictly="true"
                  :expand-on-click-node="false"
                  :check-on-click-node="true"
                  :default-expanded-keys="
                    [form.receiveScope.dept].filter(Boolean)
                  "
                  clearable
                  placeholder="请选择部门"
                  class="w-full"
                />
              </el-form-item>
              <el-form-item
                label="通知角色"
                prop="receiveScope.roles"
                class="column"
                data-grid-span="2"
              >
                <KRolePicker
                  v-model="form.receiveScope.roles"
                  class="w-full"
                />
              </el-form-item>
              <el-form-item
                label="通知岗位"
                prop="receiveScope.jobs"
                class="column"
                data-grid-span="2"
              >
                <el-select-v2
                  :modelValue="
                    form.receiveScope.jobs?.split(',')?.filter(Boolean)
                  "
                  @update:model-value="
                    (val) => (form.receiveScope.jobs = val.join(','))
                  "
                  class="w-full"
                  :options="jobOptions"
                  filterable
                  multiple
                  :remote-method="(value) => jobFetch(value)"
                  :loading="jobLoading"
                />
              </el-form-item>
              <el-form-item
                label="通知用户"
                prop="receiveScope.users"
                class="column"
                data-grid-span="2"
              >
                <k-user-selector
                  multiple
                  v-model="form.receiveScope.users"
                />
              </el-form-item>
              <!-- <el-form-item
          label="自定义输入函数"
          prop="receiveScope.sender"
          class="column"
          data-grid-span="2"
        >
          <el-input
            type="textarea"
            v-model="form.receiveScope.sender"
          />
        </el-form-item> -->
            </template>
            <el-form-item
              label="模板标题"
              prop="title"
              :rules="[required]"
              class="column"
              data-grid-span="2"
            >
              <el-input v-model="form.title" />
            </el-form-item>
            <el-form-item
              label="模板内容"
              prop="content"
              :rules="[required]"
              class="column"
              data-grid-span="2"
            >
              <KRtf
                type="textarea"
                v-model="form.content"
              />
            </el-form-item>

            <template v-if="props.isSend && placeholders?.length">
              <template
                v-for="(key, index) in placeholders"
                :key="key"
              >
                <el-form-item
                  :label="`参数 {${key}}`"
                  :prop="`messageData.${key}`"
                  class="column"
                  :rules="[required]"
                  data-grid-span="1"
                >
                  <el-input
                    :modelValue="form.messageData?.[key]"
                    @update:modelValue="(val) => (form.messageData[key] = val)"
                  />
                </el-form-item>
              </template>
            </template>
            <el-form-item
              prop="endTime"
              label="截止有效期"
            >
              <el-date-picker
                :shortcuts="shotcut"
                v-model="form.endTime"
                :disabled-date="isDisabledData"
                type="datetime"
              >
              </el-date-picker>
            </el-form-item>
          </KFormGrid>
        </KSection>
      </KPage>
    </el-form>
  </KDialogForm>
</template>
