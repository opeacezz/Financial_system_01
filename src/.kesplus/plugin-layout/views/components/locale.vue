<template>
    <el-dropdown trigger="click" @command="handleCommand">
        <div
            class="flex flex-items-center flex-content-center h-5 w-10 cursor-pointer"
        >
            <i class="i-kp-language?mask ml-4" style="font-size: 20px" />
        </div>
        <template #dropdown>
            <el-dropdown-menu>
                <el-dropdown-item command="zh-CN"> 简体中文 </el-dropdown-item>
                <el-dropdown-item command="en-US"> English </el-dropdown-item>
            </el-dropdown-menu>
        </template>
    </el-dropdown>
</template>
<script setup>
import { locale } from "@kesplus/kesplus";
defineOptions({
    name: "ToggleLocale",
});
const handleCommand = (val) => {
    locale.setLocale({ locale: val });
};
</script>
