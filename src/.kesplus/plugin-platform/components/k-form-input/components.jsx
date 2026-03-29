import { pick } from "lodash-es";
import {
  formContextKey,
  ElFormItem,
  ElCheckboxGroup,
  ElCheckbox,
  ElRadioGroup,
  ElRadio,
  ElSlider,
  ElDatePicker,
  ElColorPicker,
  ElIcon,
} from "element-plus";
import { phone, email } from "@@/plugin-platform/utils/validators";
import { connectFormItem } from "../../utils/bridge";
import { Cellphone, Message, Paperclip } from "@element-plus/icons-vue";
import {
  defineComponent,
  reactive,
  inject,
  toRefs,
  unref,
  triggerRef,
} from "vue";

// 默认form-item配置
const DEFAULT_FORM_ITEM_PROP = [
  "label",
  "labelWidth",
  "prop",
  "required",
  "validator",
];
// 带数据源的
const DEFAULT_INPUT_WITH_ENUM = ["enum", "multiple"];
const DEFAULT_INPUT_PROP = ["placeholder", "modelValue"];

// export const KFormItemAsync = defineComponent(() => {
//   console.log(import.meta.glob("@/components/proxy-form/src/form-item"));
//   if (import.meta.glob("@/components/proxy-form/src/form-item")) {
//   }
//   return;
// });

export const KFormItem = connectFormItem(ElFormItem);

function useFormContext() {
  const formContext = inject(formContextKey, { model: reactive({}) });
  return formContext;
}

const textComponent = defineComponent(
  (props, { slots, attrs }) => {
    const {
      prop: propRef,
      label: labelRef,
      labelWidth: labelWidthRef,
      required: requiredRef,
      placeholder: placeholderRef,
    } = toRefs(props);

    const formContext = useFormContext();
    return () => {
      const model = unref(formContext.model);
      return (
        <KFormItem
          prop={unref(propRef)}
          label={unref(labelRef)}
          labelWidth={
            unref(labelWidthRef) ?? unref(formContext.labelWidth) ?? "auto"
          }
          rules={[
            unref(requiredRef)
              ? { required: true, message: unref(labelRef) + "为必填" }
              : void 0,
          ].filter(Boolean)}
        >
          {{
            default: () => {
              return (
                <ElInput
                  placeholder={unref(placeholderRef)}
                  name={unref(propRef)}
                  {...attrs}
                  modelValue={model[unref(propRef)]}
                  onUpdate:modelValue={(val) => (model[unref(propRef)] = val)}
                >
                  {pick(slots, ["prefix", "suffix", "prepend", "append"])}
                </ElInput>
              );
            },
            label: slots.label,
            error: slots.error,
          }}
        </KFormItem>
      );
    };
  },
  {
    props: [...DEFAULT_FORM_ITEM_PROP, ...DEFAULT_INPUT_PROP],
  }
);

const textareaComponent = defineComponent(
  (props, { slots, attrs }) => {
    const {
      prop: propRef,
      label: labelRef,
      labelWidth: labelWidthRef,
      required: requiredRef,
      placeholder: placeholderRef,
    } = toRefs(props);

    const formContext = useFormContext();
    return () => {
      const model = unref(formContext.model);
      return (
        <KFormItem
          prop={unref(propRef)}
          label={unref(labelRef)}
          labelWidth={
            unref(labelWidthRef) ?? unref(formContext.labelWidth) ?? "auto"
          }
          rules={[
            unref(requiredRef)
              ? { required: true, message: unref(labelRef) + "为必填" }
              : void 0,
          ].filter(Boolean)}
        >
          {{
            default: () => {
              return (
                <ElInput
                  placeholder={unref(placeholderRef)}
                  name={unref(propRef)}
                  {...attrs}
                  type="textarea"
                  modelValue={model[unref(propRef)]}
                  onUpdate:modelValue={(val) => (model[unref(propRef)] = val)}
                >
                  {pick(slots, ["prefix", "suffix", "prepend", "append"])}
                </ElInput>
              );
            },
            label: slots.label,
            error: slots.error,
          }}
        </KFormItem>
      );
    };
  },
  {
    props: [...DEFAULT_FORM_ITEM_PROP, ...DEFAULT_INPUT_PROP],
  }
);

const emailComponent = defineComponent(
  (props, { slots, attrs }) => {
    const {
      prop: propRef,
      label: labelRef,
      labelWidth: labelWidthRef,
      required: requiredRef,
      placeholder: placeholderRef,
    } = toRefs(props);

    const formContext = useFormContext();
    return () => {
      const model = unref(formContext.model);
      return (
        <KFormItem
          prop={unref(propRef)}
          label={unref(labelRef)}
          labelWidth={
            unref(labelWidthRef) ?? unref(formContext.labelWidth) ?? "auto"
          }
          rules={[
            email,
            unref(requiredRef)
              ? { required: true, message: unref(labelRef) + "为必填" }
              : void 0,
          ].filter(Boolean)}
        >
          {{
            default: () => {
              return (
                <ElInput
                  placeholder={
                    unref(placeholderRef) || "zhangsan@kingbase.com.cn"
                  }
                  name={unref(propRef)}
                  {...attrs}
                  modelValue={model[unref(propRef)]}
                  onUpdate:modelValue={(val) => (model[unref(propRef)] = val)}
                >
                  {{
                    prefix: () => {
                      return (
                        <ElIcon>
                          <Message />
                        </ElIcon>
                      );
                    },
                  }}
                </ElInput>
              );
            },
            label: slots.label,
            error: slots.error,
          }}
        </KFormItem>
      );
    };
  },
  {
    props: [...DEFAULT_FORM_ITEM_PROP, ...DEFAULT_INPUT_PROP],
  }
);

const telComponent = defineComponent(
  (props, { slots, attrs }) => {
    const {
      prop: propRef,
      label: labelRef,
      labelWidth: labelWidthRef,
      required: requiredRef,
      placeholder: placeholderRef,
    } = toRefs(props);

    const formContext = useFormContext();
    return () => {
      const model = unref(formContext.model);
      return (
        <KFormItem
          prop={unref(propRef)}
          label={unref(labelRef)}
          labelWidth={
            unref(labelWidthRef) ?? unref(formContext.labelWidth) ?? "auto"
          }
          rules={[
            phone,
            unref(requiredRef)
              ? { required: true, message: unref(labelRef) + "为必填" }
              : void 0,
          ].filter(Boolean)}
        >
          {{
            default: () => {
              return (
                <ElInput
                  placeholder={unref(placeholderRef) || "13811379954"}
                  name={unref(propRef)}
                  {...attrs}
                  modelValue={model[unref(propRef)]}
                  onUpdate:modelValue={(val) => (model[unref(propRef)] = val)}
                >
                  {{
                    prefix: () => {
                      return (
                        <ElIcon>
                          <Cellphone />
                        </ElIcon>
                      );
                    },
                  }}
                </ElInput>
              );
            },
            label: slots.label,
            error: slots.error,
          }}
        </KFormItem>
      );
    };
  },
  {
    props: [...DEFAULT_FORM_ITEM_PROP, ...DEFAULT_INPUT_PROP],
  }
);

const passwordComponent = defineComponent(
  (props, { slots, attrs }) => {
    const {
      prop: propRef,
      label: labelRef,
      labelWidth: labelWidthRef,
      required: requiredRef,
      placeholder: placeholderRef,
    } = toRefs(props);

    const formContext = useFormContext();
    return () => {
      const model = unref(formContext.model);
      return (
        <KFormItem
          prop={unref(propRef)}
          label={unref(labelRef)}
          labelWidth={
            unref(labelWidthRef) ?? unref(formContext.labelWidth) ?? "auto"
          }
          rules={[
            unref(requiredRef)
              ? { required: true, message: unref(labelRef) + "为必填" }
              : void 0,
          ].filter(Boolean)}
        >
          {{
            default: () => {
              return (
                <ElInput
                  placeholder={unref(placeholderRef)}
                  name={unref(propRef)}
                  {...attrs}
                  show-password={true}
                  modelValue={model[unref(propRef)]}
                  onUpdate:modelValue={(val) => (model[unref(propRef)] = val)}
                >
                  {pick(slots, ["prefix", "suffix", "prepend", "append"])}
                </ElInput>
              );
            },
            label: slots.label,
            error: slots.error,
          }}
        </KFormItem>
      );
    };
  },
  {
    props: [...DEFAULT_FORM_ITEM_PROP, ...DEFAULT_INPUT_PROP],
  }
);

const numberComponent = defineComponent(
  (props, { slots, attrs }) => {
    const {
      prop: propRef,
      label: labelRef,
      labelWidth: labelWidthRef,
      required: requiredRef,
      placeholder: placeholderRef,
    } = toRefs(props);

    const formContext = useFormContext();
    return () => {
      const model = unref(formContext.model);
      return (
        <KFormItem
          prop={unref(propRef)}
          label={unref(labelRef)}
          labelWidth={
            unref(labelWidthRef) ?? unref(formContext.labelWidth) ?? "auto"
          }
          rules={[
            unref(requiredRef)
              ? { required: true, message: unref(labelRef) + "为必填" }
              : void 0,
          ].filter(Boolean)}
        >
          {{
            default: () => {
              return (
                <ElInput
                  placeholder={unref(placeholderRef)}
                  name={unref(propRef)}
                  {...attrs}
                  type="number"
                  modelValue={model[unref(propRef)]}
                  onUpdate:modelValue={(val) => (model[unref(propRef)] = val)}
                >
                  {pick(slots, ["prefix", "suffix", "prepend", "append"])}
                </ElInput>
              );
            },
            label: slots.label,
            error: slots.error,
          }}
        </KFormItem>
      );
    };
  },
  {
    props: [...DEFAULT_FORM_ITEM_PROP, ...DEFAULT_INPUT_PROP],
  }
);

const urlComponent = defineComponent(
  (props, { slots, attrs }) => {
    const {
      prop: propRef,
      label: labelRef,
      labelWidth: labelWidthRef,
      required: requiredRef,
      placeholder: placeholderRef,
    } = toRefs(props);

    const formContext = useFormContext();
    return () => {
      const model = unref(formContext.model);
      return (
        <KFormItem
          prop={unref(propRef)}
          label={unref(labelRef)}
          labelWidth={
            unref(labelWidthRef) ?? unref(formContext.labelWidth) ?? "auto"
          }
          rules={[
            unref(requiredRef)
              ? { required: true, message: unref(labelRef) + "为必填" }
              : void 0,
          ].filter(Boolean)}
        >
          {{
            default: () => {
              return (
                <ElInput
                  placeholder={
                    unref(placeholderRef) ?? "https://www.kingbase.com.cn"
                  }
                  name={unref(propRef)}
                  {...attrs}
                  modelValue={model[unref(propRef)]}
                  onUpdate:modelValue={(val) => (model[unref(propRef)] = val)}
                >
                  {{
                    prefix: () => {
                      return (
                        <ElIcon>
                          <Paperclip />
                        </ElIcon>
                      );
                    },
                    ...pick(slots, ["suffix", "prepend", "append"]),
                  }}
                </ElInput>
              );
            },
            label: slots.label,
            error: slots.error,
          }}
        </KFormItem>
      );
    };
  },
  {
    props: [...DEFAULT_FORM_ITEM_PROP, ...DEFAULT_INPUT_PROP],
  }
);

const checkboxComponent = defineComponent(
  (props, { slots, attrs }) => {
    const {
      prop: propRef,
      label: labelRef,
      labelWidth: labelWidthRef,
      required: requiredRef,
      enum: enumRef,
      placeholder: placeholderRef,
    } = toRefs(props);

    const formContext = useFormContext();

    return () => {
      const model = unref(formContext.model);
      const enumValues = unref(enumRef) ?? [
        { label: "Option A", value: "1" },
        { label: "Option B", value: "2" },
        { label: "Option C", value: "3" },
      ];
      return (
        <KFormItem
          prop={unref(propRef)}
          label={unref(labelRef)}
          labelWidth={
            unref(labelWidthRef) ?? unref(formContext.labelWidth) ?? "auto"
          }
          rules={[
            unref(requiredRef)
              ? { required: true, message: unref(labelRef) + "为必填" }
              : void 0,
          ].filter(Boolean)}
        >
          {{
            default: () => {
              return (
                <ElCheckboxGroup
                  placeholder={unref(placeholderRef)}
                  modelValue={model[unref(propRef)]?.split(",").filter(Boolean)}
                  onUpdate:modelValue={(val) => {
                    model[unref(propRef)] = val.filter(Boolean).join(",");
                  }}
                >
                  {enumValues.map((enumEntry) => {
                    return (
                      <ElCheckbox
                        label={enumEntry.label}
                        value={enumEntry.value}
                      >
                        {enumEntry.label}
                      </ElCheckbox>
                    );
                  })}
                </ElCheckboxGroup>
              );
            },
            label: slots.label,
            error: slots.error,
          }}
        </KFormItem>
      );
    };
  },
  {
    props: [
      ...DEFAULT_FORM_ITEM_PROP,
      ...DEFAULT_INPUT_WITH_ENUM,
      ...DEFAULT_INPUT_PROP,
    ],
  }
);

const radioComponent = defineComponent(
  (props, { slots, attrs }) => {
    const {
      prop: propRef,
      label: labelRef,
      labelWidth: labelWidthRef,
      required: requiredRef,
      enum: enumRef,
      placeholder: placeholderRef,
    } = toRefs(props);

    const formContext = useFormContext();

    return () => {
      const model = unref(formContext.model);
      const enumValues = unref(enumRef) ?? [
        { label: "Option A", value: "1" },
        { label: "Option B", value: "2" },
        { label: "Option C", value: "3" },
      ];
      return (
        <KFormItem
          prop={unref(propRef)}
          label={unref(labelRef)}
          labelWidth={
            unref(labelWidthRef) ?? unref(formContext.labelWidth) ?? "auto"
          }
          rules={[
            unref(requiredRef)
              ? { required: true, message: unref(labelRef) + "为必填" }
              : void 0,
          ].filter(Boolean)}
        >
          {{
            default: () => {
              return (
                <ElRadioGroup
                  placeholder={unref(placeholderRef)}
                  modelValue={model[unref(propRef)]}
                  onUpdate:modelValue={(val) => (model[unref(propRef)] = val)}
                >
                  {enumValues.map((enumEntry) => {
                    return (
                      <ElRadio
                        label={enumEntry.label}
                        value={enumEntry.value}
                      >
                        {enumEntry.label}
                      </ElRadio>
                    );
                  })}
                </ElRadioGroup>
              );
            },
            label: slots.label,
            error: slots.error,
          }}
        </KFormItem>
      );
    };
  },
  {
    props: [
      ...DEFAULT_FORM_ITEM_PROP,
      ...DEFAULT_INPUT_WITH_ENUM,
      ...DEFAULT_INPUT_PROP,
    ],
  }
);

const rangeComponent = defineComponent(
  (props, { slots, attrs }) => {
    const {
      prop: propRef,
      label: labelRef,
      labelWidth: labelWidthRef,
      required: requiredRef,
      placeholder: placeholderRef,
    } = toRefs(props);

    const formContext = useFormContext();
    return () => {
      const model = unref(formContext.model);
      return (
        <KFormItem
          prop={unref(propRef)}
          label={unref(labelRef)}
          labelWidth={
            unref(labelWidthRef) ?? unref(formContext.labelWidth) ?? "auto"
          }
          rules={[
            unref(requiredRef)
              ? { required: true, message: unref(labelRef) + "为必填" }
              : void 0,
          ].filter(Boolean)}
        >
          {{
            default: () => {
              return (
                <ElSlider
                  placeholder={unref(placeholderRef)}
                  {...attrs}
                  modelValue={model[unref(propRef)]}
                  onUpdate:modelValue={(val) => (model[unref(propRef)] = val)}
                ></ElSlider>
              );
            },
            label: slots.label,
            error: slots.error,
          }}
        </KFormItem>
      );
    };
  },
  {
    props: [...DEFAULT_FORM_ITEM_PROP, ...DEFAULT_INPUT_PROP],
  }
);

const dateComponent = defineComponent(
  (props, { slots, attrs }) => {
    const {
      prop: propRef,
      label: labelRef,
      labelWidth: labelWidthRef,
      required: requiredRef,
      placeholder: placeholderRef,
    } = toRefs(props);

    const formContext = useFormContext();
    return () => {
      const model = unref(formContext.model);
      return (
        <KFormItem
          prop={unref(propRef)}
          label={unref(labelRef)}
          labelWidth={
            unref(labelWidthRef) ?? unref(formContext.labelWidth) ?? "auto"
          }
          rules={[
            unref(requiredRef)
              ? { required: true, message: unref(labelRef) + "为必填" }
              : void 0,
          ].filter(Boolean)}
        >
          {{
            default: () => {
              return (
                <ElDatePicker
                  type="date"
                  {...attrs}
                  placeholder={unref(placeholderRef)}
                  modelValue={model[unref(propRef)]}
                  onUpdate:modelValue={(val) => {
                    model[unref(propRef)] = val;
                    triggerRef(slots);
                  }}
                ></ElDatePicker>
              );
            },
            label: slots.label,
            error: slots.error,
          }}
        </KFormItem>
      );
    };
  },
  {
    props: [...DEFAULT_FORM_ITEM_PROP, ...DEFAULT_INPUT_PROP],
  }
);

const datetimeComponent = defineComponent(
  (props, { slots, attrs }) => {
    const {
      prop: propRef,
      label: labelRef,
      labelWidth: labelWidthRef,
      required: requiredRef,
      placeholder: placeholderRef,
    } = toRefs(props);

    const formContext = useFormContext();
    return () => {
      const model = unref(formContext.model);
      return (
        <KFormItem
          prop={unref(propRef)}
          label={unref(labelRef)}
          labelWidth={
            unref(labelWidthRef) ?? unref(formContext.labelWidth) ?? "auto"
          }
          rules={[
            unref(requiredRef)
              ? { required: true, message: unref(labelRef) + "为必填" }
              : void 0,
          ].filter(Boolean)}
        >
          {{
            default: () => {
              return (
                <ElDatePicker
                  placeholder={unref(placeholderRef)}
                  type="datetime"
                  {...attrs}
                  modelValue={model[unref(propRef)]}
                  onUpdate:modelValue={(val) => (model[unref(propRef)] = val)}
                ></ElDatePicker>
              );
            },
            label: slots.label,
            error: slots.error,
          }}
        </KFormItem>
      );
    };
  },
  {
    props: [...DEFAULT_FORM_ITEM_PROP, ...DEFAULT_INPUT_PROP],
  }
);

const monthComponent = defineComponent(
  (props, { slots, attrs }) => {
    const {
      prop: propRef,
      label: labelRef,
      labelWidth: labelWidthRef,
      required: requiredRef,
      placeholder: placeholderRef,
    } = toRefs(props);

    const formContext = useFormContext();
    return () => {
      const model = unref(formContext.model);
      return (
        <KFormItem
          prop={unref(propRef)}
          label={unref(labelRef)}
          labelWidth={
            unref(labelWidthRef) ?? unref(formContext.labelWidth) ?? "auto"
          }
          rules={[
            unref(requiredRef)
              ? { required: true, message: unref(labelRef) + "为必填" }
              : void 0,
          ].filter(Boolean)}
        >
          {{
            default: () => {
              return (
                <ElDatePicker
                  placeholder={unref(placeholderRef)}
                  type="month"
                  {...attrs}
                  modelValue={model[unref(propRef)]}
                  onUpdate:modelValue={(val) => (model[unref(propRef)] = val)}
                ></ElDatePicker>
              );
            },
            label: slots.label,
            error: slots.error,
          }}
        </KFormItem>
      );
    };
  },
  {
    props: [...DEFAULT_FORM_ITEM_PROP, ...DEFAULT_INPUT_PROP],
  }
);

const weekComponent = defineComponent(
  (props, { slots, attrs }) => {
    const {
      prop: propRef,
      label: labelRef,
      labelWidth: labelWidthRef,
      required: requiredRef,
      placeholder: placeholderRef,
    } = toRefs(props);

    const formContext = useFormContext();
    return () => {
      const model = unref(formContext.model);
      return (
        <KFormItem
          prop={unref(propRef)}
          label={unref(labelRef)}
          labelWidth={
            unref(labelWidthRef) ?? unref(formContext.labelWidth) ?? "auto"
          }
          rules={[
            unref(requiredRef)
              ? { required: true, message: unref(labelRef) + "为必填" }
              : void 0,
          ].filter(Boolean)}
        >
          {{
            default: () => {
              return (
                <ElDatePicker
                  placeholder={unref(placeholderRef)}
                  type="week"
                  {...attrs}
                  modelValue={model[unref(propRef)]}
                  onUpdate:modelValue={(val) => (model[unref(propRef)] = val)}
                ></ElDatePicker>
              );
            },
            label: slots.label,
            error: slots.error,
          }}
        </KFormItem>
      );
    };
  },
  {
    props: [...DEFAULT_FORM_ITEM_PROP, ...DEFAULT_INPUT_PROP],
  }
);

const timeComponent = defineComponent(
  (props, { slots, attrs }) => {
    const {
      prop: propRef,
      label: labelRef,
      labelWidth: labelWidthRef,
      required: requiredRef,
      placeholder: placeholderRef,
    } = toRefs(props);

    const formContext = useFormContext();
    return () => {
      const model = unref(formContext.model);
      return (
        <KFormItem
          prop={unref(propRef)}
          label={unref(labelRef)}
          labelWidth={
            unref(labelWidthRef) ?? unref(formContext.labelWidth) ?? "auto"
          }
          rules={[
            unref(requiredRef)
              ? { required: true, message: unref(labelRef) + "为必填" }
              : void 0,
          ].filter(Boolean)}
        >
          {{
            default: () => {
              return (
                <ElInput
                  placeholder={unref(placeholderRef)}
                  name={unref(propRef)}
                  {...attrs}
                  type="time"
                  modelValue={model[unref(propRef)]}
                  onUpdate:modelValue={(val) => (model[unref(propRef)] = val)}
                >
                  {pick(slots, ["prefix", "suffix", "prepend", "append"])}
                </ElInput>
              );
            },
            label: slots.label,
            error: slots.error,
          }}
        </KFormItem>
      );
    };
  },
  {
    props: [...DEFAULT_FORM_ITEM_PROP, ...DEFAULT_INPUT_PROP],
  }
);

const colorComponent = defineComponent(
  (props, { slots, attrs }) => {
    const {
      prop: propRef,
      label: labelRef,
      labelWidth: labelWidthRef,
      required: requiredRef,
      placeholder: placeholderRef,
    } = toRefs(props);

    const formContext = useFormContext();
    return () => {
      const model = unref(formContext.model);
      return (
        <KFormItem
          prop={unref(propRef)}
          label={unref(labelRef)}
          labelWidth={
            unref(labelWidthRef) ?? unref(formContext.labelWidth) ?? "auto"
          }
          rules={[
            unref(requiredRef)
              ? { required: true, message: unref(labelRef) + "为必填" }
              : void 0,
          ].filter(Boolean)}
        >
          {{
            default: () => {
              return (
                <ElColorPicker
                  placeholder={unref(placeholderRef)}
                  {...attrs}
                  type="time"
                  modelValue={model[unref(propRef)]}
                  onUpdate:modelValue={(val) => (model[unref(propRef)] = val)}
                ></ElColorPicker>
              );
            },
            label: slots.label,
            error: slots.error,
          }}
        </KFormItem>
      );
    };
  },
  {
    props: [...DEFAULT_FORM_ITEM_PROP, ...DEFAULT_INPUT_PROP],
  }
);

const imageComponent = defineComponent(
  (props, { slots, attrs }) => {
    const {
      prop: propRef,
      label: labelRef,
      labelWidth: labelWidthRef,
      required: requiredRef,
      multiple: multipleRef,
      placeholder: placeholderRef,
    } = toRefs(props);

    const formContext = useFormContext();
    return () => {
      const model = unref(formContext.model);
      return (
        <KFormItem
          prop={unref(propRef)}
          label={unref(labelRef)}
          labelWidth={
            unref(labelWidthRef) ?? unref(formContext.labelWidth) ?? "auto"
          }
          rules={[
            unref(requiredRef)
              ? { required: true, message: unref(labelRef) + "为必填" }
              : void 0,
          ].filter(Boolean)}
        >
          {{
            default: () => {
              return (
                <KImageUpload
                  {...attrs}
                  placeholder={unref(placeholderRef)}
                  type="time"
                  multiple={unref(multipleRef)}
                  modelValue={model[unref(propRef)]}
                  onUpdate:modelValue={(val) => (model[unref(propRef)] = val)}
                ></KImageUpload>
              );
            },
            label: slots.label,
            error: slots.error,
          }}
        </KFormItem>
      );
    };
  },
  {
    props: [...DEFAULT_FORM_ITEM_PROP, ...DEFAULT_INPUT_PROP, "multiple"],
  }
);

const fileComponent = defineComponent(
  (props, { slots, attrs }) => {
    const {
      prop: propRef,
      label: labelRef,
      labelWidth: labelWidthRef,
      required: requiredRef,
      multiple: multipleRef,
      placeholder: placeholderRef,
    } = toRefs(props);

    const formContext = useFormContext();
    return () => {
      const model = unref(formContext.model);
      return (
        <KFormItem
          prop={unref(propRef)}
          label={unref(labelRef)}
          labelWidth={
            unref(labelWidthRef) ?? unref(formContext.labelWidth) ?? "auto"
          }
          rules={[
            unref(requiredRef)
              ? { required: true, message: unref(labelRef) + "为必填" }
              : void 0,
          ].filter(Boolean)}
        >
          {{
            default: () => {
              return (
                <KUploadFile
                  {...attrs}
                  placeholder={unref(placeholderRef)}
                  type="time"
                  multiple={unref(multipleRef)}
                  modelValue={model[unref(propRef)]}
                  onUpdate:modelValue={(val) => (model[unref(propRef)] = val)}
                ></KUploadFile>
              );
            },
            label: slots.label,
            error: slots.error,
          }}
        </KFormItem>
      );
    };
  },
  {
    props: [...DEFAULT_FORM_ITEM_PROP, ...DEFAULT_INPUT_PROP, "multiple"],
  }
);

const selectComponent = defineComponent(
  (props, { slots, attrs }) => {
    const {
      prop: propRef,
      label: labelRef,
      labelWidth: labelWidthRef,
      required: requiredRef,
      enum: enumRef,
      placeholder: placeholderRef,
    } = toRefs(props);

    const formContext = useFormContext();

    return () => {
      const model = unref(formContext.model);
      const enumValues = unref(enumRef) ?? [
        { label: "Option A", value: "1" },
        { label: "Option B", value: "2" },
        { label: "Option C", value: "3" },
      ];
      return (
        <KFormItem
          prop={unref(propRef)}
          label={unref(labelRef)}
          labelWidth={
            unref(labelWidthRef) ?? unref(formContext.labelWidth) ?? "auto"
          }
          rules={[
            unref(requiredRef)
              ? { required: true, message: unref(labelRef) + "为必填" }
              : void 0,
          ].filter(Boolean)}
        >
          {{
            default: () => {
              const events = props.multiple
                ? {
                    modelValue: model[unref(propRef)]
                      ?.split(",")
                      .filter(Boolean),
                    "onUpdate:modelValue": (val) => {
                      model[unref(propRef)] = val.filter(Boolean).join(",");
                    },
                  }
                : {
                    modelValue: model[unref(propRef)],
                    "onUpdate:modelValue": (val) =>
                      (model[unref(propRef)] = val),
                  };
              return (
                <ElSelect
                  placeholder={unref(placeholderRef)}
                  multiple={props.multiple}
                  {...events}
                >
                  {enumValues.map((enumEntry) => {
                    return (
                      <ElOption
                        label={enumEntry.label}
                        value={enumEntry.value}
                      >
                        {enumEntry.label}
                      </ElOption>
                    );
                  })}
                </ElSelect>
              );
            },
            label: slots.label,
            error: slots.error,
          }}
        </KFormItem>
      );
    };
  },
  {
    props: [
      ...DEFAULT_FORM_ITEM_PROP,
      ...DEFAULT_INPUT_WITH_ENUM,
      ...DEFAULT_INPUT_PROP,
      "multiple",
    ],
  }
);

export default defineComponent(
  (props, { attrs, slots }) => {
    const { type: typeRef } = toRefs(props);
    const typedComponents = {
      text: textComponent,
      textarea: textareaComponent,
      password: passwordComponent,
      email: emailComponent,
      tel: telComponent,
      number: numberComponent,
      url: urlComponent,
      checkbox: checkboxComponent,
      radio: radioComponent,
      range: rangeComponent,
      select: selectComponent,
      date: dateComponent,
      datetime: datetimeComponent,
      month: monthComponent,
      week: weekComponent,
      time: timeComponent,
      color: colorComponent,
      image: imageComponent,
      file: fileComponent,
    };
    return () => {
      const MatchedComponent = typedComponents[unref(typeRef)] ?? textComponent;
      return <MatchedComponent {...attrs}>{slots}</MatchedComponent>;
    };
  },
  { props: ["type"] }
);
