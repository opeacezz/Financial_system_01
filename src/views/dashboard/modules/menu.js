export const dashboardMenus = [
  { key: "overview", label: "首页总览", icon: "DataBoard" },
  { key: "product", label: "商品洞察", icon: "Goods" },
  { key: "review", label: "评论洞察", icon: "ChatDotSquare" },
  { key: "behavior", label: "行为分析", icon: "Histogram" },
  { key: "model", label: "模型接口", icon: "Promotion" },
  { key: "system", label: "系统管理", icon: "Setting" },
];

export const menuTitleMap = dashboardMenus.reduce((memo, item) => {
  memo[item.key] = item.label;
  return memo;
}, {});
