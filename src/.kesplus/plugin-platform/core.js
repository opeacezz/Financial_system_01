import KTable from "@@/plugin-platform/components/k-table/index.vue";
import KesplusTable from "@@/plugin-platform/components/table/table";
import { TableBar } from "@@/plugin-platform/components/table-bar";
import FloatTool from "@@/plugin-platform/components/float-tools/index.vue";
import numeral from "numeral";
import { useRenderIcon, LazySearchTree } from "@@/plugin-platform/components";
import {
  KQueryList,
  KQueryNav,
  KQueryAside,
  KQueryForm,
  KQueryTable,
} from "@@/plugin-platform/components/query-list";
import {
  KUserSelector,
  KDeptSelector,
} from "@@/plugin-platform/components/selector";

import Components from "@@/plugin-platform/components";
// import KQueryNavMobileFirst from "@@/plugin-platform/components/k-query-nav/index.vue";
// import KTableMobileFirst from "@@/plugin-platform/components/k-table/index.vue";
import KDialogForm from "@@/plugin-platform/components/k-dialog-form/index.vue";
import KDictSelect from "@@/plugin-platform/components/k-dict-select/index.vue";
import KUploadFile from "@@/plugin-platform/components/k-upload-file/index.vue";

export function useComponents(app) {
  app.use(Components);
  app.component("KLazySearchTree", LazySearchTree);
  app.component("KTable", KTable);
  app.component("KTableBar", TableBar);
  app.component("KQueryList", KQueryList);
  app.component("KQueryNav", KQueryNav);
  app.component("KQueryAside", KQueryAside);
  app.component("KQueryForm", KQueryForm);
  app.component("KQueryTable", KQueryTable);
  app.component("KDialogForm", KDialogForm);
  app.component("KDictSelect", KDictSelect);
  app.component("KUserSelector", KUserSelector);
  app.component("KDeptSelector", KDeptSelector);
  app.component("KFloatTool", FloatTool);
  app.component("KUploadFile", KUploadFile);
  //   app.component("KSubmit", submitComponent);
}

export function useMobileComponents(app) {
  // 重写上面的组件
  if (app.config.globalProperties["k-mode"] === "mobile") {
    // app.component("KQueryNav", KQueryNavMobileFirst);
    // app.component("KTable", KTableMobileFirst);
  }
}

export {
  KesplusTable,
  TableBar,
  KQueryList,
  KQueryNav,
  KQueryForm,
  useRenderIcon,
  KQueryTable,
  LazySearchTree,
  KUserSelector,
  KDeptSelector,
};
export {
  addDialog,
  closeDialog,
  closeAllDialog,
  useDialogContext,
} from "@@/plugin-platform/components/dialog/hook";

export { message, closeAllMessage } from "@@/plugin-platform/utils/message";

export {
  usePageModel,
  useSelect,
  useDialogForm,
  useDialogFormContext,
  useDialogSelectContext,
} from "@@/plugin-platform/utils/hooks";
export { getSortChangeStr } from "@@/plugin-platform/utils/tools";
export {
  required,
  phone,
  isPhone,
  email,
  lengthValidate,
} from "@@/plugin-platform/utils/validators";
export {
  getMentionIdFromInput,
  parseMentions,
  useMention,
} from "@@/plugin-platform/utils/mention";
export { numeral };
export { KFilePreviewer } from "@@/plugin-platform/components/k-upload-file/hooks.js";
export {
  destroyWatermark,
  createWatermark,
} from "@@/plugin-platform/utils/watermark.js";
