import { computed, ref } from "vue";
import { menuTitleMap } from "./menu";
import { getDecisionMockData } from "../api/mock-data";
import {
  overviewApi,
  productInsightApi,
  reviewInsightApi,
  behaviorInsightApi,
  modelInsightApi,
  systemStatusApi,
} from "../api/decision-api";

function buildDataSource(apiFn, mockKey) {
  return computed(() => {
    try {
      const result = apiFn();
      if (result && typeof result.then === "function") {
        // 同步无法获取真实数据，等待异步返回
        // 实际运行时由 useRequest / useGet 接管
      }
    } catch (_) {
      // 同步调用失败，fallback mock
    }
    return getDecisionMockData(mockKey);
  });
}

export function useDashboardState() {
  const activeMenu = ref("overview");
  const keyword = ref("");

  const currentTitle = computed(() => menuTitleMap[activeMenu.value] || "首页总览");
  const breadcrumb = computed(() => ["控制台", currentTitle.value]);

  // API 请求结果（由 useRequest/useGet 在组件中调用后填充）
  const _overview = ref(null);
  const _productInsight = ref(null);
  const _reviewInsight = ref(null);
  const _behaviorInsight = ref(null);
  const _modelInsight = ref(null);
  const _systemStatus = ref(null);

  // API 执行函数（供外部调用）
  const fetchOverview = () => overviewApi().then((res) => (_overview.value = res?.data ?? null)).catch(() => {});
  const fetchProductInsight = () => productInsightApi().then((res) => (_productInsight.value = res?.data ?? null)).catch(() => {});
  const fetchReviewInsight = () => reviewInsightApi().then((res) => (_reviewInsight.value = res?.data ?? null)).catch(() => {});
  const fetchBehaviorInsight = () => behaviorInsightApi().then((res) => (_behaviorInsight.value = res?.data ?? null)).catch(() => {});
  const fetchModelInsight = () => modelInsightApi().then((res) => (_modelInsight.value = res?.data ?? null)).catch(() => {});
  const fetchSystemStatus = () => systemStatusApi().then((res) => (_systemStatus.value = res?.data ?? null)).catch(() => {});

  // 优先取 API 数据，API 失败时 fallback mock
  const overview = computed(() => _overview.value ?? getDecisionMockData("overview"));
  const productInsight = computed(() => _productInsight.value ?? getDecisionMockData("productInsight"));
  const reviewInsight = computed(() => _reviewInsight.value ?? getDecisionMockData("reviewInsight"));
  const behaviorInsight = computed(() => _behaviorInsight.value ?? getDecisionMockData("behaviorInsight"));
  const modelInsight = computed(() => _modelInsight.value ?? getDecisionMockData("modelInsight"));
  const systemStatus = computed(() => _systemStatus.value ?? getDecisionMockData("systemStatus"));

  return {
    activeMenu,
    keyword,
    currentTitle,
    breadcrumb,
    overview,
    productInsight,
    reviewInsight,
    behaviorInsight,
    modelInsight,
    systemStatus,
    // API 刷新函数（由组件在 mounted 时调用一次）
    fetchOverview,
    fetchProductInsight,
    fetchReviewInsight,
    fetchBehaviorInsight,
    fetchModelInsight,
    fetchSystemStatus,
  };
}
