<script setup>
import {
  computed,
  h,
  onMounted,
  onUnmounted,
  reactive,
  ref,
  triggerRef,
  watch,
} from "vue";
import { useRouter } from "@kesplus/kesplus";
import { Bell, Hide, Refresh, Document } from "@element-plus/icons-vue";
import {
  changeMessageStatus,
  getUnread,
  pageApi,
} from "@@/plugin-platform/pages/message/self-message/utils/api";
import { addDialog } from "@@/plugin-platform/components/dialog/hook";
import ViewData from "@@/plugin-platform/pages/message/self-message/form.vue";
import { useIdle } from "@vueuse/core";
import { useWorkflow } from "@@/plugin-workflow/utils/hooks";
function handleShowMessage() {}
const MSG_TYPE_MAP = {
  person: "个人消息",
  system: "系统消息",
  business: "业务消息",
  warning: "告警消息",
  todo: "待办消息",
};
const MSG_TYPE_COLOR = {
  warning: "danger",
  todo: "warning",
  system: "default",
  person: "success",
  system: "info",
};
const SECOND = 1000;
const tips = ref(0);
const msgList = ref([]);
const activeName = ref("person");
const router = useRouter();
const { handleClick } = useWorkflow({ effect: () => void 0 });

let dynamicTime = 10 * SECOND;
let timer = void 0;
const { idle } = useIdle(60 * SECOND);
const filteredMsgs = computed(() => filterMsg(activeName.value));
async function handleFresh(e) {
  const element = e.target;
  element.classList.add("refresh");
  await getList();

  setTimeout(() => {
    element.classList.remove("refresh");
  }, 0.5 * SECOND);
}
async function getList() {
  const data = await pageApi({
    readStatus: 0,
    pageIndex: 1,
    pageSize: 99,
  });
  msgList.value = data.content ?? [];
  tips.value = data.totalElements;
}
function filterMsg(type) {
  return msgList.value.filter((v) => v.categoryCode === type);
}
let oldMsgId = void 0;
async function getStatic() {
  const res = await getUnread();
  if (res.messageId && res.messageId !== oldMsgId) {
    const editRef = ref();
    const dialog = addDialog({
      props: {
        id: res.messageId,
      },
      title: "查看消息",
      width: "61.8%",
      component: "el-dialog",
      footerButtons: [
        {
          label: "确定",
          btnClick: async () => {
            editRef.value.closeDialog();
          },
        },
      ],
      contentRenderer: () => h(ViewData, { ref: editRef }),
    });
    oldMsgId = res.messageId;
  }
  return Number(res.unReadTotal);
}
function handleOpenForm(data) {
  if (!data.linkUrl) return;

  [data.formVue, data.path] = data.linkUrl.split("?");
  data.path = `?${data.path}`;
  const route = router.resolve(data.path);
  const {
    query: { pendingType, formCode },
  } = route;
  // data.id = pendingId;
  data.formType = formCode;
  data.pendingType = pendingType;
  handleClick({
    ...data,
    title: data.title.split("操作的：").pop() ?? data.title,
  });
  return;
}
function handleView(data) {
  if (!data.content) {
    return;
  }
  const editRef = ref();
  const optProxy = reactive(data);
  data.msgTitle = data.title;
  data.title = "查看消息";
  const dialog = addDialog({
    effect: data.effect,
    props: data,
    title: "查看消息",
    width: "61.8%",
    component: "el-dialog",
    footerButtons: [
      {
        label: "关闭",
        btnClick: async () => {
          editRef.value.closeDialog();
        },
      },
    ],
    contentRenderer: () => h(ViewData, { ref: editRef }),
  });
  msgList.value = msgList.value.filter((v) => v.id !== data.id);
  if (!tips.value) return;
  tips.value--;
}
async function handleRead(row) {
  await changeMessageStatus({ ids: row.id });
  msgList.value = msgList.value.filter((v) => v.id !== row.id);
  if (!tips.value) return;
  tips.value--;
}
async function handleReadAll() {
  try {
    await changeMessageStatus("", true);
    tips.value = 0;
    msgList.value = [];
  } catch (error) {
    console.error(error);
  }
}
async function handleShow() {
  await getList();
  if (!msgList.value?.length) activeName.value = "person";
  for (const key in MSG_TYPE_MAP) {
    if (filterMsg(key)?.length) {
      activeName.value = key;
      return;
    }
  }
}
function updateTips() {
  return setTimeout(async () => {
    const num = await getStatic();
    if (num === tips.value) {
      dynamicTime =
        2 * dynamicTime >= SECOND * 60 * 5 ? SECOND * 60 * 5 : 2 * dynamicTime;
    } else {
      dynamicTime = 5 * 1000;
    }
    tips.value = num;
    if (timer) clearTimeout(timer);
    timer = updateTips();
  }, dynamicTime);
}
onMounted(async () => {
  try {
    tips.value = await getStatic();
    await getList();
  } catch (error) {
    console.error(error);
  }
  timer = updateTips();
});
watch(idle, async () => {
  if (idle.value) {
    clearTimeout(timer);
  } else {
    tips.value = await getStatic();
    dynamicTime = 5 * SECOND;
    timer = updateTips();
  }
});
onUnmounted(() => {
  if (timer) clearTimeout(timer);
});
</script>

<template>
  <el-popover
    placement="bottom"
    :width="560"
    trigger="click"
    @show="handleShow"
  >
    <template #reference>
      <div
        class="message-btn"
        @click="handleShowMessage"
      >
        <el-badge
          :value="tips"
          :hidden="!tips"
          :offset="[7, -3]"
        >
          <el-icon :class="tips ? 'bell-shake' : ''">
            <BellFilled />
          </el-icon>
        </el-badge>
      </div>
    </template>
    <div class="message-content">
      <div class="title">
        <div class="left">
          <span class="mr-12px">我的消息</span>
          <el-button
            text
            type="warning"
            class="!p-0 right"
            @click="() => router.push({ path: '/message' })"
            >消息中心</el-button
          >
        </div>
        <div class="opreation flex items-center">
          <el-button
            text
            type="primary"
            class="!p-0 right mr-10px"
            @click="handleReadAll"
          >
            一键已读
          </el-button>
          <el-icon
            class="cursor-pointer"
            @click="handleFresh"
          >
            <Refresh />
          </el-icon>
        </div>
      </div>

      <el-tabs
        v-model="activeName"
        tabPosition="left"
      >
        <el-tab-pane
          v-for="key in Object.keys(MSG_TYPE_MAP)"
          :key="key"
          :label="`${MSG_TYPE_MAP[key]}(${filterMsg(key)?.length})`"
          :name="key"
        >
          <el-scrollbar>
            <div class="content">
              <template v-if="filteredMsgs?.length">
                <div
                  v-for="(item, index) of filteredMsgs"
                  :key="item.id"
                  class="msg-item select-none cursor-pointer p-r-6px"
                  @click="handleView(item)"
                >
                  <div class="top p-4px">
                    <div class="left">
                      <div class="avatar">
                        {{ item.senderName.slice(-1) }}
                      </div>
                    </div>
                    <div class="right">
                      <div class="header">
                        <el-text
                          class="title1"
                          truncated
                        >
                          {{ item.title }}
                        </el-text>
                        <el-tag
                          :closable="false"
                          :type="MSG_TYPE_COLOR[item.categoryCode]"
                        >
                          {{ MSG_TYPE_MAP[item.categoryCode] }}
                        </el-tag>
                      </div>

                      <el-text
                        :line-clamp="3"
                        class="text w-318px"
                        v-html="item.content"
                      />
                    </div>
                  </div>
                  <div class="bottom">
                    <div class="time">
                      {{ item.createTime }}
                    </div>
                    <div>
                      <el-button
                        type="primary"
                        size="small"
                        class="!p-0"
                        v-if="item.linkUrl"
                        label="打开表单"
                        text
                        :icon="Document"
                        @click.stop="handleOpenForm(item)"
                      >
                        打开表单
                      </el-button>
                      <el-button
                        type="info"
                        size="small"
                        class="!p-0"
                        label="查看"
                        text
                        :icon="Hide"
                        @click.stop="handleRead(item, index)"
                      >
                        标记已读
                      </el-button>
                    </div>
                  </div>
                  <el-divider
                    class="!m-0"
                    v-if="index !== filteredMsgs.length - 1"
                  />
                </div>
              </template>
              <div
                v-else
                class="empty"
              >
                <el-empty description="暂无消息" />
              </div>
            </div>
          </el-scrollbar>
        </el-tab-pane>
      </el-tabs>
    </div>
  </el-popover>
</template>

<style lang="scss" scoped>
.message-btn {
  align-items: center;
  justify-content: center;
  display: flex;
  width: 32px;
  height: 32px;
  border-radius: 50%;
  transition: all 0.2s;
  cursor: pointer;
}
.message-btn:hover {
  background: rgba(255, 255, 255, 0.1);
}
.message-btn:active {
  background: rgba(255, 255, 255, 0.3);
}
.title {
  height: 32px;
  line-height: 32px;
  display: flex;
  // box-shadow: 0 1px 1px #cecece;
  justify-content: space-between;
  border-bottom: 1px solid var(--el-border-color);
  .left {
    display: flex;
    align-items: center;
    font-size: 16px;
    font-weight: 600;
  }
}
.content {
  height: 300px;
}
.msg-item {
  transition: all 0.15s;
  .top {
    display: flex;
    max-height: 120px;
    .left {
      width: 50px;
      .avatar {
        width: 32px;
        height: 32px;
        border-radius: 50%;
        background: var(--el-color-primary);
        margin: 4px;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 18px;
        font-weight: 600;
        color: #fff;
      }
    }
    .right {
      flex: 1;
      .header {
        height: 28px;
        display: flex;
        align-items: center;
        justify-content: space-between;
        line-height: 28px;
        border: none;
        .title1 {
          width: 200px;
          font-size: 14px;
          font-weight: 600;
        }
      }
      .text {
        font-size: 12px;
      }
    }
  }
  .bottom {
    padding-left: 50px;
    padding-right: 4px;
    display: flex;
    width: 100%;
    align-items: center;
    justify-content: space-between;
  }
}
.msg-item:hover {
  background: rgba($color: #000, $alpha: 0.2);
}
.time {
  font-size: 12px;
  color: #adadad;
}
.refresh {
  animation: rotate 0.5s linear;
  transform-origin: center;
}
@keyframes rotate {
  0% {
    transform: rotate(0deg);
  }
  100% {
    transform: rotate(360deg);
  }
}
.bell-shake {
  animation: shake 4s infinite ease-in-out;
}
@keyframes shake {
  0% {
    transform: rotate(10deg);
  }
  2% {
    transform: rotate(-10deg);
  }
  4% {
    transform: rotate(10deg);
  }
  6% {
    transform: rotate(-10deg);
  }
  8% {
    transform: rotate(10deg);
  }
  10% {
    transform: rotate(10deg);
  }
  12% {
    transform: rotate(-10deg);
  }
  14% {
    transform: rotate(10deg);
  }
  16% {
    transform: rotate(-10deg);
  }
  18% {
    transform: rotate(10deg);
  }
  20% {
    transform: rotate(0);
  }
  100% {
    transform: rotate(0);
  }
}
.el-badge {
  width: 16px;
  height: 16px;
}
:deep(.el-tabs.el-tabs--left) {
  margin: 20px 15px;
}
</style>
