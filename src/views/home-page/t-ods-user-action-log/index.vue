<template>
	<KQueryList>
		<KQueryTable>
			<KTableBar title="用户行为日志表" :columns="columns" @refresh="fetchData">
				<template #buttons>
					<el-button
						plain
						v-access="'homePage:tOdsUserActionLog:add'"
						type="primary"
						:icon="useRenderIcon('Plus')"
						@click="
							() =>
								handleEdit({ title: '新增用户行为日志表', effect: fetchData })
						"
					>
						新增
					</el-button>
				</template>
				<template #default="{ size, dynamicColumns }">
					<KTable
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
						:paginationSmall="size === 'small' ? true : false"
						@sort-change="handelSortChange"
						@page-size-change="handlePageSizeChange"
						@page-current-change="handleCurrentPageChange"
						@row-click="(...v) => $emit('rowClick', ...v)"
					>
						<template #operation="{ row }">
							<el-button
								v-access="'homePage:tOdsUserActionLog:edit'"
								class="!m-0"
								link
								type="primary"
								:size="size"
								:icon="useRenderIcon('EditPen')"
								@click="
									() =>
										handleEdit({
											id: row.id,
											title: '编辑用户行为日志表',
											row,

											effect: fetchData,
										})
								"
							>
								编辑
							</el-button>
							<el-button
								v-access="'homePage:tOdsUserActionLog:del'"
								class="!m-0"
								link
								type="danger"
								:size="size"
								:icon="useRenderIcon('Delete')"
								@click="() => handleDelete(row.id, fetchData)"
							>
								删除
							</el-button>
						</template>
					</KTable>
				</template>
			</KTableBar>
		</KQueryTable>
	</KQueryList>
</template>
<script setup>
import { onBeforeMount, inject } from "vue"
import {
	defineRouteMeta,
	usePageModel,
	getSortChangeStr,
	numeral,
	KFilePreviewer,
} from "@kesplus/kesplus"
import { deleteApi, pageApi } from "./utils/t-ods-user-action-log-api"
import { handleEdit, handleView, handleDelete } from "./utils/hooks"
import dayjs from "dayjs"
defineOptions({
	handleEdit,
	handleView,
})
defineRouteMeta({
	title: "用户行为日志表",
})
const {
	queryForm,
	resetForm,
	loading,
	listData,
	pagination,
	handlePageSizeChange,
	handleCurrentPageChange,
	fetchData,
} = usePageModel({
	queryForm: {
		orderColumns: "",
	},
	pageSize: 10,
	fetch: async (_pager) => {
		const res = await pageApi({
			...queryForm,
			pageIndex: _pager.currentPage,
			pageSize: _pager.pageSize,
		})
		return {
			totalElements: res?.totalElements ?? 0,
			content: res?.content || [],
		}
	},
	hasPermission: () => access.hasAccess("homePage:tOdsUserActionLog:detail"),
})
const columns = [
	//  {
	//    label: "",
	//    type: "selection",
	//    align: "center",
	//    width: "28px",
	//    showOverflowTooltip: false,
	//  },
	//   {
	//     label: "序号",
	//     type: "index",
	//     width: 60,
	//   },

	{
		label: "item_id",
		prop: "itemId",
		align: "center",
		"min-width": "150px",
		sortable: "custom",
	},
	{
		label: "user_id",
		prop: "userId",
		align: "center",
		"min-width": "150px",
		sortable: "custom",
	},
	{
		label: "action_type",
		prop: "actionType",
		align: "center",
		"min-width": "150px",
		sortable: "custom",
	},
	{
		label: "action_time",
		prop: "actionTime",
		align: "center",
		"min-width": "150px",
		sortable: "custom",
		formatter: (row, column, cellValue, index) => {
			return cellValue ? dayjs(cellValue).format("YYYY-MM-DD HH:mm:ss") : "-"
		},
	},
	{
		label: "dt",
		prop: "dt",
		align: "center",
		"min-width": "150px",
		sortable: "custom",
		formatter: (row, column, cellValue, index) => {
			return cellValue ? dayjs(cellValue).format("YYYY-MM-DD") : "-"
		},
	},
	{
		label: "操作",
		width: 230,
		align: "center",
		fixed: "right",
		slot: "operation",
		showOverflowTooltip: false,
	},
].filter(Boolean)
const handelSortChange = ({ prop, order }) => {
	queryForm.orderColumns = getSortChangeStr({ prop, order })
	fetchData()
}
onBeforeMount(fetchData)
</script>
