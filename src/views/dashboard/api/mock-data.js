const dateLabels = ["03-20", "03-21", "03-22", "03-23", "03-24", "03-25", "03-26"];
const hourLabels = ["00", "04", "08", "12", "16", "20", "24"];

const overviewData = {
  kpis: [
    { label: "日志访问量", value: "128.6万", trend: "+12.4%", hint: "来自 a_logs_1gb" },
    { label: "活跃用户数", value: "9.8万", trend: "+8.7%", hint: "按 user_id 去重" },
    { label: "商品覆盖数", value: "6.4万", trend: "+3.9%", hint: "关联商品明细表" },
    { label: "有效评论量", value: "18.2万", trend: "+15.1%", hint: "review 清洗后" },
  ],
  trend: {
    labels: dateLabels,
    visits: [152000, 163200, 171500, 168400, 182100, 190800, 198600],
    reviews: [12000, 13800, 14120, 15200, 16100, 17400, 18150],
  },
  categoryRanking: [
    { name: "女装服饰", value: 28.4 },
    { name: "母婴用品", value: 22.1 },
    { name: "家居家纺", value: 15.8 },
    { name: "美妆护理", value: 13.6 },
    { name: "箱包鞋靴", value: 9.7 },
  ],
  hotProducts: [
    { name: "夏款雪纺孕妇裙", category: "母婴用品", heat: 98.2, seller: "s78718" },
    { name: "轻奢通勤衬衫", category: "女装服饰", heat: 95.4, seller: "s10521" },
    { name: "高支棉床笠四件套", category: "家居家纺", heat: 93.1, seller: "s23876" },
    { name: "修护焕亮精华乳", category: "美妆护理", heat: 91.7, seller: "s64221" },
    { name: "真皮通勤托特包", category: "箱包鞋靴", heat: 89.6, seller: "s33007" },
  ],
};

const productData = {
  categoryTrend: {
    labels: dateLabels,
    series: [
      { name: "女装服饰", data: [31, 33, 34, 36, 38, 39, 41] },
      { name: "母婴用品", data: [24, 25, 27, 26, 29, 30, 31] },
      { name: "家居家纺", data: [19, 20, 20, 21, 22, 24, 25] },
    ],
  },
  brandRanking: [
    { name: "b26844", value: 91.2 },
    { name: "b10209", value: 88.5 },
    { name: "b44431", value: 84.8 },
    { name: "b72116", value: 79.4 },
    { name: "b53028", value: 76.2 },
  ],
  sellerRanking: [
    { name: "s78718", visits: 82310, items: 126, score: 96 },
    { name: "s10521", visits: 79200, items: 108, score: 93 },
    { name: "s23876", visits: 73110, items: 97, score: 90 },
    { name: "s64221", visits: 68880, items: 88, score: 87 },
  ],
  productCards: [
    { title: "夏款 洋装 孕妇装 彩条雪纺孕妇裙", category: "16-2787", brand: "b26844", seller: "s78718", image: "http://img01.taobaocdn.com/bao/uploaded/i3/16405022221355071/T16hymXE0cXXXXXXXX_!!0-item_pic.jpg" },
    { title: "韩版修身通勤西装外套", category: "16-1501", brand: "b10209", seller: "s10521", image: "" },
    { title: "高密亲肤四件套", category: "50008165-50008167", brand: "b44431", seller: "s23876", image: "" },
  ],
};

const reviewData = {
  sentiment: [
    { name: "正向评价", value: 72 },
    { name: "中性评价", value: 19 },
    { name: "负向评价", value: 9 },
  ],
  trend: {
    labels: dateLabels,
    total: [18200, 19410, 20150, 21340, 22520, 24180, 25610],
    negative: [1500, 1480, 1590, 1620, 1710, 1805, 1930],
  },
  keywords: [
    { word: "做工", value: 98 },
    { word: "质量", value: 91 },
    { word: "价格", value: 86 },
    { word: "物流", value: 72 },
    { word: "尺码", value: 69 },
    { word: "颜色", value: 58 },
  ],
  issues: [
    { topic: "价格偏高", rate: "32%" },
    { topic: "尺码偏差", rate: "21%" },
    { topic: "发货较慢", rate: "18%" },
    { topic: "图片色差", rate: "15%" },
  ],
};

const behaviorData = {
  actionShare: [
    { name: "点击", value: 84 },
    { name: "收藏", value: 8 },
    { name: "加购", value: 5 },
    { name: "购买", value: 3 },
  ],
  timeHeatmap: {
    hours: hourLabels,
    values: [16, 28, 66, 84, 73, 59, 31],
  },
  userSegments: [
    { name: "高活跃用户", value: 18500 },
    { name: "潜力用户", value: 36200 },
    { name: "沉默回流用户", value: 14900 },
    { name: "新访客", value: 28700 },
  ],
  tables: [
    { itemId: "3903192", userId: "u6276408", actionType: "click", actionTime: "2013/8/26 10:41", dt: "2013-08-26" },
    { itemId: "5283182", userId: "u3475225", actionType: "collect", actionTime: "2013/8/26 12:13", dt: "2013-08-26" },
    { itemId: "5647679", userId: "u2925697", actionType: "cart", actionTime: "2013/8/26 13:45", dt: "2013-08-26" },
    { itemId: "6963038", userId: "u1187281", actionType: "buy", actionTime: "2013/8/26 20:27", dt: "2013-08-26" },
  ],
};

const modelData = {
  models: [
    { name: "智能推荐接口", status: "待接入", desc: "预留推荐结果与商品召回接口。" },
    { name: "销量预测接口", status: "待接入", desc: "预留时间序列预测结果与库存决策接口。" },
    { name: "评论情绪接口", status: "可替换", desc: "当前以前处理统计结果占位，后续可切换 NLP 服务。" },
  ],
  metrics: [
    { label: "接口标准", value: "RESTful / JSON" },
    { label: "返回时延目标", value: "< 300ms" },
    { label: "数据刷新策略", value: "离线预处理 + 定时同步" },
  ],
};

const systemData = {
  statusCards: [
    { name: "KES 应用接入", status: "已打通", tone: "success", detail: "基于 server.json 与 appPrefix 请求链路。" },
    { name: "KingbaseES 数据层", status: "待联调", tone: "warning", detail: "需按 .kesplus RESTful/SQL 元数据补齐后端映射。" },
    { name: "模型服务网关", status: "已预留", tone: "info", detail: "前端接口命名空间已独立，便于后续挂载。" },
  ],
  preprocess: [
    "行为日志按天、小时、类目、品牌、商家预聚合，避免前端直查大表。",
    "评论文本先做清洗、分词、主题归类与情绪标注，只输出轻量分析结果。",
    "商品标题和类目编码做标准化映射，减少页面层临时计算。",
  ],
};

export function getDecisionMockData(key) {
  const mapper = {
    overview: overviewData,
    productInsight: productData,
    reviewInsight: reviewData,
    behaviorInsight: behaviorData,
    modelInsight: modelData,
    systemStatus: systemData,
  };
  return mapper[key];
}
