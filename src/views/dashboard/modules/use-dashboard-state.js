import { computed, ref } from "vue";
import { getDecisionMockData } from "../api/mock-data";
import { menuTitleMap } from "./menu";

export function useDashboardState() {
  const activeMenu = ref("overview");
  const keyword = ref("");

  const currentTitle = computed(() => menuTitleMap[activeMenu.value] || "首页总览");
  const breadcrumb = computed(() => ["控制台", currentTitle.value]);

  const overview = computed(() => getDecisionMockData("overview"));
  const productInsight = computed(() => getDecisionMockData("productInsight"));
  const reviewInsight = computed(() => getDecisionMockData("reviewInsight"));
  const behaviorInsight = computed(() => getDecisionMockData("behaviorInsight"));
  const modelInsight = computed(() => getDecisionMockData("modelInsight"));
  const systemStatus = computed(() => getDecisionMockData("systemStatus"));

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
  };
}
