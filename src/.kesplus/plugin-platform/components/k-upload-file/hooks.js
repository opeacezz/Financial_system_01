/* eslint-disable vue/one-component-per-file */
// import { KFilePreview } from "@kesplus/design-components/lib/materials";
import { getCurrentInstance, createApp, h, defineComponent } from "vue";
import { ElButton } from "element-plus";
import { request } from "@kesplus/kesplus";
import { kDebounce } from "@@/plugin-platform/utils/tools";
import { isArray, isEmpty } from "lodash-es";

export const KFilePreviewer = defineComponent({
  props: {
    fId: { type: String, required: true },
    fileName: { type: String, required: true },
  },
  setup(props, { slots }) {
    const container = document.createElement("div");
    const instance = getCurrentInstance();
    const appContext = instance.root.appContext;
    const handlerPreview = () => {
      const app = createApp("div", {
        fid: props.fId,
        fileName: props.fileName,
        dialogVisible: true,
        onClose: () => {
          app.unmount();
          container.remove();
        },
      });
      Object.assign(app._context, {
        components: appContext.components,
        provides: appContext.provides,
        config: appContext.config,
      });
      instance.proxy.$el.appendChild(container);
      app.mount(container);
    };

    return () =>
      h(
        ElButton,
        {
          link: true,
          type: "primary",
          onClick: handlerPreview,
        },
        slots?.default?.() ?? props.fileName
      );
  },
});

const fileStore = new Map();
const pendingId = [];

function fileLoader() {
  if (isEmpty(pendingId)) {
    return Promise.resolve([]);
  }
  return request.get("/kesplus/app/file/getByIds", {
    params: { ids: pendingId.join(",") },
  });
}

const queryFile = kDebounce(fileLoader, 100);

export function mergeFileRequest(id) {
  if (isEmpty(id)) {
    return Promise.resolve([]);
  }
  let ids = [];
  if (typeof id === "string") {
    ids = ids.concat(id.split(","));
  }
  ids.forEach((fId) => {
    // 如果没有加载追加进入待请求
    if (!pendingId.includes(fId)) {
      pendingId.push(fId);
    }
  });

  return queryFile()
    .then((data) => {
      if (isEmpty(data)) {
        return [];
      }
      data.forEach((file) => {
        fileStore.set(file.fId, file);
      });
      return ids.map((fId) => ({ ...fileStore.get(fId) }));
    })
    .finally(() => {
      fileStore.clear();
    });
}
