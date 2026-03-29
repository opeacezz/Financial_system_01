/**
 * 置信度展示：后端可能返回 0~1 小数（与 t_forecast_result.confidence 一致）或 0~100 整数（部分降级 JSON）。
 * @param {unknown} value
 * @returns {string|null} 不含「%」的数值字符串，无法解析时返回 null
 */
export function confidenceToPercentDisplay(value) {
  if (value == null || value === "") return null;
  const n = Number(value);
  if (Number.isNaN(n)) return null;
  const pct = n > 0 && n <= 1 ? n * 100 : n;
  const rounded = Math.round(pct * 100) / 100;
  if (Number.isInteger(rounded)) return String(rounded);
  return String(rounded);
}

/** 表格/卡片用：带 % 或 — */
export function formatConfidenceWithUnit(value) {
  const s = confidenceToPercentDisplay(value);
  return s != null ? `${s}%` : "—";
}
