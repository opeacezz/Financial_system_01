<template>
    <div
      class="float-tools"
      ref="toolRef"
      v-show="!dialogMap?.size"
    >
      <el-badge
        :value="tips"
        :hidden="!tips"
        :offset="[7, -3]"
      >
        <el-icon class="icon"><Message /></el-icon>
      </el-badge>
    </div>
  </template>

  <script setup>
  import { Message } from "@element-plus/icons-vue";
  import {
    addDialog,
    closeDialog,
    dialogMap,
  } from "@@/plugin-platform/components/dialog/hook";
  import SelfMsg from "@@/plugin-platform/pages/message/self-message/index.vue";
  import { getUnread } from "@@/plugin-platform/pages/message/self-message/utils/api";
  import { ref, onMounted, h, onUnmounted } from "vue";

  const tips = ref(0);
  const INITIAL_X = window.innerWidth - 100;
  const INITIAL_Y = window.innerHeight - 100;
  const currentX = ref(INITIAL_X);
  const currentY = ref(INITIAL_Y);
  const isDragging = ref(false);
  const showTools = ref(false);
  const toolRef = ref();

  const SideBtnDrag = () => {
    const dragElement = toolRef.value;
    dragElement.style.top = INITIAL_Y + "px";
    dragElement.style.left = INITIAL_X + "px";
    function _handleMouseMove(event) {
      const windowWidth = window.innerWidth;
      const windowHeight = window.innerHeight;
      const domWidth = dragElement.clientWidth;
      const domHeight = dragElement.clientHeight;
      document.body.style.userSelect = "none";
      isDragging.value = true;
      if (
        event.y >= windowHeight - domHeight / 2 ||
        event.x >= windowWidth - domWidth / 2 ||
        event.y <= domHeight / 2 ||
        event.x <= domWidth / 2
      )
        return;
      dragElement.style.top = event.y - domHeight / 2 + "px";
      dragElement.style.left = event.x - domWidth / 2 + "px";

      currentX.value = event.x - domWidth / 2;
      currentY.value = event.y - domHeight / 2;
      dragElement.removeEventListener("click", handleClick);
    }
    function _handleMouseUp() {
      document.body.style.userSelect = "";

      isDragging.value = false;
      document.removeEventListener("mousemove", _handleMouseMove);
      document.removeEventListener("mouseup", _handleMouseUp);
    }
    dragElement.addEventListener("mousedown", (event) => {
      document.addEventListener("mousemove", _handleMouseMove);
      document.addEventListener("mouseup", _handleMouseUp);
      dragElement.addEventListener("click", handleClick);
    });
  };

  onMounted(async () => {
    try {
      const res = await getUnread();
      tips.value = Number(res.unReadTotal);
    } catch (error) {
      console.error(error);
    }
    SideBtnDrag();
  });

  const handleClick = () => {
    showTools.value = true;
    const dialog = addDialog({
      title: "个人消息",
      component: "el-dialog",
      contentRenderer: () => h(SelfMsg),
      closeCallBack: () => {},
      footerButtons: [
        {
          label: "关闭",
          btnClick: async (cc) => {
            try {
              const res = await getUnread();
              tips.value = Number(res.unReadTotal);
            } catch (error) {
              console.error(error);
            } finally {
              closeDialog(dialog);
            }
          },
        },
      ],
    });
  };
  let errorTimes = 0;
//   const timer = setInterval(async () => {
//     if (errorTimes >= 3) {
//       clearInterval(timer);
//     }
//     try {
//       const res = await getUnread();
//       tips.value = Number(res.unReadTotal);
//     } catch (error) {
//       errorTimes++;
//       console.error(error);
//     }
//   }, 10 * 1000);
//   onUnmounted(()=>{
//     clearInterval(timer);
//   })
  </script>

  <style lang="scss" scoped>
  .float-tools {
    width: 40px;
    height: 40px;
    background-color: var(--el-color-primary-light-5);
    border-radius: 20px;
    transition:
      box-shadow 0.1s,
      background-color 0.2s,
      display 0.1s;
    z-index: 9999;
    cursor: pointer;
    display: flex;
    align-items: center;
    justify-content: center;
    position: fixed;
  }
  .float-tools:hover {
    box-shadow: 0 0 6px #fff;
    background-color: var(--el-color-primary);
    // z-index: 9999;
    .icon {
      color: #fff;
    }
  }
  .icon {
    font-size: 20px;

    transition: all 0.1s;
    color: var(--el-color-primary);
  }
  </style>
