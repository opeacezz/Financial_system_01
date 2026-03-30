<template>
    <Wrapper :icon-src="img404" :title="$t('layout.pageNotFound')" sub-title="" />
</template>
<script>
import { defineComponent } from "vue";
import img404 from "../assets/404.png";
import Wrapper from "./components/Wrapper.vue";

export default defineComponent({
    name: "PageNotFound",
    components: {
        Wrapper,
    },
    setup() {
        return {
            img404,
        };
    },
});
</script>
