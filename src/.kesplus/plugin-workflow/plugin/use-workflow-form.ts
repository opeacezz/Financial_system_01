import { computed, unref } from "vue";
import { createInjectionState } from "@vueuse/core";

export const FormContextKey = Symbol.for("k-dialog-form");

export function workflowElementPlusPolyfile(
  options: { readPretty: boolean },
  processStore: any
) {
  if (!processStore) {
    return;
  }
  const { isPropertyDisabled, isPropertyShow, isPropertyRequired } =
    processStore;
  function useFiled(path) {
    return {
      path,
      readPretty: computed(() => unref(options.readPretty)),
      required: computed(() => isPropertyRequired?.(path)),
      hidden: computed(() => isPropertyShow?.(path) === false),
      readonly: computed(() => null),
      disabled: computed(() => isPropertyDisabled?.(path)),
      rules: computed(() => {
        return isPropertyRequired?.(path)
          ? [{ required: true, message: `必填` }]
          : [];
      }),
    };
  }
  createInjectionState(
    () => {
      return {
        useFiled,
      };
    },
    { injectionKey: FormContextKey }
  );
}
