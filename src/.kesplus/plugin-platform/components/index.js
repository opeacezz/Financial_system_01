import { useRenderIcon } from "./icon/hook";
import { LazySearchTree } from "./lazy-search-tree";
import Feedback from "./feedback/index.vue";
export { useRenderIcon, LazySearchTree, Feedback };

import {
  AppContextKey,
  RequestContextKey,
} from "@kesplus/design-components/lib/stories/hooks";
import {
  KPicker,
  KChart,
  KUpload,
  KImageUpload,
  KFormGridColumn,
  KFormGrid,
} from "@kesplus/design-components/lib/materials";
import { install as kDesign } from "@kesplus/design-components/lib/stories/materials/layout/pro-layout";
import "@kesplus/design-components/lib/style.css";
import { initialState } from "@@/initialState";
import { request } from "@kesplus/kesplus";
import { debounce } from "lodash-es";
// import KFormInput from "./k-form-input/index.vue";
import KIcon from "./k-icon/index.vue";
import KRtf from "./k-rtf/index.vue";
import { KBusinessLog } from "./k-business-log";
import { defineComponent, renderSlot } from "vue";
export default {
  /**
   *
   * @param {import('vue').App} app
   */
  install: (app) => {
    // 如果是组件就注册组件, 如果是lib则注册lib
    // Object.keys(Components)
    //   .filter((key) => {
    //     const isLib = !!Components[key].install;
    //     if (isLib) app.use(Components[key]);
    //     return !isLib;
    //   })
    //   .forEach((name) => {
    //     app.component(name, Components[name]);
    //   });
    app.use(kDesign);
    app.component("KPicker", KPicker);
    app.component("KChart", KChart);
    app.component("KUpload", KUpload);
    app.component("KImageUpload", KImageUpload);
    app.component("KFormGrid", KFormGrid);
    app.component("KFormGridColumn", KFormGridColumn);
    app.component("KIcon", KIcon);
    app.component("KRtf", KRtf);
    app.component("KBusinessLog", KBusinessLog);
    app.provide(RequestContextKey, request);

    app.provide(
      AppContextKey,
      new Proxy(
        {},
        {
          get(target, prop) {
            // @ts-ignore
            return initialState[prop];
          },
        }
      )
    );
  },
};
