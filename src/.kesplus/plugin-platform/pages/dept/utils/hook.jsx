import { ElMessage, ElMessageBox } from 'element-plus'
import { ref } from 'vue'
import { usePageModel } from '@@/plugin-platform/utils/hooks'
import {
  addDialog,
  closeDialog,
} from '@@/plugin-platform/components/dialog/hook'
import { getSortChangeStr } from '@@/plugin-platform/utils/tools'
import { access } from '@kesplus/kesplus'
import FormComponent from "../form.vue"
import { deleteApi, enableApi, getDeptLazyTreeV2 } from './api'

export function usePagination(effect) {
  const pageModel = usePageModel({
    queryForm: {
      blurry: null,
      status: 1,
      simple: false,
      pid: 0,
      orderColumns: 'treeSort-asc',
    },
    pageSize: 10,
    effect,

    fetch: async (_pager) => {
      const callback = await getDeptLazyTreeV2({
        ...pageModel.queryForm,
        page: _pager.currentPage,
        size: _pager.pageSize,
      })
      return {
        totalElements: callback?.length,
        content:
          callback?.map((item) => {
            return {
              ...item,
              children: !!((item.children ?? item?.hasChildren)),
            }
          }) || [],
      }
    },
    hasPermission: () => access.hasAccess('dept:GET:system'),
  })

  const handelSortChange = ({ prop, order }) => {
    pageModel.queryForm.orderColumns = getSortChangeStr({ prop, order })
    pageModel.fetchData()
  }
  return {
    ...pageModel,
    handelSortChange,
  }
}

export function useTableColumns() {
  const columns = [
    // {
    //   label: "",
    //   type: "selection",
    //   showOverflowTooltip: false,
    // },
    // {
    //   label: "序号",
    //   type: "index",
    //   width: 60,
    //   showOverflowTooltip: false,
    // },
    // {
    //   label: "模块代码",
    //   prop: "moduleCode",
    //   align: "center",
    //   formatter: void 0,
    //   cellRenderer: void 0
    // },
    // {
    //   label: "部门",
    //   prop: "deptId",
    //   align: "center",
    //   formatter: void 0,
    //   cellRenderer: void 0
    // },
    // {
    //   label: "上级部门",
    //   prop: "pid",
    //   align: "center",
    //   formatter: void 0,
    //   cellRenderer: void 0
    // },
    {
      label: '名称',
      prop: 'name',
      align: 'left',
      formatter: void 0,
      cellRenderer: void 0,
      //   sortable: "custom",
    },
    {
      label: '编码',
      prop: 'code',
      align: 'center',
      formatter: void 0,
      cellRenderer: void 0,
      //   sortable: "custom",
    },
    {
      label: '类型',
      prop: 'deptType',
      align: 'center',
      formatter: (_, __, cell) => ['公司', '部门'].at(cell),
      //   sortable: "custom",
    },
    {
      label: '状态',
      prop: 'showSort',
      align: 'center',
      slot: 'status',
    },
    {
      label: '操作',
      width: 200,
      align: 'center',
      fixed: 'right',
      slot: 'operation',
    },
  ]
  return {
    columns,
    handleSelectionChange,
  }
  function handleSelectionChange(val) { }
}

export function handleEdit(editOptions) {
  const editRef = ref()
  const dialog = addDialog({
    title: `${editOptions.title}`,
    props: editOptions,
    width: '40%',
    closeOnClickModal: false,
    footerButtons: [
      {
        label: '重置',
        type: 'info',
        btnClick: () => editRef.value.reset(),
      },
      {
        label: '保存',
        type: 'primary',
        btnClick: async () => {
          await editRef.value.submit()
          editOptions.effect?.()
          closeDialog(dialog)
        },
      },
    ],
    contentRenderer: () => <FormComponent ref={editRef} />,
  })
}

export async function handleDelete(ids, effect) {
  const callback = await ElMessageBox.confirm('确认删除？', '删除', {
    'showCancelButton': true,
    'close-on-click-modal': false,
    'close-on-press-escape': false,
  })
  if (callback !== 'confirm')
    return
  const deleteId = Array.isArray(ids) ? ids.join(',') : ids
  await deleteApi({ id: deleteId })
  effect?.()
}

export async function handleToggleEnabled(row, effect) {
  const callback = await ElMessageBox.confirm(
    '确认'.concat(row.enabled === 1 ? '禁用' : '启用').concat('?'),
    '状态',
    {
      'showCancelButton': true,
      'close-on-click-modal': false,
      'close-on-press-escape': false,
    },
  )
  if (callback !== 'confirm')
    return
  const model = {
    id: row.id,
    enabled: row.enabled === 1 ? 0 : 1,
  }
  await enableApi(model).then(() => {
    ElMessage.success('操作成功')
    row.enabled = model.enabled
  })
}
