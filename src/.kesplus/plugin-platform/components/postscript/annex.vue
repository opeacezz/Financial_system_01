<script setup>
import { computed } from "vue";
import { request, useRenderIcon } from "@kesplus/kesplus";

const props = defineProps({
  modelValue: {
    type: Array,
    default: () => [],
  },
  uploadable: {
    type: Boolean,
    default: true,
  },
});
const emits = defineEmits(["update:modelValue"]);
const fileList = computed({
  get: () => {
    return props.modelValue;
  },
  set: (newVal) => {
    emits("update:modelValue", newVal);
  },
});

async function handleRemove(file) {
  fileList.value = fileList.value.filter((v) => v !== file);
}

function httpRequest(options) {
  const formData = new FormData();
  formData.set("file", options.file);
  formData.set("filename", options.filename);
  Object.entries(options.data).forEach(([key, value]) => {
    if (Array.isArray(value)) {
      value.forEach((sub) => {
        formData.set(`${key}[]`, sub);
      });
    } else {
      formData.set(key, value);
    }
  });
  const requestMethod = (formData) => {
    return request.post("/file/upload", formData, {
      method: "post",
      appPrefix: false,
      headers: {
        "content-type": "multipart/form-data",
      },
    });
  };
  return requestMethod(formData);
}
</script>

<template>
  <div class="annex-container">
    <el-upload
      v-model:file-list="fileList"
      multiple
      :http-request="httpRequest"
      :show-file-list="false"
      :on-remove="handleRemove"
    >
      <el-button
        v-if="props.uploadable"
        text
        :icon="useRenderIcon('Paperclip')"
        type="primary"
      >
        上传附件
      </el-button>
    </el-upload>
  </div>
</template>

<style scoped>
.annex-container {
  display: flex;
}
.files {
  display: flex;
  align-items: center;
  gap: 10px;
}

.file {
  height: 30px;
  padding: 0 6px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: var(--el-menu-bg-color);
  transition: all 0.25s;
  border: 1px solid var(--el-menu-border-color);
}

.file:hover {
  /* background: var(--el-menu-hover-bg-color); */
  border: 1px solid var(--el-color-primary);
}

.icon {
  height: 18px;
  width: 18px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.2s;
}

.icon:hover {
  /* box-shadow: 0 0 4px #6e6e6e; */
  color: var(--el-color-primary);
}

.file-name {
  white-space: nowrap;
}
</style>
