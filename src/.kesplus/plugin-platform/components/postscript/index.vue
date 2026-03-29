<script setup>
import { computed, ref, watch } from "vue";
import {
  useDialogFormContext,
  useRenderIcon,
} from "@kesplus/kesplus";
import Comment from "./comment.vue";
import { addComment, getComment } from "./api.js";
import { download } from "@/untils/download";

const props = defineProps({
  id: {
    type: String,
  },
  processId: String,
  addable: {
    type: Boolean,
    default: true,
  },
});

const data = ref([]);
const editIndex = ref(-1);
const editData = ref("");
const replyData = ref({});
const showSponsorComment = ref(false);
const showProcessorComment = ref(false);
const sponsorList = computed(() => {
  return data.value.filter((v) => v.commentType === 0);
});

const processorList = computed(() => {
  return data.value.filter((v) => v.commentType === 1);
});
async function getComments() {
  if (!props.id) return;
  data.value = (await getComment(props.id)) ?? [];
}

function handleReply(data) {
  replyData.value = data;
  showProcessorComment.value = true;
}
function handleSponsorConfirm(comment) {
  if (props.id) return getComments();
  data.value.push(comment);
}
function remove(item) {
  data.value = data.value.filter((v) => v !== item);
}
function handleEdit(index, comment) {
  editData.value = comment;
  editIndex.value = index;
}

function cancel() {
  editIndex.value = -1;
  editData.value = "";
}
watch(() => props.id, getComments, {
  immediate: true,
});
defineExpose({
  addComments: (id) => {
    sponsorList.value
      .filter((v) => v.isTemp)
      .forEach((v) => {
        addComment({
          ...v,
          businessId: id,
        });
      });
  },
});
</script>

<template>
  <div class="postscript-container">
    <div class="sponsor-container mb-4">
      <div class="header yellow">
        发起人附言
        <div
          v-if="props.addable"
          class="cursor-pointer c-#ffbe80"
          @click="() => (showSponsorComment = true)"
        >
          新增附言
        </div>
      </div>
      <div
        v-if="sponsorList?.length"
        class="sponsor"
      >
        <div
          v-for="(item, index) of sponsorList"
          :key="item.id"
          class="comment"
        >
          <template v-if="editIndex !== index">
            <div
              class="text"
              v-html="item.comment"
            />
            <div class="bottom">
              <div class="date">
                {{ item.createTime }}
              </div>
              <div class="operation">
                <el-button
                  v-if="!item.id"
                  class="!m-0"
                  link
                  :icon="useRenderIcon('Edit')"
                  @click="handleEdit(index, item.comment)"
                />
                <el-button
                  v-if="item.isTemp"
                  class="!m-0"
                  link
                  :icon="useRenderIcon('Delete')"
                  @click="remove(item)"
                />
              </div>
            </div>
          </template>
          <div
            v-else
            class="edit"
          >
            <KRtf v-model="editData" />
            <div class="footer">
              <el-button
                size="small"
                @click="cancel"
              >
                取消
              </el-button>
              <el-button
                class="mr-3"
                size="small"
                type="primary"
                plain
                @click="
                  () => {
                    (item.comment = editData), cancel();
                  }
                "
              >
                确认
              </el-button>
            </div>
          </div>
          <el-divider v-if="index !== sponsorList.length - 1" />
        </div>
      </div>
      <div
        v-else
        class="empty flex items-center justify-center c-#606266 h-100px"
      >
        暂无附言
      </div>
      <!-- <Comment
        v-if="showSponsorComment"
        :id="props.id"
        :uploadable="false"
        :comment-type="0"
        @cancel="() => (showSponsorComment = false)"
        @confirm="handleSponsorConfirm"
      /> -->
    </div>
    <div
      v-if="props.processId"
      class="processor-container"
    >
      <div class="header gray">处理人意见区</div>
      <template v-if="processorList?.length">
        <template
          v-for="item of processorList"
          :key="item.id"
        >
          <div class="processor !w-100%">
            <div class="header !w-100%">
              <div class="avatar">
                {{ item.createName.at(-1) }}
              </div>
              <div class="name">
                {{ item.createName }}
              </div>
              <div class="status">
                {{ item.processOperation }}
              </div>
              <div class="date">
                {{ item.createTime }}
              </div>
              <span
                class="repay-btn ml-auto cursor-pointer"
                @click="handleReply(item)"
              >
                回复
              </span>
            </div>
          </div>
          <div
            class="comment mb-4px"
            v-html="item.comment"
          />
          <div
            v-for="comment of item.childComment"
            :key="comment.id"
            class="reply"
          >
            <div class="processor-header">
              <div class="user">
                {{ comment.createName }}
              </div>
              <span class="prefix">{{ comment.replyWho }}:</span>
              <div class="date">
                {{ comment.createTime }}
              </div>
              <span
                text
                class="ml-auto cursor-pointer repay-btn"
                @click="handleReply({ ...comment, id: item.id })"
              >
                回复
              </span>
            </div>
            <div class="content">
              <span
                class="break-all"
                v-html="comment.comment"
              />
            </div>
            <div class="files">
              <div
                v-for="file of comment._commentFile"
                :key="file.id"
                class="file"
              >
                <div class="name mr-10px">
                  {{ file.fileName }}
                </div>
                <div
                  class="download icon mr-5px"
                  @click="download(file.id, file.fileName)"
                >
                  <el-icon><Download /></el-icon>
                </div>
              </div>
            </div>
          </div>
        </template>
        <Comment
          v-if="showProcessorComment"
          :id="props.id"
          :process-id="props.processId"
          :comment-type="1"
          :data="replyData"
          @cancel="() => (showProcessorComment = false)"
          @confirm="getComments"
        />
      </template>
      <div
        v-else
        class="empty flex items-center justify-center c-#606266 h-100px"
      >
        暂无意见
      </div>
    </div>
  </div>
</template>

<style scoped lang="scss">
.postscript-container {
  padding: 12px 0;
  .header {
    height: 36px;
    line-height: 36px;
    padding: 0 12px;
    display: flex;
    align-items: center;
    justify-content: space-between;
  }
  .gray {
    box-shadow: 0 -2px 0px var(--el-color-primary);
    background: linear-gradient(
      to right,
      var(--el-color-primary-light-9),
      var(--el-color-white)
    );
  }
  .yellow {
    background: linear-gradient(to right, #fcf3e4, var(--el-color-white));
    box-shadow: 0 -2px 0px #f4dfda;
  }
  .sponsor {
    padding: var(--page-block-padding-tb);
  }
  .text {
    margin-bottom: 6px;
  }
}
.date {
  font-size: 12px;
  color: var(--el-color-info);
  display: flex;
  align-items: center;
}
:deep(.el-divider--horizontal) {
  margin: 6px 0;
}
.avatar {
  font-weight: 600;
  font-size: 18px;
  width: 36px;
  height: 36px;
  border-radius: 18px;
  background: var(--el-color-primary-light-3);
  color: #ffffff;
  display: flex;
  align-items: center;
  justify-content: center;
}

.processor-container {
  .processor {
    display: flex;
    align-items: center;
    margin: 6px 0;
    .header {
      display: flex;
      justify-content: unset;
      gap: 10px;
    }
  }
  .comment {
    padding: 0 12px;
  }
  .reply {
    background: var(--el-bg-color-page);
    .header {
      display: flex;
    }
    .content {
      padding: 4px 12px;
    }
  }
}
.repay-btn {
  color: var(--el-color-primary);
  font-size: 12px;
}
.empty {
  font-size: 20px;
  box-shadow: 0 2px 4px #cecece;
}
.bottom {
  display: flex;
  justify-content: space-between;
}
.footer {
  display: flex;
  flex-direction: row-reverse;
  align-items: center;
  padding: 6px 12px;
  border: 1px solid var(--el-border);
  background: #fff;
}
.processor-header {
  padding: 0 12px;
  display: flex;
  align-items: center;
  height: 26px;
}
.user {
  color: #409eff;
}
.prefix {
  color: var(--el-color-info);
}

.files {
  display: flex;
  align-items: center;
  gap: 10px;
  max-width: 500px;
  overflow-x: scroll;
  padding: 0 8px;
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
.name {
  white-space: nowrap;
}
.status {
  font-size: 16px;
  font-weight: 600;
}
</style>
