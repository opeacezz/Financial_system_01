<template>
  <KQueryList>
    <KQueryNav v-if="access.hasAccess('dictionary:GET:system')">
      <div class="h-full flex flex-col gap-2">
        <el-input
          placeholder="请输入字典名称"
          v-model="treeQueryForm.name"
          @clear="handleLoadTreeRoot"
          @keyup.enter="handleFilterTree"
        >
          <template #append>
            <el-button
              :icon="useRenderIcon('Search')"
              @click="handleFilterTree"
            />
          </template>
        </el-input>
        <div
          class="h-full flex-1"
          ref="queryNav"
        >
          <el-tree-v2
            :expand-on-click-node="false"
            default-expanded-keys="0"
            highlight-current
            :data="dictTreeData"
            ref="lazyTreeRef"
            placeholder="请输入字典名称"
            :props="treeProps"
            @node-click="handleNodeClick"
            @node-expand="handleNodeExpand"
            class="h-full"
            :height="height"
          >
            <template #default="{ node, data }">
              <ElSpace style="vertical-align: middle">
                <el-icon
                  color="var(--el-color-warning)"
                  v-if="data.hasChildren"
                >
                  <OfficeBuilding />
                </el-icon>
                <el-icon
                  color="var(--el-color-warning)"
                  v-else-if="data.val === 'loading'"
                >
                  <Loading />
                </el-icon>
                <el-icon
                  color="var(--el-color-warning)"
                  v-else
                >
                  <Memo />
                </el-icon>
                <span :title="data.shortName || data.name">
                  {{ data.shortName || data.name }}
                </span>
              </ElSpace>
            </template>
          </el-tree-v2>
        </div>
      </div>
    </KQueryNav>
    <KQueryForm>
      <el-form-item label="字典名称">
        <el-input
          v-model="queryForm.name"
          placeholder="请输入字典名称"
          clearable
        />
      </el-form-item>
      <el-form-item label="字典编码">
        <el-input
          v-model="queryForm.code"
          placeholder="请输入字典编码"
          clearable
        />
      </el-form-item>
      <el-form-item label="字典值">
        <el-input
          v-model="queryForm.val"
          placeholder="请输入字典值"
          clearable
        />
      </el-form-item>
    </KQueryForm>
    <KQueryTable>
      <KTableBar
        :title="tableTitle"
        :columns="columns"
        @refresh="fetchData"
      >
        <template #buttons>
          <el-button
            plain
            v-access="'dictionary:POST:system'"
            type="primary"
            :icon="useRenderIcon('Plus')"
            @click="
              () =>
                handleEdit({
                  title: '新增字典',
                  effect: handleAdd,
                  row: {
                    pid: queryForm.pid,
                    valType,
                  },
                })
            "
          >
            新增
          </el-button>
          <el-button
            v-access="'dictionary:import'"
            type="success"
            :icon="useRenderIcon('Download')"
            v-if="false"
            @click="downloadFile"
          >
            下载模板
          </el-button>
          <el-upload
            v-access="'dictionary:import'"
            :show-file-list="false"
            :http-request="doUpload"
            :on-success="uploadFileSuccess"
          >
            <el-button
              v-if="false"
              :icon="useRenderIcon('Upload')"
              type="warning"
              >导入Excel</el-button
            >
          </el-upload>
        </template>
        <template #default="{ size, dynamicColumns }">
          <k-table
            border
            row-key="id"
            align-whole="center"
            show-overflow-tooltip
            table-layout="auto"
            :loading="loading"
            :size="size"
            height="100%"
            :data="listData"
            :columns="dynamicColumns"
            :pagination="pagination"
            :pagination-small="size === 'small' ? true : false"
            @selection-change="handleSelectionChange"
            @page-size-change="handlePageSizeChange"
            @page-current-change="handleCurrentPageChange"
            @sort-change="handelSortChange"
          >
            <template #enabled="{ row }">
              <el-switch
                :disabled="!access.hasAccess('dictionary:PUT:system')"
                :model-value="row.enabled == 1"
                @update:model-value="() => handleToggleEnabled(row, fetchData)"
              />
            </template>
            <template #operation2="{ row }">
              <el-button
                v-access="'dictionary:PUT:system'"
                class="reset-margin"
                link
                type="primary"
                :size="size"
                :icon="useRenderIcon('EditPen')"
                @click="
                  () =>
                    handleEdit({
                      id: row.id,
                      title: '修改字典',
                      row,
                      effect: handleAdd,
                    })
                "
              >
                编辑
              </el-button>
              <el-button
                v-access="'dictionary:DELETE:system'"
                class="reset-margin"
                link
                type="danger"
                :size="size"
                :icon="useRenderIcon('Delete')"
                @click="() => handleDelete(row.id, handleAdd)"
              >
                删除
              </el-button>
            </template>
          </k-table>
        </template>
      </KTableBar>
    </KQueryTable>
  </KQueryList>
</template>

<script setup>
import {
  nextTick,
  onBeforeMount,
  onMounted,
  ref,
  useTemplateRef,
  watch,
} from "vue";
import { useRenderIcon, access } from "@kesplus/kesplus";
import {
  useTableColumns,
  usePagination,
  handleEdit,
  handleDelete,
  handleToggleEnabled,
} from "./utils/hook";
import { useElementSize } from "@vueuse/core";
import { download } from "@@/plugin-platform/utils/tools";
import { queryDictTree, importDic, downloadTemplate } from "./utils/api";
import { ElMessageBox } from "element-plus";

defineOptions({ name: "PlatformDict" });

const lazyTreeRef = ref();
const { columns, handleSelectionChange } = useTableColumns();
const {
  queryForm,
  loading,
  listData,
  pagination,
  handlePageSizeChange,
  handleCurrentPageChange,
  handelSortChange,
  fetchData,
} = usePagination();
access.hasAccess("dictionary:GET:system") && fetchData();
const queryNavRef = useTemplateRef("queryNav");
const downloadFile = async () => {
  const res = await downloadTemplate();
  if (res) {
    download(res, "excel", "字典配置模板.xlsx");
  }
};
const { height } = useElementSize(queryNavRef);
const doUpload = (options) => {
  return importDic(options.file);
};
const uploadFileSuccess = (res) => {
  let errMes = "";
  if (res && res.errorMessage.length > 0) {
    errMes = res.errorMessage.join("<br />");
  }
  const message = `导入数据数量：成功${res.successCount}、失败${res.failCount}`;
  if (res.failCount > 0 && errMes) {
    ElMessageBox.alert(errMes, "导入错误", {
      type: "error",
      confirmButtonText: "确定",
      dangerouslyUseHTMLString: true,
    });
  } else {
    ElMessageBox.alert(message, "导入成功", {
      confirmButtonText: "确定",
    });
  }
  fetchData();
};

// 字典树相关配置及逻辑
const treeProps = {
  value: "id",
  children: "children",
  label: "name",
};

const treeQueryForm = reactive({
  name: null,
});

const dictTreeData = reactive([]);

async function queryDictTreeProxy(params) {
  const data = await queryDictTree(params);
  return (
    data?.map((e) => {
      return new Proxy(e, {
        get(target, key, receiver) {
          if (key === "children" && target.hasChildren && !target.children) {
            return [
              {
                hasChildren: false,
                name: "加载中",
                val: "loading",
                id: "loading",
              },
            ];
          }
          return Reflect.get(target, key, receiver);
        },
        set(...args) {
          return Reflect.set(...args);
        },
      });
    }) ?? []
  );
}

onBeforeMount(handleLoadTreeRoot);

async function handleNodeExpand(_, node) {
  const {
    level,
    data: { id, hasChildren, children: _children },
    data,
  } = node;
  if (level < 2 && _children?.length) return;
  if (treeQueryForm.name) return;
  data.children = await queryDictTreeProxy({ pid: id });
  lazyTreeRef.value.setData(dictTreeData);
}

async function handleLoadTreeRoot() {
  let data = await queryDictTreeProxy({ pid: 0 });
  data ??= [];
  data.forEach((item) => {
    item.children = item.children.map((dict) => {
      return new Proxy(dict, {
        get(target, key, receiver) {
          if (key === "children" && target.hasChildren && !target.children) {
            return [
              {
                hasChildren: false,
                name: "加载中",
                val: "loading",
                id: "loading",
              },
            ];
          }
          return Reflect.get(target, key, receiver);
        },
        set(...args) {
          return Reflect.set(...args);
        },
      });
    });
  });
  dictTreeData.length = 0;
  dictTreeData.push(...data);
  lazyTreeRef.value.setData(dictTreeData);
  nextTick(() => {
    // 展开所有层级
    function collapseNodeDeep(data) {
      data.children?.forEach(collapseNodeDeep);
      const node = lazyTreeRef.value.getNode(data);
      node && lazyTreeRef.value.collapseNode(node);
    }
    data.forEach((e) => e.children.forEach(collapseNodeDeep));
  });
}
async function handleFilterTree() {
  if (!treeQueryForm.name) {
    return handleLoadTreeRoot();
  }
  dictTreeData.length = 0;
  let data = await queryDictTree({
    name: treeQueryForm.name,
  });
  data ??= [];
  dictTreeData.push(...data);
  lazyTreeRef.value.setData(dictTreeData);

  nextTick(() => {
    // 展开所有层级
    function expandDeep(data) {
      data.children?.forEach(expandDeep);
      const node = lazyTreeRef.value.getNode(data);
      node && lazyTreeRef.value.expandNode(node);
    }
    data.forEach(expandDeep);
  });
}

const tableTitle = ref("字典");
const valType = ref("varchar");
const handleNodeClick = (node) => {
  queryForm.pid = Number(node.id) !== 0 ? node.id : void 0;
  tableTitle.value = node.name;
  valType.value = node.valType ?? "varchar";
  fetchData();
};

const needRefresh = ref(false);
const handleAdd = async () => {
  needRefresh.value = true;
  await fetchData();
  needRefresh.value = false;
};
</script>
