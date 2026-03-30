

import _cUsersMaoxiDesktop新建文件夹2FinancialSystem01SrcKesplusPluginLayoutViewsIndex from 'C:/Users/maoxi/Desktop/新建文件夹 (2)/Financial_system_01/src/.kesplus/plugin-layout/views/index.vue'
import _homePageOdsUserActionLogIndex from 'C:/Users/maoxi/Desktop/新建文件夹 (2)/Financial_system_01/src/views/home-page/ods-user-action-log/index.vue'
import _homePageTOdsUserActionLogIndex from 'C:/Users/maoxi/Desktop/新建文件夹 (2)/Financial_system_01/src/views/home-page/t-ods-user-action-log/index.vue'
import _rfmAnalysisCustomerIndex from 'C:/Users/maoxi/Desktop/新建文件夹 (2)/Financial_system_01/src/views/rfmAnalysis/customer/index.vue'
import _rfmAnalysisOverviewIndex from 'C:/Users/maoxi/Desktop/新建文件夹 (2)/Financial_system_01/src/views/rfmAnalysis/overview/index.vue'
import _rfmAnalysisRankingIndex from 'C:/Users/maoxi/Desktop/新建文件夹 (2)/Financial_system_01/src/views/rfmAnalysis/ranking/index.vue'
import _rfmAnalysisSegmentsIndex from 'C:/Users/maoxi/Desktop/新建文件夹 (2)/Financial_system_01/src/views/rfmAnalysis/segments/index.vue'
import _salesForecastAccuracyIndex from 'C:/Users/maoxi/Desktop/新建文件夹 (2)/Financial_system_01/src/views/salesForecast/accuracy/index.vue'
import _salesForecastByProductIndex from 'C:/Users/maoxi/Desktop/新建文件夹 (2)/Financial_system_01/src/views/salesForecast/by-product/index.vue'
import _salesForecastDailyIndex from 'C:/Users/maoxi/Desktop/新建文件夹 (2)/Financial_system_01/src/views/salesForecast/daily/index.vue'
import _salesForecastOverviewIndex from 'C:/Users/maoxi/Desktop/新建文件夹 (2)/Financial_system_01/src/views/salesForecast/overview/index.vue'
import _userBehaviorRecommendationHotIndex from 'C:/Users/maoxi/Desktop/新建文件夹 (2)/Financial_system_01/src/views/userBehaviorRecommendation/hot/index.vue'
import _userBehaviorRecommendationOverviewIndex from 'C:/Users/maoxi/Desktop/新建文件夹 (2)/Financial_system_01/src/views/userBehaviorRecommendation/overview/index.vue'
import _userBehaviorRecommendationPersonalIndex from 'C:/Users/maoxi/Desktop/新建文件夹 (2)/Financial_system_01/src/views/userBehaviorRecommendation/personal/index.vue'
import _userBehaviorRecommendationSimilarIndex from 'C:/Users/maoxi/Desktop/新建文件夹 (2)/Financial_system_01/src/views/userBehaviorRecommendation/similar/index.vue'
import _userBehaviorRecommendationTrendIndex from 'C:/Users/maoxi/Desktop/新建文件夹 (2)/Financial_system_01/src/views/userBehaviorRecommendation/trend/index.vue'
import _home from 'C:/Users/maoxi/Desktop/新建文件夹 (2)/Financial_system_01/src/views/home.vue'
import _loginIndex from 'C:/Users/maoxi/Desktop/新建文件夹 (2)/Financial_system_01/src/views/login/index.vue'
import _cUsersMaoxiDesktop新建文件夹2FinancialSystem01SrcKesplusPluginLayoutViews403 from 'C:/Users/maoxi/Desktop/新建文件夹 (2)/Financial_system_01/src/.kesplus/plugin-layout/views/403.vue'
import _cUsersMaoxiDesktop新建文件夹2FinancialSystem01SrcKesplusPluginLayoutViews404 from 'C:/Users/maoxi/Desktop/新建文件夹 (2)/Financial_system_01/src/.kesplus/plugin-layout/views/404.vue'
import _cUsersMaoxiDesktop新建文件夹2FinancialSystem01SrcKesplusPluginLayoutViews429 from 'C:/Users/maoxi/Desktop/新建文件夹 (2)/Financial_system_01/src/.kesplus/plugin-layout/views/429.vue'

export function getRoutes() {
  const routes = [
  {
    "path": "/",
    "component": _cUsersMaoxiDesktop新建文件夹2FinancialSystem01SrcKesplusPluginLayoutViewsIndex,
    "children": [
      {
        "path": "/home-page/ods-user-action-log",
        "component": _homePageOdsUserActionLogIndex,
        "name": "home-page_ods-user-action-log_index",
        "meta": {
          "title": "用户行为分析"
        },
        "count": 14
      },
      {
        "path": "/home-page/t-ods-user-action-log",
        "component": _homePageTOdsUserActionLogIndex,
        "name": "home-page_t-ods-user-action-log_index",
        "meta": {
          "title": "用户行为日志表"
        },
        "count": 14
      },
      {
        "path": "/rfmanalysis/customer",
        "component": _rfmAnalysisCustomerIndex,
        "name": "rfmCustomer",
        "meta": {
          "name": "rfmCustomer",
          "title": "客户详情",
          "icon": "UserFilled",
          "isKeepAlive": true
        },
        "count": 14
      },
      {
        "path": "/rfmanalysis/overview",
        "component": _rfmAnalysisOverviewIndex,
        "name": "rfmOverview",
        "meta": {
          "name": "rfmOverview",
          "title": "RFM概览",
          "icon": "User",
          "isKeepAlive": true
        },
        "count": 14
      },
      {
        "path": "/rfmanalysis/ranking",
        "component": _rfmAnalysisRankingIndex,
        "name": "rfmRanking",
        "meta": {
          "name": "rfmRanking",
          "title": "客户排名",
          "icon": "Rank",
          "isKeepAlive": true
        },
        "count": 14
      },
      {
        "path": "/rfmanalysis/segments",
        "component": _rfmAnalysisSegmentsIndex,
        "name": "rfmSegments",
        "meta": {
          "name": "rfmSegments",
          "title": "客户分群",
          "icon": "Grid",
          "isKeepAlive": true
        },
        "count": 14
      },
      {
        "path": "/salesforecast/accuracy",
        "component": _salesForecastAccuracyIndex,
        "name": "salesForecastAccuracy",
        "meta": {
          "name": "salesForecastAccuracy",
          "title": "预测准确率",
          "icon": "Finished",
          "isKeepAlive": true
        },
        "count": 14
      },
      {
        "path": "/salesforecast/by-product",
        "component": _salesForecastByProductIndex,
        "name": "salesForecastByProduct",
        "meta": {
          "name": "salesForecastByProduct",
          "title": "商品维预测",
          "icon": "Goods",
          "isKeepAlive": true
        },
        "count": 14
      },
      {
        "path": "/salesforecast/daily",
        "component": _salesForecastDailyIndex,
        "name": "salesForecastDaily",
        "meta": {
          "name": "salesForecastDaily",
          "title": "日粒度预测",
          "icon": "Calendar",
          "isKeepAlive": true
        },
        "count": 14
      },
      {
        "path": "/salesforecast/overview",
        "component": _salesForecastOverviewIndex,
        "name": "salesForecastOverview",
        "meta": {
          "name": "salesForecastOverview",
          "title": "预测概览",
          "icon": "TrendCharts",
          "isKeepAlive": true
        },
        "count": 14
      },
      {
        "path": "/userbehaviorrecommendation/hot",
        "component": _userBehaviorRecommendationHotIndex,
        "name": "hotRecommend",
        "meta": {
          "name": "hotRecommend",
          "title": "热门推荐",
          "icon": "Star",
          "isKeepAlive": true
        },
        "count": 14
      },
      {
        "path": "/userbehaviorrecommendation/overview",
        "component": _userBehaviorRecommendationOverviewIndex,
        "name": "behaviorOverview",
        "meta": {
          "name": "behaviorOverview",
          "title": "行为概览",
          "icon": "DataAnalysis",
          "isKeepAlive": true
        },
        "count": 14
      },
      {
        "path": "/userbehaviorrecommendation/personal",
        "component": _userBehaviorRecommendationPersonalIndex,
        "name": "personalRecommend",
        "meta": {
          "name": "personalRecommend",
          "title": "商品推荐",
          "icon": "Goods",
          "isKeepAlive": true
        },
        "count": 14
      },
      {
        "path": "/userbehaviorrecommendation/similar",
        "component": _userBehaviorRecommendationSimilarIndex,
        "name": "similarRecommend",
        "meta": {
          "name": "similarRecommend",
          "title": "相似商品",
          "icon": "Connection",
          "isKeepAlive": true
        },
        "count": 14
      },
      {
        "path": "/userbehaviorrecommendation/trend",
        "component": _userBehaviorRecommendationTrendIndex,
        "name": "behaviorTrend",
        "meta": {
          "name": "behaviorTrend",
          "title": "行为趋势",
          "icon": "TrendCharts",
          "isKeepAlive": true
        },
        "count": 14
      },
      {
        "path": "/home",
        "component": _home,
        "name": "home",
        "meta": {
          "name": "home",
          "title": "电子商务决策系统",
          "isKeepAlive": true,
          "icon": "HomeFilled",
          "isAffix": true
        },
        "count": 7
      },
      {
        "path": "/login",
        "component": _loginIndex,
        "name": "login_index",
        "meta": {
          "layout": {
            "navigation": null
          }
        },
        "count": 7
      },
      {
        "path": "/salesForecast/overview",
        "redirect": "/salesforecast/overview"
      },
      {
        "path": "/salesForecast/daily",
        "redirect": "/salesforecast/daily"
      },
      {
        "path": "/salesForecast/by-product",
        "redirect": "/salesforecast/by-product"
      },
      {
        "path": "/salesForecast/accuracy",
        "redirect": "/salesforecast/accuracy"
      },
      {
        "path": "/rfmAnalysis/overview",
        "redirect": "/rfmanalysis/overview"
      },
      {
        "path": "/rfmAnalysis/segments",
        "redirect": "/rfmanalysis/segments"
      },
      {
        "path": "/rfmAnalysis/ranking",
        "redirect": "/rfmanalysis/ranking"
      },
      {
        "path": "/rfmAnalysis/customer",
        "redirect": "/rfmanalysis/customer"
      },
      {
        "path": "/userBehaviorRecommendation/overview",
        "redirect": "/userbehaviorrecommendation/overview"
      },
      {
        "path": "/userBehaviorRecommendation/trend",
        "redirect": "/userbehaviorrecommendation/trend"
      },
      {
        "path": "/userBehaviorRecommendation/personal",
        "redirect": "/userbehaviorrecommendation/personal"
      },
      {
        "path": "/userBehaviorRecommendation/hot",
        "redirect": "/userbehaviorrecommendation/hot"
      },
      {
        "path": "/userBehaviorRecommendation/similar",
        "redirect": "/userbehaviorrecommendation/similar"
      }
    ],
    "redirect": "/home",
    "meta": {
      "title": "首页",
      "icon": "HomeFilled",
      "isHide": true
    }
  },
  {
    "path": "/403",
    "name": "Exception403",
    "component": _cUsersMaoxiDesktop新建文件夹2FinancialSystem01SrcKesplusPluginLayoutViews403,
    "meta": {
      "title": "403",
      "navigation": null,
      "isHide": true
    }
  },
  {
    "path": "/404",
    "name": "Exception404",
    "component": _cUsersMaoxiDesktop新建文件夹2FinancialSystem01SrcKesplusPluginLayoutViews404,
    "meta": {
      "title": "404",
      "layout": {
        "navigation": null
      },
      "isHide": true
    }
  },
  {
    "path": "/429",
    "name": "Exception429",
    "component": _cUsersMaoxiDesktop新建文件夹2FinancialSystem01SrcKesplusPluginLayoutViews429,
    "meta": {
      "title": "429",
      "navigation": null,
      "isHide": true,
      "anonymous": true
    }
  },
  {
    "path": "/:pathMatch(.*)",
    "redirect": "/404",
    "meta": {
      "isHide": true
    }
  }
];
  return routes;
}

