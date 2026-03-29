import dayjs from "dayjs";
import { isNil } from "lodash-es";
import numeral from "numeral";

export const APP_PLACEHOLDER = (window as any).__APP_PLACEHOLDER__ ?? "--";

/**
 * 转换Bool值为字符串“是”或“否”
 * @param val 需要转换的值
 * @param options
 * @param options.empty 为空时填充
 * @param options.isEmptyFalse 为空时是否等同于“否”
 */
export function getBoolStr(val: boolean | null | undefined, options?: {
  empty?: string;
  isEmptyFalse?: boolean;
}) {
  if (options?.isEmptyFalse) {
    return val ? "是" : "否";
  }
  if (typeof val === "boolean") {
    return val ? "是" : "否";
  }
  return options?.empty ?? APP_PLACEHOLDER;
}

export function formatterBool(row: any, column: any, cellValue: any) {
  return getBoolStr(cellValue, { isEmptyFalse: true });
}

export function formatterBoolStrict(row: any, column: any, cellValue: any) {
  return getBoolStr(cellValue, { isEmptyFalse: false });
}

/**
 * 格式化时间或日期
 * @param time 需要格式化的时间
 * @param isDate 是否日期，默认是时间
 * @param empty 默认值
 * @returns 格式化后的时间或日期
 */
export function formatTime(time: string, isDate?: boolean, empty = APP_PLACEHOLDER) {
  const template = isDate ? "YYYY-MM-DD" : "YYYY-MM-DD HH:mm:ss";
  return time ? dayjs(time).format(template) : empty;
}

export function formatterDate(row: any, column: any, cellValue: any) {
  return formatTime(cellValue, true);
}

export function formatterTime(row: any, column: any, cellValue: any) {
  return formatTime(cellValue, false);
}

export function formatterDateForKTable({ row, column }: any) {
  const cellValue = row[column.property];
  return formatTime(cellValue, true);
}

export function formatterTimeForKTable({ row, column }: any) {
  const cellValue = row[column.property];
  return formatTime(cellValue, false);
}

export function formatPrice(cellValue: any, options?: {
  empty?: string;
  suffix?: string;
  format?: string;
}) {
  if (isNil(cellValue)) {
    return options?.empty ?? defaultEmpty;
  }
  if (typeof cellValue !== "number" && Number.isNaN(Number(cellValue))) {
    return cellValue;
  }
  const format = options?.format || "0,000.00";
  const suffix = options?.suffix ?? "";
  return `${numeral(cellValue).format(format)}${suffix}`;
}

export function formatterPrice(row: any, column: any, cellValue: any) {
  return formatPrice(cellValue, {
    suffix: " 元",
  });
}

export function formatterPriceForKTable({ row, column }: any) {
  const cellValue = row[column.property];
  return formatPrice(cellValue, {
    suffix: " 元",
  });
}