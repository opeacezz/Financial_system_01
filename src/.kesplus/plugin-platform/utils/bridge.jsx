/* eslint-disable vue/one-component-per-file */
import { createInjectionState } from "@vueuse/core";
import {
  defineComponent,
  markRaw,
  h,
  unref,
  computed,
  Comment,
  inject,
  ref,
  provide,
  useSlots,
} from "vue";
import { isFunction, isString } from "lodash-es";
import { formContextKey, ElFormItem } from "element-plus";
export const CONTROLL_SYSBOL = Symbol("el-form-item");
/**
 * 创建表单属性
 * @typedef {Object} IFormProps
 * @property {Ref<boolean>} readPretty
 */

/**
 * 表单状态
 * @typedef {Object} IFormState
 * @property {Ref<boolean>} formReadOnlyRef - 表单的只读态
 * @property {(path:string)=>IFormFieldState} useField - 获取字段的状态
 */

/**
 * 字段状态
 * @typedef {Object} IFormFieldState
 * @property {string} path - 字段path
 * @property {Ref<Array<Record<string,any>>} enum - 字段所需要的选项
 * @property {Ref<boolean>} readPretty - 是否阅读态
 * @property {Ref<boolean>} required - 是否必填
 * @property {Ref<boolean>} hidden - 是否隐藏
 * @property {Ref<boolean>} disabled - 是否禁用
 * @property {Ref<boolean>} readonly - 是否只读
 * @property {Ref<Array<any>>} rules - 校验规则
 */

/**
 *
 * @returns
 */
function useFormContext() {
  return inject(Symbol.for("k-workflow"), {
    useField: () => {
      return {
        path: "",
        readPretty: computed(() => null),
        required: computed(() => null),
        hidden: computed(() => null),
        readonly: computed(() => null),
        disabled: false,
        rules: computed(() => []),
      };
    },
  });
}

// #region FormItem
const FormItemContextKey = Symbol();
const [useFieldProvider] = createInjectionState(
  (props) => {
    const { useField } = useFormContext();
    const fieldState = useField(props.prop);
    return {
      label: props.label,
      ...unref(fieldState),
      readPretty: props.readPretty ?? unref(fieldState).readPretty,
    };
  },
  { injectionKey: FormItemContextKey }
);
function useFieldContext() {
  return inject(FormItemContextKey, {});
}

/**
 * 
 * @param {*} component 
 * @returns {import("vue").DefineComponent<{prop?:string, readPretty?:boolean}>}
 */
export function connectFormItem(component) {
  return defineComponent(
    (props, { slots, attrs, expose }) => {
      const {
        rules,
        hidden,
        disabled: disabledRef,
        required: requiredRef,
        ...reset
      } = useFieldProvider(props);
      const { useField } = useFormContext();
      const formContext = inject(formContextKey, undefined);
      const isControll = inject(CONTROLL_SYSBOL);
      if (!isControll) {
        return () => h(ElFormItem, { ...attrs, ...props }, slots);
      }
      // 代理el-form的context结构
      if (formContext) {
        provide(
          formContextKey,
          new Proxy(formContext, {
            get(target, key, receiver) {
              if (key === "disabled") {
                return (
                  unref(Reflect.get(target, key, receiver)) ||
                  unref(disabledRef ?? false)
                );
              }
              return Reflect.get(target, key, receiver);
            },
            set(target, key, value, receiver) {
              Reflect.set(target, key, value, receiver);
              return true;
            },
          })
        );
      }

      const componentRef = ref();

      expose(
        new Proxy(
          {},
          {
            get(_, key) {
              return componentRef.value?.[key];
            },
            has(_, key) {
              return key in (componentRef.value ?? {});
            },
          }
        )
      );

      return () => {
        // 如果字段状态 hidden 则不显示
        if (unref(hidden)) return h(Comment);
        // 合并校验参数
        const mergedRules = []
          .concat(unref(rules), attrs.rules ?? [])
          .filter(Boolean);
        return (
          <component
            {...{
              ref: componentRef,
              prop: props.prop,
              ...attrs,
              rules: mergedRules,
            }}
          >
            {{
              ...slots,
              default: () =>
                slots.default?.({
                  rules: unref(rules),
                  hidden: unref(hidden),
                  disabled: unref(disabledRef) || unref(formContext?.disabled),
                  required: unref(requiredRef),
                  useField,
                }),
            }}
          </component>
        );
      };
    },
    {
      name: "ConnectedFormItem".concat(component.name),
      inheritAttrs: false,
      props: {
        prop: { type: String, default: void 0 },
        readPretty: { type: Boolean, default: void 0 },
      },
    }
  );
}
// #endregion

/**
 * 映射组件的 props
 * @param  {...(Record<keyof IFormFieldState, boolean | string>|(props:any, field:IFormFieldState)=>any)} args
 * @returns
 */
export function mapProps(...args) {
  /**
   *
   * @param {any} input 当前组件的 props
   * @param {IFormFieldState} fieldState 对应工作流字段的 props
   * @returns
   */
  const transformProps = (input, fieldState, isControll) => {
    return args.reduce(
      /**
       *
       * @param {any} props
       * @param {(typeof args)[0]} mapper
       * @returns
       */
      (props, mapper) => {
        if (isFunction(mapper)) {
          props = Object.assign(props, mapper(props, fieldState));
        } else if (isControll) {
          Object.entries(mapper).forEach(
            /**
             * @param {[keyof IFormFieldState, string]} param0
             */
            ([fieldKey, propKey]) => {
              if (!fieldState) return;
              // 组件所对应的字段
              const componentPropKey = isString(propKey) ? propKey : fieldKey;
              // 表单模型的值
              const fieldStateValue = fieldState[fieldKey];
              // 表单当前的 props 不包含组件的字段
              if (props[componentPropKey] === undefined) {
                props[componentPropKey] = unref(fieldStateValue);
              }
              // todo::
              // else {
              // 合并字段
              //   props[componentPropKey] =
              //     props[componentPropKey] || unref(fieldStateValue);
              // }
            }
          );
        }
        return props;
      },
      input
    );
  };
  return (target) => {
    return defineComponent(
      (_, { attrs, expose }) => {
        const fieldRef = useFieldContext();
        const slots = useSlots();
        const componentRef = ref();
        expose(
          new Proxy(
            {},
            {
              get(_, key) {
                return componentRef.value?.[key];
              },
              has(_, key) {
                return key in (componentRef.value ?? {});
              },
            }
          )
        );
        const isControll = inject(CONTROLL_SYSBOL, false);
        return () => {
          // @ts-ignore
          const newAttrs = transformProps(
            { ...attrs },
            unref(fieldRef),
            unref(isControll)
          );
          // 导致热更新失败
          return (
            <target
              {...{
                ...attrs,
                ...newAttrs,
                // 代理组件实例
                ref: componentRef,
              }}
            >
              {slots}
            </target>
          );
        };
      },
      {
        name: "Connected".concat(target.name),
        inheritAttrs: false,
      }
    );
  };
}
/**
 * 映射组件的阅读态
 * @param {*} component
 * @param {*} readPrettyProps
 * @returns
 */
export function mapReadPretty() {
  return (target) => {
    return target;
  };
}

/**
 * 代理组件函数
 * @param {import("vue").Component} target
 * @param  {...ReturnType<mapProps|mapReadPretty>} args
 * @returns
 */
export function connect(target, ...args) {
  const Component = args.reduce((target, mapper) => {
    return markRaw(mapper(target));
  }, target);
  return markRaw(Component);
}

export { useFormContext, useFieldContext };
