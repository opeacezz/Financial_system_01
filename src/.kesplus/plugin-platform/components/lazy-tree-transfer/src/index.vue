<template>
  <el-dialog
    v-model="visible"
    class="k-composite-panel"
    width="40%"
    :z-index="2200"
    :close-on-click-modal="false"
    v-bind="props.dialogProps"
    @closed="doClose"
  >
    <div class="treeTransfer">
      <div class="leftTree">
        <div class="treeTit">
          <slot name="leftTitleArea" :tree-checked="treeChecked">
            <el-row justify="space-between" align="middle">
              <el-col :span="12"> 待选数据 </el-col>
              <el-col :span="6">
                <el-text type="info">
                  {{ treeChecked }}项{{
                    props.multiple ? "（多选）" : "（单选）"
                  }}
                </el-text>
              </el-col>
            </el-row>
          </slot>
        </div>
        <div class="list">
          <el-scrollbar>
            <el-row class="search-input">
              <el-input
                v-model="treeValue"
                clearable
                :placeholder="props.placeholder"
                @clear="clearInput"
                @keyup.enter="handleFilterTree"
              >
                <template #append>
                  <el-button
                    :icon="useRenderIcon(Search)"
                    @click="handleFilterTree"
                  />
                </template>
              </el-input>
            </el-row>
            <el-tree
              ref="treeRef"
              v-bind="props.treeProps"
              lazy
              :load="loadNode"
              :data="isSearch ? searchData : treeData"
              :props="props.treeProp"
              value-key="id"
              node-key="id"
              highlight-current
              :show-checkbox="true"
              @check-change="handleTreeCheck"
              @check="handleCheck"
            >
              <template #default="scope">
                <slot name="treeLabel" :tree-node="scope.node">
                  <span>{{ scope.node.label }}</span>
                </slot>
              </template>
            </el-tree>
          </el-scrollbar>
        </div>
      </div>
      <slot name="centerButtonArea" :to-left="toLeft" :to-right="toRight">
        <div class="btnDiv">
          <div class="mg10">
            <el-button
              type="primary"
              :icon="useRenderIcon(ArrowRight)"
              circle
              :disabled="disableRightBtn"
              @click="toRight"
            />
          </div>
          <div class="mg10">
            <el-button
              type="primary"
              :icon="useRenderIcon(ArrowLeft)"
              circle
              :disabled="disableLeftBtn"
              @click="toLeft"
            />
          </div>
        </div>
      </slot>
      <div class="rightTree">
        <div class="treeTit">
          <slot
            name="rightTitleArea"
            :to-data="toData"
            :model-group="modelGroup"
          >
            <el-row justify="space-between" align="middle">
              <el-col :span="12">
                <el-checkbox
                  :disabled="toData.length === 0"
                  :model-value="
                    modelGroup.length === toData.length && toData.length !== 0
                  "
                  @update:model-value="
                    (value) => {
                      value
                        ? (modelGroup = toData.map((item) => item.id))
                        : (modelGroup = []);
                    }
                  "
                />
                已选数据
              </el-col>
              <el-col :span="4">
                <el-text type="info">{{ toData.length }}项</el-text>
              </el-col>
            </el-row>
          </slot>
        </div>
        <div class="list">
          <slot name="rightChecked" :model-group="modelGroup" :to-data="toData">
            <el-scrollbar>
              <el-checkbox-group v-model="modelGroup">
                <el-row
                  v-for="(item, index) in toData"
                  :key="index"
                  align="middle"
                  justify="space-between"
                >
                  <el-col>
                    <el-checkbox :label="item.id" :value="item.id">
                      <el-space>
                        <el-text>{{ item.name }}</el-text>
                      </el-space>
                    </el-checkbox>
                  </el-col>
                </el-row>
              </el-checkbox-group>
            </el-scrollbar>
          </slot>
        </div>
      </div>
    </div>

    <template #footer>
      <slot name="footerArea">
        <span class="dialog-footer">
          <el-button @click="doClose">取消</el-button>
          <el-button type="primary" @click="doClose">确认</el-button>
        </span>
      </slot>
    </template>
  </el-dialog>
</template>
<script setup>
import { ref, watch, computed, nextTick } from "vue";
import { useRenderIcon } from "@/components/Icon/src/hooks";
import { Search, ArrowLeft, ArrowRight } from "@element-plus/icons-vue";
import { cloneDeep } from "lodash-es";

const props = withDefaults(
  defineProps({
    modelValue: Array,
    "modelValue:dialog": Boolean,
    placeholder: String,
    multiple: Boolean,
    treeProp: Object,
  }),
  {
    modelValue: () => [],
    "modelValue:dialog": () => false,
    placeholder: () => "",
    multiple: () => false,
    treeProp: () => {
      return { label: "name" };
    },
  }
);
const visible = ref(false);
watch(
  () => props["modelValue:dialog"],
  () => {
    visible.value = props["modelValue:dialog"];
  },
  { immediate: true }
);

const emits = defineEmits(["checkVal", "update:modelValue:dialog"]);

const doClose = () => {
  emits("update:modelValue:dialog", false);
};

const treeRef = ref();
const treeValue = ref("");
const treeData = ref([]);
const loading = ref(false);

/* 穿梭框逻辑 */
// 右侧数据
const toData = ref([]);
const modelGroup = ref([]);
const treeChecked = ref(0);
const disableLeftBtn = computed(() => {
  return modelGroup.value.length === 0;
});
const disableRightBtn = ref(true);
watch(
  () => props.modelValue,
  () => {
    if (props.modelValue?.length > 0) {
      toData.value = cloneDeep(props.modelValue);
      disableRightBtn.value = false;
    }
  },
  {
    immediate: true,
  }
);
const setCheckedData = () => {
  nextTick(() => {
    treeRef.value.setCheckedKeys(
      toData.value.map((item) => item.id),
      true
    );
  });
};
const handleTreeCheck = () => {
  treeChecked.value = treeRef.value.getCheckedNodes().length;
  disableRightBtn.value = treeChecked.value === 0;
};

const handleCheck = (node) => {
  // 控制单选
  if (!props.multiple) treeRef.value.setCheckedKeys([node.id]);
};
// 去右边
const toRight = () => {
  modelGroup.value = [];
  if (treeRef.value.getCheckedNodes().length === 0) return;
  const checkedNodes = treeRef.value.getCheckedNodes();
  if (props.multiple) {
    const filterDt =
      toData.value.length > 0
        ? checkedNodes?.filter(
            (dt) => !toData.value.some((td) => td.id === dt.id)
          )
        : checkedNodes;
    const newArr = Array.from(new Set(toData.value.concat(filterDt)));
    toData.value = newArr;
  } else {
    toData.value = checkedNodes;
  }
  checkVal();
};
// 去左边
const toLeft = () => {
  if (modelGroup.value.length === 0) return;
  for (let i = 0; i < toData.value.length; i++) {
    if (modelGroup.value.includes(toData.value[i].id)) {
      treeRef.value.setChecked(toData.value[i].id, false);
      toData.value.splice(i, 1);
      i -= 1;
    }
  }
  checkVal();
};
// 返回父组件
const checkVal = () => {
  emits("checkVal", toData.value);
};
/* 穿梭框逻辑 */

// 初始化树
const initTree = () => {
  loading.value = true;
  const lazyMethod = props.lazyTreeRequestMethod;
  lazyMethod("0").then((res) => {
    loading.value = false;
    treeData.value = res ?? [];
    setCheckedData();
  });
};

const loadNode = (node, resolve) => {
  if (node && node.level === 0) {
    getDeptData(0, resolve);
  } else {
    getDeptData(node, resolve);
  }
};

const getDeptData = (node, resolve) => {
  props.lazyTreeRequestMethod(node === 0 ? "0" : node.data.id).then((res) => {
    const data = res ?? [];
    setCheckedData();
    return resolve(data);
  });
};

// 搜索树
const isSearch = ref(false);
const searchData = ref([]); // 搜索返回的数据
const handleFilterTree = async () => {
  loading.value = true;
  await props
    .searchRequestMethod(treeValue.value)
    .then((res) => {
      isSearch.value = true;
      searchData.value = res ?? [];
    })
    .finally(() => {
      loading.value = false;
    });
};
// 清除input
const clearInput = async () => {
  isSearch.value = false;
  initTree();
};
const refreshTree = () => {
  initTree();
};
watch(
  () => treeValue.value,
  () => {
    if (!treeValue.value) {
      clearInput();
    }
  }
);
const getTreeRef = () => {
  return treeRef.value;
};
defineExpose({ getTreeRef, refreshTree });
</script>

<style scoped lang="scss">
:deep(.el-button) {
  .el-icon {
    pointer-events: none;
  }
}
.treeTransfer {
  display: flex;
  justify-content: space-between;

  .mg10 {
    margin: 10px;
  }

  .leftTree,
  .rightTree {
    flex-grow: 1;
    width: calc((100% - 60px) / 2);
    border: 1px solid #ddd;
    border-radius: 4px;
    overflow: hidden;

    .treeTit {
      line-height: 32px;
      color: rgba(0, 0, 0, 0.85);
      background: #e3e7ee;
      padding-left: 20px;
    }

    .list {
      padding: 20px;
      height: 300px;
    }
  }

  .btnDiv {
    width: 60px;
    flex-shrink: 0;
    display: flex;
    flex-direction: column;
    justify-content: center;
  }
}
.search-input {
  margin-bottom: 12px;
}

.custom-tree {
  :deep(.el-tree-node__content) {
    display: block;
    width: 100%;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
}
</style>
