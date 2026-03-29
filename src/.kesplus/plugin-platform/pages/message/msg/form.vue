<script setup>
import { ref, toRef, watch } from "vue";
import { useDialogForm, useSelect } from "@@/plugin-platform/utils/hooks";
import {
  addApi,
  updateApi,
  detailApi,
  getPermissionApi,
  getProceduresApi,
  listApi,
} from "./utils/api";
import { getModules } from "@@/plugin-platform/api";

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
const queryName = ref("");

const { form, reset, submit, closeDialog } = useDialogForm({
  id: toRef(props, "id"),
  formRef,
  default: {
    name: "",
    status: 1,
    type: "auto",
    moduleCode: "",
    permissions: [],
    tempalteCode: [],
    executeObject: null,
  },
  fetchById: (id) => {
    return detailApi({ id });
  },
  save: async (model) => {
    if (model.id) await updateApi(model);
    else await addApi(model);
    closeDialog();
  },
});
const {
  loading: permissionLoading,
  options: permissionOptions,
  fetch: permissionFetch,
} = useSelect({
  fetch: async () => {
    return new Promise((ok, fail) => {
      if (!form.moduleCode) return;
      getPermissionApi({
        moduleCode: form.moduleCode,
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
  loading: proceduresLoading,
  options: proceduresOptions,
  fetch: proceduresFetch,
} = useSelect({
  fetch: async () => {
    return new Promise((ok, fail) => {
      if (!form.moduleCode) return;
      getProceduresApi({
        name: queryName.value,
        moduleCode: form.moduleCode,
      })
        .then((result) => {
          ok(result || []);
        })
        .catch(fail);
    });
  },
  immediate: true,
});
const { loading: moduleLoading, options: moduleOptions } = useSelect({
  fetch: async () => {
    return new Promise((ok, fail) => {
      getModules({})
        .then((result) => {
          ok(result || []);
        })
        .catch(fail);
    });
  },
  immediate: true,
});
const { loading: templateLoading, options: templateOptions } = useSelect({
  fetch: async () => {
    return new Promise((ok, fail) => {
      listApi({})
        .then((result) => {
          ok(result || []);
        })
        .catch(fail);
    });
  },
  immediate: true,
});
function clearPermission() {
  form.permissions = [];
}
watch(
  () => form.moduleCode,
  () => {
    permissionFetch();
    proceduresFetch();
  }
);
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
              label="消息名称"
              prop="name"
              :rules="[required]"
              class="column"
              data-grid-span="1"
            >
              <el-input v-model="form.name" />
            </el-form-item>
            <!-- <el-form-item
          label="消息类型"
          prop="type"
          disabled
          :rules="[required]"
          class="column"
          data-grid-span="1"
        >
          <el-select v-model="form.type">
            <el-option
              :value="'RESTFul'"
              label="第三方接口"
            ></el-option>
            <el-option
              :value="'manual'"
              label="手动"
            ></el-option>
            <el-option
              :value="'auto'"
              label="自动"
            ></el-option>
          </el-select>
        </el-form-item> -->
            <el-form-item
              label="状态"
              prop="status"
              :rules="[required]"
              class="column"
              data-grid-span="1"
            >
              <el-switch
                v-model="form.status"
                :active-value="1"
                :inactive-value="0"
              />
            </el-form-item>
            <el-form-item
              label="模板编码"
              prop="templateCode"
              :rules="[required]"
              class="column"
              data-grid-span="1"
            >
              <el-select
                v-model="form.templateCode"
                :loading="templateLoading"
                class="w-full"
                @change="clearPermission"
              >
                <el-option
                  v-for="item of templateOptions"
                  :key="item.id"
                  :label="item.name"
                  :value="item.code"
                ></el-option>
              </el-select>
            </el-form-item>
            <el-form-item
              label="菜单名称"
              prop="moduleCode"
              :rules="[required]"
              class="column"
              data-grid-span="1"
            >
              <el-select
                v-model="form.moduleCode"
                :loading="moduleLoading"
                class="w-full"
                @change="clearPermission"
              >
                <el-option
                  v-for="item of moduleOptions"
                  :key="item.id"
                  :label="item.name"
                  :value="item.code"
                ></el-option>
              </el-select>
            </el-form-item>
            <el-form-item
              label="权限点"
              prop="permissions"
              :rules="[required]"
              class="column"
              data-grid-span="1"
            >
              <el-tree-select
                v-model="form.permissions"
                multiple
                :data="permissionOptions"
                :loading="permissionLoading"
                node-key="id"
                show-checkbox
                :props="{ label: 'name' }"
                :expand-on-click-node="false"
                :check-on-click-node="true"
                :default-expanded-keys="form.permissions?.filter(Boolean)"
                clearable
                placeholder="请选择权限点"
                class="w-full"
              />
            </el-form-item>
            <el-form-item
              label="自定义执行对象"
              prop="executeObject"
              class="column"
              data-grid-span="1"
            >
              <el-select v-model="form.executeObject">
                <el-option
                  v-for="item of proceduresOptions"
                  :key="item.value"
                  :value="item.value"
                  :label="item.name"
                  :loading="proceduresLoading"
                ></el-option>
              </el-select>
            </el-form-item>
          </KFormGrid> </KSection
      ></KPage>
    </el-form>
  </KDialogForm>
</template>
