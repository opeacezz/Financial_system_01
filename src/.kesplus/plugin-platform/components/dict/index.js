<script lang="jsx">
import { toRefs, computed, unref } from "vue";
import { useSelect } from "@@/plugin-platform/utils/hooks";
import { getDictWithCode } from "../dict/api";
import { ElSelectV2 } from "element-plus";
import { defineComponent } from "vue";
import { keyBy } from "lodash-es";

export default defineComponent(
  (props, { emit }) => {
    const {
      multiple: multipleRef,
      code,
      modelValue: modelValueRef,
    } = toRefs(props);

    const readModel = computed(() => {
      if (props.mode === 1) {
        return unref(multipleRef)
          ? unref(modelValueRef)?.split?.(",")?.filter?.(Boolean)
          : unref(modelValueRef);
      }
      return unref(modelValueRef);
    });

    const keyedOptionRef = computed(() => {
      return keyBy(unref(options), "value");
    });

    function updateModelValue(values) {
      if (props.mode === 1) {
        emit("update:model-value", props.multiple ? values.join(",") : values);
        emit(
          "update:values",
          [values].map((value) => ({
            label: unref(keyedOptionRef)?.[value]?.["label"],
          })),
        );
        emit(
          "update:name",
          props.multiple
            ? values
                .map((value) => (unref(keyedOptionRef)?.[value]?.["shortName"] || unref(keyedOptionRef)?.[value]?.["name"]))
                .filter(Boolean)
                .join(",")
            : (unref(keyedOptionRef)?.[values]?.["shortName"] || unref(keyedOptionRef)?.[values]?.["name"]),
        );
      } else {
        emit("update:model-value", values);
        emit(
          "update:values",
          values.map((value) => ({
            label: unref(keyedOptionRef)?.[value]?.["label"],
          })),
        );
        if (props.multiple) {
          emit(
            "update:name",
            values
              .map((value) => unref(keyedOptionRef)?.[value]?.["name"])
              .filter(Boolean),
          );
        } else {
          emit("update:name", unref(keyedOptionRef)?.[values]?.["name"]);
        }
      }
    }

    // watch([code], async () => {}, { immediate: true });

    const { loading, options } = useSelect({
      default: [],
      dependencies: [code],
      fetch: async () => {
        if (!code.value) {
          console.warn("未配置KDictSelect中的字典类型");
          return [];
        }
        const dicts = await getDictWithCode(code.value);
        const result = (dicts || [])
          .filter((item) => props.filter(item))
          .map((dict) => {
            return {
              ...dict,
              label: dict.shortName || dict.name,
              value: dict.val,
            };
          });
        emit("update:options", result);
        return result;
      },
      immediate: true,
    });

    return () => {
      return (
        <ElSelectV2
          loading={loading.value}
          options={options.value}
          multiple={multipleRef.value}
          model-value={readModel.value}
          onUpdate:model-value={updateModelValue}
        />
      );
    };
  },
  {
    props: {
      code: { type: String, default: "" },
      modelValue: { type: [String, Array], default: "" },
      filter: { type: Function, default: () => (val) => true },
      multiple: { type: Boolean },
      values: { type: Array, required: false, default: () => [] },
      mode: { type: Number, default: 1 },
    },
    emit: [
      "update:model-value",
      "update:name",
      "update:options",
      "update:values",
    ],
  },
);
</script>
