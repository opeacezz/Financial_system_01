<template>
  <div>
    <div
      style="
        text-align: right;
        margin: 20px;
        background-color: var(--el-bg-color);
        padding: 10px;
      "
    >
      <el-button
        type="primary"
        @click="submitConfig"
        >保存</el-button
      >
      <el-button @click="getConfigData">重置</el-button>
    </div>
    <div style="margin: 20px; background-color: var(--el-bg-color); padding: 10px">
      <el-form
        ref="configFormRef"
        :model="auditState.formData"
        label-width="150px"
        :rules="configRules"
        style="width: 800px; margin: 0 auto"
      >
        <el-form-item
          label="是否启用"
          prop="enableAudit"
        >
          <el-switch
            v-model="auditState.formData.enableAudit"
            :active-value="1"
            :inactive-value="0"
            active-text="启用"
            inactive-text="禁用"
          />
        </el-form-item>
        <el-form-item
          label="收集频率"
          prop="interval"
        >
          <el-input v-model="auditState.formData.interval">
            <template #append>分钟</template>
          </el-input>
        </el-form-item>
        <el-form-item
          label="每次收集数量"
          prop="limit"
        >
          <el-input v-model="auditState.formData.limit"></el-input>
        </el-form-item>
      </el-form>
    </div>
  </div>
</template>

<script setup>
import { reactive, ref, onBeforeMount } from "vue";
import { queryAuditConfig, editAuditConfig } from "./utils/api";
import { ElMessage } from "element-plus";

const auditState = reactive({
  formData: {
    enableAudit: 1,
    interval: 1,
    limit: 5000,
  },
});
const configFormRef = ref();
const configRules = {
  interval: [
    {
      required: true,
      message: "请输入收集频率",
    },
    {
      validator(rule, value, callback) {
        if (!/^[0-9]+$/.test(value)) {
          return callback(new Error("请填写正整数！"));
        }
        callback();
      },
    },
  ],
  limit: [
    {
      required: true,
      message: "请输入收集数量",
    },
    {
      validator(rule, value, callback) {
        if (!/^[0-9]+$/.test(value)) {
          return callback(new Error("请填写正整数！"));
        }
        callback();
      },
    },
  ],
};
const getConfigData = () => {
  queryAuditConfig().then((data) => {
    if (data) {
      auditState.formData = data;
    }
  });
};
const submitConfig = () => {
  configFormRef.value?.validate((valid) => {
    if (valid) {
      editAuditConfig(auditState.formData).then(() => {
        ElMessage.success("保存成功");
      });
    }
  });
};
onBeforeMount(() => {
  getConfigData();
});
</script>
