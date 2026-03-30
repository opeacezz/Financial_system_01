<script setup>
import { ref, toRef, computed } from "vue";
import { useDialogForm, useSelect } from "@@/plugin-platform/utils/hooks";

const props = defineProps({
  row: Object,
  msgTitle: String,
  msgContent: String,
});

const required = { message: "必填", required: true };

const formRef = ref();

const { closeDialog } = useDialogForm({
  id: toRef(props, "id"),
  formRef,
  default: {},
  fetchById: async (id) => {},
  save: async (model) => {},
});

defineExpose({ closeDialog });
</script>

<template>
  <el-card class="detail-content">
    <div class="view-range">
      <el-descriptions
        title="发送范围"
        column="1"
      >
        <template v-if="!props.row.receiveScope.all">
          <el-descriptions-item label="部门:">{{
            props.row.receiveScopeName.depts
          }}</el-descriptions-item>
          <el-descriptions-item label="岗位:">{{
            props.row.receiveScopeName.jobs
          }}</el-descriptions-item>
          <el-descriptions-item label="角色:">{{
            props.row.receiveScopeName.roles
          }}</el-descriptions-item>
          <el-descriptions-item label="用户:">{{
            props.row.receiveScopeName.users
          }}</el-descriptions-item>
        </template>
        <el-descriptions-item
          v-else
          label="全体发送"
        ></el-descriptions-item>
      </el-descriptions>
    </div>
    <el-descriptions
      :title="props.row.msgTitle"
      direction="vertical"
    >
      <el-descriptions-item label="内容:"
        ><p v-html="props.row.msgContent"></p
      ></el-descriptions-item>
    </el-descriptions>
  </el-card>
</template>
