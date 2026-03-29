<script setup>
import { ref, toRef } from "vue";
import { useDialogForm } from "@@/plugin-platform/utils/hooks";
import { detailApi, changeMessageStatus } from "./utils/api";
import dayjs from "dayjs";
const props = defineProps({
  id: String,
});
const formRef = ref();

const dict = {
  warning: "告警消息",
  system: "系统消息",
  todo: "待办消息",
  person: "个人消息",
  business: "业务消息",
  operation: "运维消息",
};
const { form, closeDialog } = useDialogForm({
  id: toRef(props, "id"),
  formRef,
  default: {},
  fetchById: async (id) => {
    const res = await detailApi({ id });
    if (!res.readStatus) {
      await changeMessageStatus({ ids: props.id });
      setTimeout(() => {
        form.readStatus = 1;
        form.readTime = dayjs().format("YYYY-MM-DD HH:mm:ss");
      }, 500);
    }

    return res;
  },
  save: async (model) => {},
});

const title = computed(() => {
  return form.title?.split("操作的：").at(-1);
});

defineExpose({
  closeDialog,
});
</script>

<template>
  <div
    class="detail-container p-3"
    ref="formRef"
  >
    <el-card
      class="ctx"
      shadow="never"
    >
      <template #header>
        <div class="header flex items-center justify-between">
          <el-text class="font-size-16px font-600 flex-1" truncated>
            {{ title }}
          </el-text>
          <el-tag>
            {{ dict[form.categoryCode] }}
          </el-tag>
          <div class="right w-208px flex justify-end">
            <div class="time">发送时间：{{ form.createTime }}</div>
          </div>
        </div>
      </template>
      <div
        v-if="!!form.content"
        class="content"
        v-html="form.content"
      ></div>
      <template #footer>
        <div class="footer flex flex-row-reverse items-center justify-between">
          <div
            class="readTime"
            v-if="form.readStatus"
          >
            已读时间：{{ dayjs(form.readTime).format("YYYY-MM-DD HH:mm:ss") }}
          </div>
          <el-tag
            class="read"
            :type="form.readStatus ? 'info' : 'primary'"
            >{{ form.readStatus ? "已读" : "未读" }}</el-tag
          >
        </div>
      </template>
    </el-card>
  </div>
</template>
<style scoped lang="scss">
:deep(.el-card__body) {
  padding: 0;
}
.content {
  padding: var(--el-card-padding);
}
</style>
