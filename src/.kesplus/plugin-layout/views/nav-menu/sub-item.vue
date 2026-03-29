<template>
  <template v-for="val in chils">
    <div :title="val.name">
      <el-sub-menu
        v-if="
          (val.children && val.children.length > 0) || val.objType === 'dir'
        "
        :key="val.id"
        :index="val.url?.toLocaleLowerCase() || val.id"
      >
        <template #title>
          <el-icon>
            <component :is="val.icon ?? 'Folder'"></component>
          </el-icon>
          <span title>{{ val.name }}</span>
        </template>
        <sub-item :chil="val.children" />
      </el-sub-menu>

      <template v-else>
        <el-menu-item
          :key="val.url?.toLocaleLowerCase()"
          :index="val.url?.toLocaleLowerCase() || val.id"
          @click.capture="
            (e) => {
              if (!val.isLink || (val.isLink && val.isIframe)) {
              } else {
                handleOpenLink(val.url);
                e.preventDefault();
                e.stopPropagation();
              }
            }
          "
        >
          <template v-if="!val.isLink || (val.isLink && val.isIframe)">
            <el-icon>
              <component :is="val.icon ?? 'Folder'"></component>
            </el-icon>
            <span>{{ val.name }}</span>
          </template>

          <template v-else>
            <el-icon>
              <component :is="val.icon"></component>
            </el-icon>
            <a class="w100">
              {{ val.name }}
              <el-icon
                :size="14"
                title="外链"
              >
                <component is="Link"></component>
              </el-icon>
            </a>
          </template>
        </el-menu-item>
      </template>
    </div>
  </template>
</template>

<script setup name="navMenuSubItem">
import { computed } from "vue";
// 定义父组件传过来的值
const props = defineProps({
  // 菜单列表
  chil: {
    type: Array,
    default: () => [],
  },
});

// 获取父级菜单数据
const chils = computed(() => {
  return props.chil;
});
// 打开外部链接

const handleOpenLink = (url) => {
  window.open(url, "__blank");
};
</script>
