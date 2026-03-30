import { FormContext } from "element-plus";
import type { Component, Reactive, Ref } from "vue"; 

export type IHasPermission = () => boolean;

export type IUsePageModelOptions = {
  hasPermission?: IHasPermission;
  queryForm: Record<string, any>;
  pageSize: number;
  fetch: (pagination: IPagination) => Promise<{
    totalElements: number;
    content: any;
  }>;
  effect?: ()=> void;
  resetForm?: ()=> void;
}

export type IPagination = {
  currentPage: number;
  pageSize: number;
  total: number;
};

export type IUseSelectParams = {
  default: any[];
  dependencies: any[];
  fetch: (...args: any[]) => Promise<any[]>;
  immediate?: boolean;
  deep?: boolean;
};

export enum ReminderMethod {
  /** 站内消息 */
  Station = 0,
  /** 弹窗消息 */
  Window = 1,
}

export interface ISendMessageParams {
  categoryCode: string;
  content: string;
  linkUrl?: string;
  name: string; 
  /** 接收消息的用户ids，用逗号拼接 */
  receiverId: string; 
  senderId: number; 
  reminderMethod: ReminderMethod;
  endTime?: string;
  title?: string;
  type: "html";
}

export type ISendMessageParamKeys = keyof ISendMessageParams;

export interface IUseDialogSelectContextParams {
  /**
   * 是否多选
   */
  multiple?: boolean;
   
  /**
   * 默认的选中数据。如果未提供，默认使用空的 Map 对象。
   */
  default?: Map<string, any>;

  /**
   * 如果要禁止单击选中或取消行，设置为false
   */
  rowClickable?: boolean;

  /**
   * 如果要禁止双击确定，设置为false
   */
  rowDbClickable?: boolean;
}

export interface IUseDialogSelectContextResult {
  /**
   * 存储选中数据的响应式 Map 对象
   */
  mStore: Reactive<Map<any, any>>;

  /**
   * 是否为多选模式
   */
  isMultiple: boolean;

  /**
   * 自定义组件渲染器函数，用于合并默认配置和用户自定义 props
   */
  renderer: (component: Component<any>, props?: any) => () => any;

  /**
   * 合并 props 的方法，允许扩展或修改组件属性
   */
  mergeProps: (props: any) => any;

  /**
   * 处理确认操作的函数，返回确认事件处理函数
   */
  onConfirm: (_handleConfirm: (data: any) => void) => () => any;
}

export type IUseDialogFormOptions<T=Record<string, any>> = {
  default: Partial<T>;
  id: Ref<string | 0 | undefined>;
  formRef: Ref<FormContext>;
  fetchById?: (id: string) => Promise<any>;
  save: (model: T) => Promise<any>;
  noMessage?: boolean;
  [x: string]: any;
}

export type IUseDialogFormOptionsResult<T = Record<string, any>> = IUseDialogFormOptions<T> & {
  form: T;
  reset: () => void;
  submit: (model: any) => void;
  loading: Ref<boolean>;
  dataLoading: Ref<boolean>;
  validate: (needValidate: boolean) => Promise<any>;
  closeDialog: () => void;
  isDirty: () => boolean;
};