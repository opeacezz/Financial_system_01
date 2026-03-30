<template>
  <div class="decision-layout">
    <div class="decision-layout__backdrop"></div>
    <aside class="decision-sidebar">
      <div class="decision-brand">
        <div class="decision-brand__logo">SC</div>
        <div>
          <div class="decision-brand__title">商智云策</div>
          <div class="decision-brand__subtitle">金融电商决策中台</div>
        </div>
      </div>
      <div class="decision-sidebar__nav">
        <button
          v-for="menu in menus"
          :key="menu.key"
          class="decision-menu-btn"
          :class="{ 'is-active': activeMenu === menu.key }"
          @click="$emit('change', menu.key)"
        >
          <el-icon><component :is="iconMap[menu.icon]" /></el-icon>
          <span>{{ menu.label }}</span>
        </button>
      </div>
      <div class="decision-sidebar__foot">
        <div class="decision-chip">KES 接入</div>
        <div class="decision-sidebar__hint">保留路由、权限、登录与 API 前缀链路</div>
      </div>
    </aside>

    <section class="decision-main">
      <header class="decision-header glass-card">
        <div>
          <h1 class="decision-header__title">{{ title }}</h1>
          <div class="decision-breadcrumb">
            <span v-for="(item, index) in breadcrumb" :key="`${item}-${index}`">
              {{ item }}<span v-if="index < breadcrumb.length - 1"> / </span>
            </span>
          </div>
        </div>
        <div class="decision-header__tools">
          <el-input
            :model-value="keyword"
            placeholder="搜索指标、接口、主题词"
            clearable
            class="decision-search"
            @update:model-value="$emit('update:keyword', $event)"
          >
            <template #prefix>
              <el-icon><Search /></el-icon>
            </template>
          </el-input>
          <div class="decision-user-card">
            <div class="decision-user-card__meta">
              <span class="decision-user-card__name">管理员</span>
              <span class="decision-user-card__role">企业级决策驾驶舱</span>
            </div>
            <div class="decision-user-card__avatar">A</div>
          </div>
        </div>
      </header>
      <main class="decision-main__content">
        <slot />
      </main>
    </section>
  </div>
</template>

<script setup>
import { Search, DataBoard, Goods, ChatDotSquare, Histogram, Promotion, Setting } from "@element-plus/icons-vue";

defineProps({
  menus: { type: Array, default: () => [] },
  activeMenu: { type: String, required: true },
  title: { type: String, required: true },
  breadcrumb: { type: Array, default: () => [] },
  keyword: { type: String, default: "" },
});

defineEmits(["change", "update:keyword"]);

const iconMap = {
  DataBoard,
  Goods,
  ChatDotSquare,
  Histogram,
  Promotion,
  Setting,
};
</script>
