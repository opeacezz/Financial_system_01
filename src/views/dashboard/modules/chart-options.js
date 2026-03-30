export function buildLineOption({ labels = [], series = [] }) {
  return {
    tooltip: { trigger: "axis" },
    legend: { bottom: 0, textStyle: { color: "#8b6f34" } },
    grid: { left: 24, right: 18, top: 36, bottom: 42, containLabel: true },
    xAxis: {
      type: "category",
      boundaryGap: false,
      data: labels,
      axisLine: { lineStyle: { color: "#ecd9a1" } },
      axisLabel: { color: "#8c6a19" },
    },
    yAxis: {
      type: "value",
      axisLine: { show: false },
      splitLine: { lineStyle: { color: "rgba(217, 182, 92, 0.18)" } },
      axisLabel: { color: "#8c6a19" },
    },
    series,
  };
}

export function buildBarOption({ labels = [], data = [], color = "#f3b833" }) {
  return {
    tooltip: { trigger: "axis" },
    grid: { left: 24, right: 18, top: 24, bottom: 24, containLabel: true },
    xAxis: {
      type: "category",
      data: labels,
      axisLine: { lineStyle: { color: "#ecd9a1" } },
      axisLabel: { color: "#8c6a19" },
    },
    yAxis: {
      type: "value",
      splitLine: { lineStyle: { color: "rgba(217, 182, 92, 0.18)" } },
      axisLabel: { color: "#8c6a19" },
    },
    series: [
      {
        type: "bar",
        data,
        barWidth: 22,
        itemStyle: { color, borderRadius: [8, 8, 0, 0] },
      },
    ],
  };
}

export function buildPieOption(data = []) {
  return {
    tooltip: { trigger: "item" },
    legend: { bottom: 0, textStyle: { color: "#8b6f34" } },
    series: [
      {
        type: "pie",
        radius: ["45%", "72%"],
        center: ["50%", "45%"],
        itemStyle: { borderRadius: 10, borderColor: "#fffaf0", borderWidth: 2 },
        label: { color: "#8c6a19" },
        data,
      },
    ],
  };
}
