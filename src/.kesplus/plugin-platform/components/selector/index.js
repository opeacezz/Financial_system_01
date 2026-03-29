import userSelector from "./src/user-selector.vue";
import deptSelector from "./src/dept-selector.vue";
import { withInstall } from "element-plus/es/utils/vue/install.mjs";

export const KUserSelector = withInstall(userSelector);
export const KDeptSelector = withInstall(deptSelector);
export default { KUserSelector, KDeptSelector };
