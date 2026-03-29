<template>
  <div
    class="contents w-full"
    :class="{ ['k-upload' + '--has-file']: Boolean(modelValue) }"
  >
    <k-upload
      :drag="false"
      :files="fileList"
      :file-list="fileList"
      v-bind="{ ...$props, ...$attrs }"
      :on-success="
        (res) => {
          fileList.push({ ...res });
        }
      "
      :limit="props.limit"
      :upload-type="uploadType"
    >
      <template #fileItem="{ file }">
        <div class="w-full flex items-center justify-between p-2">
          <div class="flex-1 overflow-hidden leading-tight">
            <span class="link-btn" @click="handlePreview(file)">
              {{ file.fileName }}
            </span>
          </div>
          <div class="flex-1 overflow-hidden leading-tight">
            {{ file.createTime }}
          </div>
          <el-space>
            <el-button
              v-if="uploadType === 'upload'"
              :icon="Delete"
              size="small"
              link
              title="删除"
              @click="handlerDelete(file)"
            />
            <el-link
              title="下载"
              size="small"
              :icon="Download"
              link
              @click="handleDownload(file)"
            />
            <el-link
              title="预览"
              size="small"
              :icon="View"
              link
              @click="handlePreview(file)"
            />
          </el-space>
        </div>
      </template>
    </k-upload>
  </div>
</template>

<script setup>
import { ref, watch, unref } from "vue";
import { useFileUpload } from "@kesplus/design-components/lib/materials";
import { ElButton } from "element-plus";
import { isEqual } from "lodash-es";
import { Download, Delete, View } from "@element-plus/icons-vue";
import { mergeFileRequest } from "./hooks"

defineOptions({
  inheritAttrs: false,
});
const props = defineProps({
  modelValue: {
    type: [String, Array],
    default: "",
  },
  id: {
    type: String,
    default: "",
  },
  uploadType: {
    type: String,
    default: "upload",
  },
  mode: {
    type: Number,
    default: 1,
  },
  limit: {
    type: [Number, undefined],
    default: void 0,
  },
});

const emits = defineEmits(["update:model-value"]);
const modelValus = defineModel("values", { type: Array, default: () => [] });
const refModel = ref([]);
const {
  fileList,
  handlerDelete,
  handleDownload,
  getFileListByIds,
  handlePreview,
} = useFileUpload(ref([]), refModel, void 0, mergeFileRequest);

watch(
  () => fileList.value,
  () => {
    emits("update:model-value", refModel.value);
    modelValus.value = unref(fileList.value);
  },
  {
    deep: true,
  },
);

watch(
  () => props.modelValue,
  async (newval, oldval) => {
    if (isEqual(newval, oldval)) return;

    if (props.mode === 2) {
      if (Array.isArray(newval)) {
        refModel.value = newval;
      } else if (newval) {
        refModel.value = newval.split(",");
      }
    } else if (newval) {
      if (Array.isArray(newval)) {
        refModel.value = newval.join(",");
      } else {
        refModel.value = newval;
      }
    }
    getFileListByIds();
  },
  { immediate: true },
);
</script>

<style lang="scss" scoped>
.link-btn {
  color: var(--el-color-primary);
  cursor: pointer;
}
.k-upload--has-file {
  :deep(.k-file-upload) {
    height: 0;
  }
}
:deep(.el-upload-dragger .el-icon--upload) {
  display: none;
}
</style>
