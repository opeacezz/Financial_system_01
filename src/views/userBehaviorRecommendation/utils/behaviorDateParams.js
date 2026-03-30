/** @param {Date} d */
function formatYMD(d) {
  const z = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${z(d.getMonth() + 1)}-${z(d.getDate())}`;
}

/**
 * 行为概览/趋势查询参数：必须带 startDate、endDate，避免后端收到 NULL 导致 BETWEEN 无匹配。
 * 未选日期时默认「近 400 天」覆盖导入样例中的 2025-12 ~ 2026-03。
 * @param {unknown} dateRange - ref.value 或 [start,end] 元组
 */
export function getBehaviorQueryParams(dateRange) {
  const dr = Array.isArray(dateRange) ? dateRange : dateRange?.value ?? dateRange;
  if (Array.isArray(dr) && dr.length === 2 && dr[0] && dr[1]) {
    return { startDate: String(dr[0]), endDate: String(dr[1]) };
  }
  const end = new Date();
  const start = new Date();
  start.setDate(start.getDate() - 400);
  return { startDate: formatYMD(start), endDate: formatYMD(end) };
}

/** 页面初始展示的默认区间（与导入数据重叠） */
export function defaultBehaviorDateRange() {
  const end = new Date();
  const start = new Date();
  start.setDate(start.getDate() - 400);
  return [formatYMD(start), formatYMD(end)];
}
