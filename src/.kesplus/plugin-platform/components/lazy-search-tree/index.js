import lazySearchTree from "./src/index.vue";
import { withInstall } from "element-plus/es/utils/vue/install.mjs";

/** 懒加载可搜索树组件 */
export const LazySearchTree = withInstall(lazySearchTree);

export default LazySearchTree;
