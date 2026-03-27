<template>
	<KDialogForm>
		<el-form
			ref="formRef"
			:model="form"
			labelPosition="right"
			label-width="120"
		>
			<KPage min-height="100" :no-padding="true">
				<KSection>
					<TOdsUserActionLogComponent :span="12"> </TOdsUserActionLogComponent>
				</KSection>
			</KPage>
		</el-form>
	</KDialogForm>
</template>
<script setup>
import { ref, toRef } from "vue"
import { useDialogForm, message, useDialogContext } from "@kesplus/kesplus"
import { addApi, updateApi, detailApi } from "./utils/t-ods-user-action-log-api"
import TOdsUserActionLogComponent from "./components/t-ods-user-action-log.vue"
defineOptions({
	inheritAttrs: false,
})
const props = defineProps({
	id: { type: String },
	readPretty: { type: Boolean },
	row: { type: Object, default: () => ({}) },
})

const formRef = ref()
const { form, reset, submit, closeDialog } = useDialogForm({
	id: toRef(props, "id"),
	formRef,
	default: Object.assign(
		{
			itemId: "",
			userId: "",
			actionType: "",
			actionTime: "",
			dt: "",
		},
		{ ...props.row },
	),
	fetchById: async (id) => {
		return await detailApi({ id })
	},
	save: async (model) => {
		const res = model.id ? await updateApi(model) : await addApi(model)
		Object.assign(form, res)
		message(model.id ? "更新成功" : "新增成功", { type: "success" })
		await closeDialog()

		return res
	},
})
defineExpose({ submit, reset, closeDialog })
</script>
<style lang="scss" scoped>
:deep(.k-design-block) {
	--page-block-corner: 2px;
}
:deep(.k-design-page-main > .kingbase-design-form-grid) {
	row-gap: 8px !important;
}
:deep(.k-design-text-h6) {
	font-weight: 600;
}
/**
:deep(.el-form-item__label) {
display: inline-block;
text-align: justify;
text-align-last: justify;
}
:deep(.el-form-item.is-required .el-form-item__label::after) {
position: absolute;
}*/
</style>
