<script setup>
import { onBeforeMount, ref, watch } from "vue";
import {
  getModlueSelectOptions,
  saveBugInfo,
  uploadBugFile,
} from "./api/feedback";
import { ElMessage } from "element-plus";
import { Paperclip } from "@element-plus/icons-vue";
import { cloneDeep } from "lodash-es";
import { initialState } from "@@/initialState";
const props = defineProps({
  showAddDialog: Boolean,
});

const emits = defineEmits(["onSaved", "download", "onCancel"]);

const visiable = ref(false);
const doCancel = () => {
  emits("onCancel");
};

const addBugFormRef = ref();
const initData = {
  questionId: "",
  questionTypeId: 1,
  projectModuleId: "",
  projectModuleName: "",
  questionTitle: "",
  questionPriorityId: 2,
  questionSeverityId: 2,
  questionDescr: "",
  status: "10",
  enabled: "1",
  projectId: "",
  createId: "",
  createName: "",
  chargeUserId: "",
  chargeUserName: "",
  parentId: "0",
  updateName: "",
  updateId: "",
  attachmentUrl: [],
  type: "app",
};
const formData = ref(cloneDeep(initData));

const rules = {
  projectModuleId: [
    {
      required: true,
      message: "模块名称不能为空",
    },
  ],
  questionTitle: [
    {
      required: true,
      message: "问题标题不能为空",
    },
  ],
};
watch(
  () => formData.value.projectModuleId,
  (value) => {
    if (value) {
      const selModule = moduleList.value.find((module) => module.id === value);
      formData.value.projectModuleName = selModule.name;
      moduleCode.value = selModule.code;
    }
  }
);
watch(
  () => props.showAddDialog,
  (value) => {
    visiable.value = value;
  }
);

const moduleList = ref([]);

function handlerOpen() {
  if (moduleList.value?.length) {
    return;
  }
  getModlueSelectOptions({ appId: initialState?.appInfo.id }).then((res) => {
    if (res) {
      moduleList.value = res;
    }
  });
}

const doReset = () => {
  formData.value = cloneDeep(initData);
  fileList.value = [];
  doCancel();
};

const loading = ref(false);
const moduleCode = ref("");
const doSave = () => {
  addBugFormRef.value.validate((valid) => {
    if (valid) {
      loading.value = true;
      saveBugInfo(formData.value)
        .then(() => {
          loading.value = false;
          ElMessage.success("反馈成功！");
          doCancel();
        })
        .catch(() => {
          loading.value = false;
        });
    }
  });
};
const fileList = ref([]);
const uploadBtnRef = ref(null);
const beforeUpload = () => {
  if (!formData.value.projectModuleId) {
    ElMessage.success("请先选择功能模块");
  } else {
    uploadBtnRef.value?.$.vnode.el?.click();
  }
};
const doUpload = (options) => {
  const moduleInfo = {
    moduleId: formData.value.projectModuleId,
    moduleCode: moduleCode.value,
  };
  return uploadBugFile(options.file, moduleInfo);
};
const uploadFileSuccess = (data) => {
  data?.forEach((file) => {
    formData.value.attachmentUrl.push({
      fId: file.fId,
      name: file.fileName,
    });
  });
};

const dialogImageUrl = ref("");
const dialogVisible = ref(false);
const handlePictureCardPreview = (uploadFile) => {
  const fileInfo = uploadFile.response?.[0];
  if (/(.png|.jpg|.jpeg|.gif)$/.test(fileInfo.fileName)) {
    dialogImageUrl.value = `${initialState.serverUrl}/file/download?fid=${fileInfo.fId}&appCode=${initialState.appCode}&appId=${initialState?.appInfo.id}`;
    dialogVisible.value = true;
  } else {
    emits("download", {
      title: "下载附件",
      url: `/file/download?fid=${fileInfo.fId}&appCode=${initialState.appCode}&appId=${initialState?.appInfo.id}`,
      fileName: fileInfo.fileName,
    });
  }
};
const removeFile = (uploadFile) => {
  formData.value.attachmentUrl = formData.value.attachmentUrl.filter((file) => {
    return file.fId !== uploadFile.response.fId;
  });
  return Promise.resolve(true);
};
</script>

<template>
  <div class="filter-container">
    <el-dialog
      v-model="visiable"
      width="30%"
      append-to-body
      title="提交反馈"
      :close-on-click-modal="false"
      :close-on-press-escape="false"
      @open="handlerOpen"
      @closed="doReset"
    >
      <div v-loading="loading">
        <el-form
          ref="addBugFormRef"
          :model="formData"
          label-width="auto"
          :rules="rules"
          class="add-bug-form"
        >
          <el-form-item
            label="问题标题"
            prop="questionTitle"
          >
            <el-input
              v-model="formData.questionTitle"
              placeholder="请输入问题标题"
              maxlength="30"
              show-word-limit
              class="w85"
            />
          </el-form-item>
          <el-form-item
            label="问题描述"
            prop="questionDescr"
          >
            <el-input
              v-model="formData.questionDescr"
              type="textarea"
              :rows="4"
              class="w85"
              placehoder="请输入问题描述"
            />
          </el-form-item>
          <el-form-item
            label="问题类型"
            prop="questionTypeId"
          >
            <el-radio-group v-model="formData.questionTypeId">
              <el-radio :label="1">问题</el-radio>
              <el-radio :label="3">需求</el-radio>
              <el-radio :label="4">优化</el-radio>
            </el-radio-group>
          </el-form-item>
          <el-form-item
            label="功能模块"
            prop="projectModuleId"
            class="moduleClass"
          >
            <el-select
              v-model="formData.projectModuleId"
              placeholder="请选择功能模块"
            >
              <el-option
                v-for="m in moduleList"
                :key="m.id"
                :label="m.name"
                :value="m.id"
              />
            </el-select>
          </el-form-item>
          <el-form-item
            label="严重程度"
            prop="questionSeverityId"
          >
            <el-radio-group v-model="formData.questionSeverityId">
              <el-radio :label="1">一般</el-radio>
              <el-radio :label="2">中等</el-radio>
              <el-radio :label="3">严重</el-radio>
            </el-radio-group>
          </el-form-item>
          <el-form-item
            label="优先级"
            prop="questionPriorityId"
          >
            <el-radio-group v-model="formData.questionPriorityId">
              <el-radio :label="1">低</el-radio>
              <el-radio :label="2">中</el-radio>
              <el-radio :label="3">高</el-radio>
              <el-radio :label="4">紧急</el-radio>
            </el-radio-group>
          </el-form-item>
          <!-- <el-row :gutter="40">
          <el-col :span="12">

          </el-col>
          <el-col :span="12">

          </el-col>
        </el-row> -->
          <el-form-item
            v-auth="'bugs_add:POST:kesplus'"
            label="附件"
          >
            <div style="width: 100%">
              <el-upload
                v-model:file-list="fileList"
                :http-request="doUpload"
                :show-file-list="true"
                :on-success="uploadFileSuccess"
                :on-preview="handlePictureCardPreview"
                :before-remove="removeFile"
              >
                <el-button
                  ref="uploadBtnRef"
                  class="btnUpload"
                />
              </el-upload>
              <span
                class="paperclip-icon-class"
                @click="beforeUpload"
              >
                <el-icon>
                  <Paperclip />
                </el-icon>
                选择附件
              </span>
            </div>
          </el-form-item>
        </el-form>
      </div>

      <template #footer>
        <el-button @click="doCancel"> 取消 </el-button>
        <el-button
          type="primary"
          @click="doSave()"
        >
          提交
        </el-button>
      </template>
    </el-dialog>
    <el-dialog
      v-model="dialogVisible"
      :append-to-body="true"
      :close-on-click-modal="false"
      :close-on-press-escape="false"
    >
      <el-image
        :src="dialogImageUrl"
        alt="Preview Image"
      />
    </el-dialog>
  </div>
</template>

<style scoped lang="scss">
.mt1 {
  margin-top: 1em;
}

.w85 {
  width: 85%;
}

.btnUpload {
  display: none;
}

.paperclip-icon-class {
  position: absolute;
  top: 2px;
}
</style>
