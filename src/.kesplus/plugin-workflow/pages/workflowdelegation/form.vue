<script setup>
import { ref, toRef, watch, computed } from "vue";
import { useDialogForm } from "@@/plugin-platform/utils/hooks";
import { addApi, updateApi, detailApi } from "./utils/api";
import { required, useSelect } from "@kesplus/kesplus";
import { processList } from "../../utils/api";

defineOptions({ name: "WorkflowDelegation", inheritAttrs: false });

const props = defineProps({
  id: String,
  row: Object,
});

const formRef = ref();

const { options, fetch } = useSelect({
  default: [],
  immediate: false,
  fetch: () => {
    return processList().then((res) => {
      return res.content || [];
    });
  },
});
const processKeyType = ref("*");
const { form, reset, submit } = useDialogForm({
  id: toRef(props, "id"),
  formRef,
  default: {
    enabled: 1,
    startTime: "",
    endTime: "",
    processKey: "*",
    processName: null,
    processType: 0,
    ownerId: null,
    ownerName: null,
    delegationId: null,
    delegationName: null,
  },
  fetchById: async (id) => {
    const content = await detailApi({ id });
    options.value.push({
      processKey: content.processKey,
      processName: content.processName,
    });
    if (content.processKey != "*") {
      processKeyType.value = "#";
    }
    return content;
  },
  save: (model) => {
    if (processKeyType.value === "*") {
      model.processKey = "*";
      model.processName = "全部";
    }
    if (model.id) {
      return updateApi(model);
    }
    return addApi(model);
  },
});
let loaded = false;

function cachedFetch() {
  if (!loaded) {
    fetch();
    loaded = true;
  }
}
const dataRange = computed({
  get() {
    return [form.startTime, form.endTime];
  },
  set(val) {
    const [startTime, endTime] = val;
    form.startTime = startTime;
    form.endTime = endTime;
  },
});

defineExpose({ submit, reset });
</script>

<template>
  <KDialogForm>
    <el-form
      ref="formRef"
      :model="form"
      label-width="100px"
      class="bg-white p-12px"
    >
      <KFormGrid
        :min-width="280"
        :max-columns="2"
        strict-auto-fit
      >
        <el-form-item
          label="委托人"
          prop="ownerId"
          :rules="[required]"
          class="column"
          data-grid-span="1"
        >
          <KUserSelector
            v-model="form.ownerId"
            @update:values="
              (res) => {
                form.ownerName = res?.[0]?.realName;
              }
            "
          ></KUserSelector>
        </el-form-item>

        <el-form-item
          label="代理人"
          prop="delegationId"
          :rules="[required]"
          class="column"
          data-grid-span="1"
        >
          <KUserSelector
            v-model="form.delegationId"
            @update:values="
              (res) => {
                form.delegationName = res?.[0]?.realName;
              }
            "
          ></KUserSelector>
        </el-form-item>

        <el-form-item
          label="生效时间"
          prop="startTime"
          :rules="[required]"
          class="column"
          data-grid-span="2"
        >
          <el-date-picker
            v-model="dataRange"
            type="daterange"
            start-placeholder="开始日期"
            end-placeholder="结束日期"
          />
        </el-form-item>
        <el-form-item
          label="流程"
          class="column"
          data-grid-span="2"
        >
          <el-radio-group
            v-model="processKeyType"
            @change="
              (val) => {
                if (val !== '*') {
                  form.processKey = '';
                  form.processName = '';
                } else {
                  form.processKey = '*';
                  form.processName = '全部';
                }
              }
            "
          >
            <el-radio value="*">全部</el-radio>
            <el-radio value="#">指定流程</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item
          v-if="processKeyType === '#'"
          label="指定流程"
          prop="processKey"
          :rules="[required]"
          class="column"
          data-grid-span="-1"
        >
          <el-select-v2
            v-model="form.processKey"
            filterable
            :options="options || []"
            :props="{ label: 'processName', value: 'processKey' }"
            @focus="cachedFetch"
            @change="
              (val) => {
                form.processName = options.find(
                  (item) => item.processKey === val
                ).processName;
              }
            "
          />
        </el-form-item>
        <el-form-item
          label="启用"
          prop="enabled"
          class="column"
          data-grid-span="-1"
        >
          <el-switch
            v-model="form.enabled"
            :active-value="1"
            :inactive-value="0"
          ></el-switch>
        </el-form-item>
      </KFormGrid>
    </el-form>
  </KDialogForm>
</template>
