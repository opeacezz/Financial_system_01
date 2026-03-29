<script setup>
import { ref } from "vue";
//@ts-ignore
import AddComponent from "./add.vue";
import {
  ChatDotSquare,
  DArrowRight,
  DArrowLeft,
} from "@element-plus/icons-vue";

const showAddDialog = ref(false);
const toAddBug = () => {
  handleDialogClick();
};
// 点击弹出框显示的事件内容
const handleDialogClick = () => {
  showAddDialog.value = true;
};

const cancelAdd = () => {
  showAddDialog.value = false;
};

const showMenu = ref(false);
</script>

<template>
  <div>
    <div class="side-tool">
      <div
        class="side-tool-menu show-tool-menu"
        :class="{ 'hidden-menu': showMenu }"
      >
        <div
          :class="[
            'tool-menu-box',
            showMenu ? 'show-menu-list' : 'hidden-menu-list',
          ]"
        >
          <div class="menu-item">
            <div class="tool-item tool-item-feedback" @click="toAddBug">
              <el-icon class="item-icon">
                <ChatDotSquare />
              </el-icon>
              <span class="item-title">问题反馈</span>
            </div>
          </div>
          <div
            :class="[
              'hidden-btn-box',
              showMenu ? 'hidden-btn-box-show' : 'hidden-btn-box-hidden',
            ]"
            @click="() => (showMenu = !showMenu)"
          >
            <el-icon class="arrow">
              <DArrowRight v-if="showMenu"></DArrowRight>
              <DArrowLeft v-else></DArrowLeft>
              <!-- <IconifyIconOffline
                :icon="showMenu ? DArrowRight : DArrowLeft"
                style="font-size: 15px"
              /> -->
            </el-icon>
          </div>
        </div>
      </div>
    </div>
    <AddComponent :show-add-dialog="showAddDialog" @on-cancel="cancelAdd" />
  </div>
</template>

<style lang="scss" scoped>
.side-tool {
  .side-tool-menu {
    position: fixed;
    top: 0;
    right: 0;
    bottom: 180px;
    z-index: 999;
    display: flex;
    flex-direction: column;
    align-items: flex-end;
    justify-content: flex-end;
    &.hidden-menu {
      width: 0;
    }
    .tool-menu-box {
      padding-left: 1px;
      transition: all 0.3s ease-out;

      &.show-menu-list {
        width: 88px;
      }

      &.hidden-menu-list {
        width: 0;
      }

      .menu-item {
        transition: transform 1s ease-out;
        transform-origin: right;
      }

      .hidden-btn-box {
        position: absolute;
        color: #7b89a6;
        text-align: center;
        cursor: pointer;
        background-color: #fff;
        border-bottom: 1px solid #f2f2f2;
        border-radius: 2px;
        box-shadow: 0 2px 8px 0 rgb(0 0 0 / 10%);
        transition: all 0.3s ease-out;

        &.hidden-btn-box-show {
          right: 24px;
          width: 64px;
          height: 25px;
          line-height: 30px;
          border-radius: 4px 0 0 4px;
        }

        &.hidden-btn-box-hidden {
          right: 0;
          width: 20px;
          height: 70px;
          line-height: 70px;
        }

        .arrow {
          width: 15px;
          height: 15px;
        }
      }
    }
  }

  .tool-item {
    position: relative;
    width: 64px;
    height: 64px;
    text-align: center;
    cursor: pointer;
    border-bottom: 1px solid #f2f2f2;
    border-radius: 2px;
    box-shadow: 0 2px 8px 0 rgb(0 0 0 / 10%);
    opacity: 1;
    color: #fff;
    background-color: var(--el-color-primary);

    .item-icon {
      display: inline-block;
      width: 24px;
      height: 24px;
      margin: 10px 0 -4px;
    }

    .item-title {
      display: inline-block;
      width: 64px;
      font-size: 12px;
    }
  }
}
</style>
