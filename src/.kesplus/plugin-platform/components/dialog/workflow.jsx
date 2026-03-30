import { computed, defineComponent, ref, unref } from "vue";
import { createInjectionState } from "@vueuse/core";
import { useRoute } from "@kesplus/kesplus";
import { UseProcessProvider, useProvideProcessStore } from "@kesplus/workflow";

const FormContextKey = Symbol.for("k-dialog-form");
const [useWorkFlowFormProvider] = createInjectionState(
  (options) => {
    const model = { loading: ref(false) };
    const route = useRoute();
    function useField(path) {
      const {
        isPropertyDisabled,
        isPropertyShow,
        isPropertyRequired,
        formRules,
      } = model;
      return {
        path,
        readPretty: computed(() => unref(options.readPretty)),
        required: computed(() => isPropertyRequired?.(path)),
        hidden: computed(() => isPropertyShow?.(path) === false),
        readonly: computed(() => null),
        disabled: computed(() => isPropertyDisabled?.(path)),
        rules: computed(() => {
          return (
            formRules?.[path]
            ?? (isPropertyRequired?.(path)
              ? [{ required: true, message: "必填" }]
              : [])
          );
        }),
      };
    }
    const formReadOnlyRef = computed(() => {
      const { formReadOnly, status } = model;
      if (status === void 0) {
        return false;
      }
      // eslint-disable-next-line eqeqeq
      return Boolean(formReadOnly || status == 1);
    });

    if (unref(options.formCode)) {
      const { path: baseUrl, meta: { workflow: routeQuery = {} } = {} }
        = route ?? {};
      delete route.meta.workflow;
      const processModel = useProvideProcessStore({
        notUse: options.notUse,
        disabled: options.disabled,
        routeQuery: Object.assign(
          {
            biz_id: options.id || options.row?.id || options.props?.id,
            process_id:
              options.processId
              || options.row?.processId
              || options.props?.row?.processId,
          },
          routeQuery,
        ),
        formOptions: {
          baseUrl,
          formCode: options.formCode,
        },
      });
      Object.assign(model, processModel);
      if (processModel.bizId && processModel.processId) {
        processModel.workflowInit();
      }
      if (!processModel.bizId) {
        processModel.workflowInit();
      }
    }

    return {
      loading: computed(() => unref(model.loading)),
      formReadOnlyRef,
      useField,
      model,
      processIdRef: computed(() => model.workflow.processId),
    };
  },
  { injectionKey: FormContextKey },
);

export default defineComponent(
  (props, { attrs, slots }) => {
    useWorkFlowFormProvider({
      ...attrs,
      ...props,
    });
    return () => {
      return <UseProcessProvider>{slots.default()}</UseProcessProvider>;
    };
  },
  {
    props: {
      formCode: { type: String, required: true },
      notUse: { type: Boolean, default: false },
      readPretty: { type: Boolean, default: false },
      processId: { type: String, required: false },
    },
  },
);

export { useWorkFlowFormProvider };
