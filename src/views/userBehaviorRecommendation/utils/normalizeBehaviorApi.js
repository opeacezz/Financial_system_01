/**
 * 将 KES Plus 行为类接口返回归一化为页面使用的结构。
 * 兼容：策划书包体中的 { kpis } / { labels, series }，以及前端原约定的平铺字段。
 */

function coerceRootPayload(raw) {
  if (raw == null) return raw;
  if (typeof raw === "string") {
    try {
      const p = JSON.parse(raw);
      return typeof p === "object" && p !== null ? p : raw;
    } catch {
      return raw;
    }
  }
  if (typeof raw === "object" && raw !== null && !Array.isArray(raw)) {
    const d = raw.data;
    if (
      d &&
      typeof d === "object" &&
      !Array.isArray(d) &&
      (Array.isArray(d.kpis) || d.labels || d.click || d.trend || d.hotItems)
    ) {
      return d;
    }
  }
  return raw;
}

/** REST：SELECT 包函数常返回单行单列，列名为 fn_xxx，值为 JSON 对象或 JSON 字符串 */
function unwrapSqlFunctionRow(raw) {
  raw = coerceRootPayload(raw);
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return raw;
  const keys = Object.keys(raw);
  if (keys.length !== 1) return raw;
  const k = keys[0];
  const v = raw[k];
  if (typeof v === "string") {
    try {
      const p = JSON.parse(v);
      if (p && typeof p === "object") return p;
    } catch {
      return raw;
    }
  }
  if (v && typeof v === "object" && !Array.isArray(v)) {
    if ("kpis" in v || "labels" in v || "click" in v || "series" in v) return v;
    if (/^fn_/i.test(k)) return v;
  }
  return raw;
}

function numFromKpi(kpis, labelNeedle) {
  if (!Array.isArray(kpis)) return undefined;
  const row = kpis.find((k) => String(k?.label || "").includes(labelNeedle));
  if (row == null || row.value == null) return undefined;
  const n = Number(typeof row.value === "number" ? row.value : String(row.value).replace(/,/g, ""));
  return Number.isFinite(n) ? n : undefined;
}

function parseMaybeJsonArray(val) {
  if (Array.isArray(val)) return val;
  if (typeof val === "string") {
    try {
      const p = JSON.parse(val);
      return Array.isArray(p) ? p : [];
    } catch {
      return [];
    }
  }
  return [];
}

function normalizeOverviewTrend(trend) {
  if (!trend || typeof trend !== "object") {
    return { labels: [], uv: [], pv: [] };
  }
  return {
    labels: parseMaybeJsonArray(trend.labels),
    uv: parseMaybeJsonArray(trend.uv),
    pv: parseMaybeJsonArray(trend.pv),
  };
}

/** @param {Record<string, unknown> | null | undefined} raw */
export function normalizeBehaviorOverview(raw) {
  raw = unwrapSqlFunctionRow(raw);
  if (!raw || typeof raw !== "object") return raw;
  if (raw.uv != null || raw.pv != null) return raw;

  const kpis = raw.kpis;
  if (!Array.isArray(kpis)) return raw;

  const uv = numFromKpi(kpis, "用户") ?? numFromKpi(kpis, "访客");
  const pv = numFromKpi(kpis, "行为");
  const hotItemCount = numFromKpi(kpis, "商品");

  let hotItems = raw.hotItems;
  if (typeof hotItems === "string") {
    try {
      const p = JSON.parse(hotItems);
      hotItems = Array.isArray(p) ? p : [];
    } catch {
      hotItems = [];
    }
  } else if (!Array.isArray(hotItems)) {
    hotItems = [];
  }

  const cr = raw.conversionRate;
  const conversionRate =
    typeof cr === "number" && Number.isFinite(cr) ? cr : cr != null ? Number(cr) : undefined;

  return {
    ...raw,
    uv,
    pv,
    hotItemCount,
    conversionRate: Number.isFinite(conversionRate) ? conversionRate : undefined,
    trend: normalizeOverviewTrend(raw.trend),
    hotItems,
  };
}

/** @param {Record<string, unknown> | null | undefined} raw */
export function normalizeBehaviorTrend(raw) {
  raw = unwrapSqlFunctionRow(raw);
  if (!raw || typeof raw !== "object") return raw;
  for (const key of ["labels", "click", "collect", "cart", "buy"]) {
    if (raw[key] != null && !Array.isArray(raw[key])) {
      raw = { ...raw, [key]: parseMaybeJsonArray(raw[key]) };
    }
  }
  if (Array.isArray(raw.series) && raw.series.length && raw.click == null) {
    const byName = Object.fromEntries(
      raw.series.map((s) => [String(s?.name || ""), Array.isArray(s?.data) ? s.data : []])
    );
    const pick = (...names) => {
      for (const n of names) {
        if (byName[n]?.length) return byName[n];
      }
      return [];
    };
    const click = pick("点击", "访问用户", "浏览", "PV");
    const collect = pick("收藏");
    const cart = pick("加购", "购物车");
    const buy = pick("购买", "下单", "支付", "alipay");
    const sum = (arr) => (Array.isArray(arr) ? arr.reduce((a, b) => a + (Number(b) || 0), 0) : 0);
    return {
      ...raw,
      labels: Array.isArray(raw.labels) ? raw.labels : [],
      click,
      collect,
      cart,
      buy,
      totalClick: raw.totalClick ?? sum(click),
      totalCollect: raw.totalCollect ?? sum(collect),
      totalCart: raw.totalCart ?? sum(cart),
      totalBuy: raw.totalBuy ?? sum(buy),
    };
  }
  return raw;
}
