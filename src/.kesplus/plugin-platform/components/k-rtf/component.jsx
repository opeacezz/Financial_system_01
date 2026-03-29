import { defineComponent, shallowRef, computed, onBeforeMount } from "vue";
import { request } from "@kesplus/kesplus";

import "@wangeditor/editor/dist/css/style.css";
import { Editor, Toolbar } from "@wangeditor/editor-for-vue";
import { initialState } from "@@/initialState";
export default defineComponent(
  (props, { emit, expose }) => {
    const { id: appId, appCode, baseUrl } = initialState ?? {};
    const editorRef = shallowRef();
    function formatUrl(id) {
      if (!id) return "";
      if (id.startsWith("http:")) return id;
      if (/\//.test(id)) return id;
      return `${baseUrl}/file/download?fid=${id}&appId=${appId}&appCode=${appCode}`;
    }
    async function customUpload(file, cb) {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("filename", `${appCode}${Date.now()}-${file.name ?? ""}`);
      const res = await request.post("/file/upload", formData, {
        appPrefix: false,
        method: "post",
        headers: {
          "content-type": "multipart/form-data",
        },
      });
      const url = formatUrl(res.fId) ?? URL.createObjectURL(file);
      cb(url);
    }
    onBeforeMount(() => {
      editorRef.value?.destroy();
    });
    const modelValue = computed({
      get: () => {
        return props.modelValue;
      },
      set: (newValue) => {
        emit("update:modelValue", newValue);
      },
    });
    const toolbarConfig = computed(() =>
      Object.assign({}, props.toolbarConfig)
    );
    const editorConfig = computed(() =>
      Object.assign(
        {
          placeholder: props.placeholder ?? "请输入...",
          scroll: props.scroll ?? true,
          autoFocus: props.autoFocus,
          readOnly: props.disabled,
          MENU_CONF: {
            uploadImage: {
              customUpload,
            },
            uploadVideo: {
              customUpload,
            },
          },
        },
        props.editorConfig
      )
    );
    expose({
      editorRef: editorRef.value,
    });
    return () => {
      return (
        <div
          class="k-rtf"
          style={{
            border: "var(--el-border)",
            zIndex: "var(--el-index-normal)",
            width: "100%",
          }}
        >
          <Toolbar
            editor={editorRef.value}
            defaultConfig={toolbarConfig}
            more={props.more ?? "default"}
            style={{ borderBottom: "var(--el-border)" }}
          />

          <Editor
            style={{
              height: props.height ? props.height + "px" : "auto",
            }}
            modelValue={modelValue.value}
            defaultConfig={editorConfig.value}
            onUpdate:modelValue={(val) => (modelValue.value = val)}
            more={props.more ?? "default"}
            onOnCreated={(instance) => (editorRef.value = instance)}
          ></Editor>
        </div>
      );
    };
  },
  {
    props: [
      "modelValue",
      "placeholder",
      "disabled",
      "autoFocus",
      "scroll",
      "toolbarConfig",
      "editorConfig",
      "height",
    ],
    emit: ["update:modelValue"],
  }
);
