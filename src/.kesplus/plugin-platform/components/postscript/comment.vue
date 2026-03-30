<script setup>
import { computed, onMounted, ref } from "vue";
import { request } from "@kesplus/kesplus";
import { Delete, Download } from "@element-plus/icons-vue";
import { download } from "@@/plugin-platform/utils/download";
import { cloneDeep } from "lodash-es";
import Annex from "./annex.vue";

const props = defineProps({
  placeholder: {
    type: String,
    default: "",
  },
  uploadable: {
    type: Boolean,
    default: true,
  },
  visibleRange: {
    type: Boolean,
    default: false,
  },
  modelValue: {
    type: String,
    default: "",
  },
  files: {
    type: Array,
    default: () => [],
  },
  visibleUsers: {
    type: Array,
    default: () => [],
  },
  showButton: {
    type: Boolean,
    default: true,
  },
  getUser: Function,
});

const emits = defineEmits([
  "confirm",
  "cancel",
  "update:modelValue",
  "update:files",
  "update:visibleUsers",
]);
const text = computed({
  get: () => props.modelValue,
  set: (val) => emits("update:modelValue", val),
});
const isHidden = ref(false);
const files = computed({
  get: () => props.files,
  set: (val) => emits("update:files", val),
});

const users = computed({
  get: () => props.visibleUsers,
  set: (val) => emits("update:visibleUsers", val),
});
const mentions = [];

async function confirm() {
  emits(
    "confirm",
    {
      visibleUser: users.value,
      isHidden: isHidden.value,
    },
    mentions
  );
  reset();
}
function cancel() {
  emits("cancel");
}
function reset() {
  text.value = "";
  isHidden.value = false;
  files.value = [];
  users.value = [];
}
function handleUpdateHidden(status) {
  isHidden.value = status;
  if (!status) users.value = [];
}
const commentRef = ref();
const options = ref([]);
function handleSelect(select) {
  mentions.push(cloneDeep(select));
}
async function getUsers(queryForm) {
  const res = await request.get("/system/user/page", {
    params: queryForm,
    appPrefix: true,
  });

  return (
    res?.content?.map((v) => ({
      id: v.id,
      value: v.realName,
      label: v.realName,
    })) ?? []
  );
}
async function handleSearch(str) {
  if (props.getUser) {
    options.value = await props.getUser(str);
  } else options.value = await getUsers({ blurry: str, page: 1, size: 10 });
}
function handleUpdate(val) {
  // TODO 优化 => 场景有点杂 考虑全选删除的情况 暂时只兼容 简单删除场景
  if (val?.length < text.value?.length) {
    const diffLength = text.value?.length - val?.length;
    let i = 0;
    while (i < val?.length && val[i] === text.value[i]) {
      i++;
    }
    const diffStr = text.value?.slice(i + 1, i + diffLength - 1);
    const index = mentions.indexOf(mentions.find((v) => v.value === diffStr));
    if (index >= 0) {
      mentions.splice(index, 1);
    }
  }
  text.value = val;
}
async function handleRemove(file) {
  files.value = files.value.filter((v) => v !== file);
}
const loading = ref(false);
async function handleDownload(id, name) {
  loading.value = true;
  try {
    await download(id, name);
  } catch (error) {
    console.error(error);
  } finally {
    loading.value = false;
  }
}
onMounted(() => {
  commentRef.value.scrollIntoView({ behavior: "smooth", block: "end" });
});
</script>

<template>
  <div
    ref="commentRef"
    class="comment-edit"
  >
    <el-mention
      :options="options"
      autofocus
      :model-value="text"
      whole
      :rows="8"
      type="textarea"
      :placeholder="props.placeholder"
      :auto-focus="true"
      @update:model-value="handleUpdate"
      @select="handleSelect"
      @search="handleSearch"
    />
    <div class="footer">
      <div class="left flex-1 flex">
        <div
          v-if="props.visibleRange"
          class="flex items-center"
        >
          <el-checkbox
            v-model="isHidden"
            label="可见范围"
            @update:model-value="handleUpdateHidden"
          />
          <template v-if="isHidden">
            <div class="users">
              <KUserSelector
                v-model="users"
                :mode="2"
                multiple
              />
            </div>
          </template>
        </div>
        <Annex
          v-model="files"
          :style="{
            width: props.visibleRange ? 'calc(100% - 290px)' : '100%',
          }"
          :uploadable="props.uploadable"
        />
      </div>
      <slot name="right">
        <div
          v-if="showButton"
          class="right"
        >
          <el-button
            class="m-0"
            size="small"
            type="primary"
            plain
            @click="confirm"
          >
            提交
          </el-button>
          <el-button
            size="small"
            @click="cancel"
          >
            取消
          </el-button>
        </div>
      </slot>
    </div>
    <div
      v-if="files?.length"
      class="bg-white m-t-12px p-12px outer"
    >
      <div class="w-full">
        <div
          v-for="file of files"
          :key="file.uid"
          class="flex justify-between gap-12px"
        >
          <div class="flex-1">
            {{ file.name }}
          </div>
          <div class="w-64px justify-end flex !gap-col-12px">
            <div
              v-loading="loading"
              class="cursor-pointer"
              @click="handleDownload(file.response.fId, file.response.fileName)"
            >
              <el-icon><Download /></el-icon>
            </div>
            <el-popconfirm
              width="220"
              title="确认删除当前附件?"
              @confirm="handleRemove(file)"
            >
              <template #reference>
                <div class="cursor-pointer">
                  <el-icon><Delete /></el-icon>
                </div>
              </template>
              <template #actions="{ cancel, confirm }">
                <el-button
                  type="primary"
                  size="small"
                  @click="confirm"
                >
                  确认
                </el-button>
                <el-button
                  size="small"
                  @click="cancel"
                >
                  取消
                </el-button>
              </template>
            </el-popconfirm>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style lang="scss" scoped>
.footer {
  display: flex;
  align-items: center;
  padding: 6px 0;
  border: 1px solid var(--el-border);
  background: #fff;
}
:deep(.box-container) {
  width: 160px;
}
.right {
  min-width: 110px;
}
.left {
  width: calc(100% - 130px);
}
.users {
  display: flex;
  align-items: center;
  width: 200px;
}
.text {
  // display: inline-block;
  white-space: nowrap;
}
.outer {
  overflow-y: scroll;
  max-height: calc(100vh - 540px);
}
</style>
