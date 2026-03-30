<template>
	<KBlock :bordered="true">
		<KFormGrid :maxColumns="2" :columnGap="32" :strictAutoFit="true">
			<el-form-item
				label="商品 ID\n"
				prop="itemId"
				data-grid-span="1"
				:rules="[required]"
			>
				<el-input :clearable="true" v-model="form.itemId"> </el-input>
			</el-form-item>
			<el-form-item
				label="用户 ID\n"
				prop="userId"
				data-grid-span="1"
				:rules="[required]"
			>
				<el-input :clearable="true" v-model="form.userId"> </el-input>
			</el-form-item>
			<el-form-item
				label="行为类型\n"
				prop="actionType"
				data-grid-span="1"
				:rules="[required]"
			>
				<el-input :clearable="true" v-model="form.actionType"> </el-input>
			</el-form-item>
			<el-form-item
				label="行为发生时间\n"
				prop="actionTime"
				data-grid-span="1"
				:rules="[required]"
			>
				<el-input :clearable="true" v-model="form.actionTime"> </el-input>
			</el-form-item>
			<el-form-item label="分区日期\n" prop="dt" data-grid-span="1">
				<el-date-picker :clearable="true" v-model="form.dt" type="date">
				</el-date-picker>
			</el-form-item>
		</KFormGrid>
	</KBlock>
</template>
<script setup>
import { ref, toRef, watchEffect } from "vue"
import {
	useDialogFormContext,
	required,
	email as mail,
	phone as phoneNumber,
	lengthValidate,
} from "@kesplus/kesplus"
defineOptions({
	typeMark: "Block",
})
const props = defineProps({
	id: { type: String },
})
const { form, submit, reset, fetchById } = useDialogFormContext()
form.odsUserActionLog ||= {}
</script>
