import { useProvideProcessStore } from "@kesplus/workflow/store";
import isEmpty from "lodash-es/isEmpty";
//@ts-ignore
import { request } from "@kesplus/kesplus";
import {
  onUnmounted,
  unref,
  renderSlot,
  useSlots,
  onBeforeMount,
  defineComponent,
} from "vue";
let interceptorId;

export const WorkflowContext = defineComponent(
  (props) => {
    // @ts-ignore
    // eslint-disable-next-line prettier/prettier
    const { workflowInit, loading } = useProvideProcessStore({ ...unref(props) });
    onBeforeMount(() => {
      if (isEmpty(props.formCode)) {
        loading.value = false;
        return;
      }
      interceptorId = request.interceptors.request.use((cfg) => {
        cfg.headers["taskId"] = props.taskId || props.doneTaskId;
        cfg.headers["taskType"] = props.taskType;
        return cfg;
      });
      if (isEmpty(props.bizId)) {
        workflowInit();
        return;
      }
      if (isEmpty(props.processId)) {
        // loading.value = false;
        if (!/^[0-9a-f]{32}$/i.test(props.bizId)) {
          loading.value = false;
        }
        return;
      }
      workflowInit();
    });

    onUnmounted(() => {
      if (!interceptorId) {
        return;
      }
      request.interceptors.request.eject(interceptorId);
    });
    return () => {
      return renderSlot(useSlots(), "default");
    };
  },
  {
    props: {
      formCode: { type: String },
      bizId: { type: String },
      processId: { type: String },
      readPretty: { type: Boolean },
      disabled: { type: Boolean },
      taskId: { type: String },
      pendingId: { type: String },
      pendingType: { type: Number },
      operationId: { type: String },
      taskOpId: { type: String },
      notUse: { type: Boolean },
      taskType: { type: Number },
      listId: { type: String },
      doneTaskId: { type: String },
      queryTitle: { type: String },
      onSuccess: { type: Function, default: () => void 0 },
    },
  }
);
