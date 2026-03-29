

import _d计算机设计大赛NewFinancialSystem01SrcKesplusPluginLayoutViewsIndex from 'D:/计算机设计大赛/new/Financial_system_01/src/.kesplus/plugin-layout/views/index.vue'
import _homePageOdsUserActionLogIndex from 'D:/计算机设计大赛/new/Financial_system_01/src/views/home-page/ods-user-action-log/index.vue'
import _homePageTOdsUserActionLogIndex from 'D:/计算机设计大赛/new/Financial_system_01/src/views/home-page/t-ods-user-action-log/index.vue'
import _home from 'D:/计算机设计大赛/new/Financial_system_01/src/views/home.vue'
import _loginIndex from 'D:/计算机设计大赛/new/Financial_system_01/src/views/login/index.vue'
import _viewsSalesForecastOverview from 'D:/计算机设计大赛/new/Financial_system_01/src/views/salesForecast/overview.vue'
import _viewsSalesForecastDaily from 'D:/计算机设计大赛/new/Financial_system_01/src/views/salesForecast/daily.vue'
import _viewsSalesForecastByProduct from 'D:/计算机设计大赛/new/Financial_system_01/src/views/salesForecast/by-product.vue'
import _viewsSalesForecastAccuracy from 'D:/计算机设计大赛/new/Financial_system_01/src/views/salesForecast/accuracy.vue'
import _viewsRfmAnalysisOverview from 'D:/计算机设计大赛/new/Financial_system_01/src/views/rfmAnalysis/overview.vue'
import _viewsRfmAnalysisSegments from 'D:/计算机设计大赛/new/Financial_system_01/src/views/rfmAnalysis/segments.vue'
import _viewsRfmAnalysisRanking from 'D:/计算机设计大赛/new/Financial_system_01/src/views/rfmAnalysis/ranking.vue'
import _viewsRfmAnalysisCustomer from 'D:/计算机设计大赛/new/Financial_system_01/src/views/rfmAnalysis/customer.vue'
import _viewsUserBehaviorRecommendationOverview from 'D:/计算机设计大赛/new/Financial_system_01/src/views/userBehaviorRecommendation/overview.vue'
import _viewsUserBehaviorRecommendationTrend from 'D:/计算机设计大赛/new/Financial_system_01/src/views/userBehaviorRecommendation/trend.vue'
import _viewsUserBehaviorRecommendationPersonal from 'D:/计算机设计大赛/new/Financial_system_01/src/views/userBehaviorRecommendation/personal.vue'
import _viewsUserBehaviorRecommendationHot from 'D:/计算机设计大赛/new/Financial_system_01/src/views/userBehaviorRecommendation/hot.vue'
import _viewsUserBehaviorRecommendationSimilar from 'D:/计算机设计大赛/new/Financial_system_01/src/views/userBehaviorRecommendation/similar.vue'
import _d计算机设计大赛NewFinancialSystem01SrcKesplusPluginLayoutViews403 from 'D:/计算机设计大赛/new/Financial_system_01/src/.kesplus/plugin-layout/views/403.vue'
import _d计算机设计大赛NewFinancialSystem01SrcKesplusPluginLayoutViews404 from 'D:/计算机设计大赛/new/Financial_system_01/src/.kesplus/plugin-layout/views/404.vue'
import _d计算机设计大赛NewFinancialSystem01SrcKesplusPluginLayoutViews429 from 'D:/计算机设计大赛/new/Financial_system_01/src/.kesplus/plugin-layout/views/429.vue'

export function getRoutes() {
  const routes = [
  {
    "path": "/",
    "component": _d计算机设计大赛NewFinancialSystem01SrcKesplusPluginLayoutViewsIndex,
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
        "component": _viewsSalesForecastOverview,
        "meta": {
          "title": "预测概览",
          "icon": "TrendCharts"
        }
      },
      {
        "path": "/salesForecast/daily",
        "component": _viewsSalesForecastDaily,
        "meta": {
          "title": "日粒度预测",
          "icon": "Calendar"
        }
      },
      {
        "path": "/salesForecast/by-product",
        "component": _viewsSalesForecastByProduct,
        "meta": {
          "title": "商品维预测",
          "icon": "Goods"
        }
      },
      {
        "path": "/salesForecast/accuracy",
        "component": _viewsSalesForecastAccuracy,
        "meta": {
          "title": "预测准确率",
          "icon": "Finished"
        }
      },
      {
        "path": "/rfmAnalysis/overview",
        "component": _viewsRfmAnalysisOverview,
        "meta": {
          "title": "RFM概览",
          "icon": "User"
        }
      },
      {
        "path": "/rfmAnalysis/segments",
        "component": _viewsRfmAnalysisSegments,
        "meta": {
          "title": "客户分群",
          "icon": "Grid"
        }
      },
      {
        "path": "/rfmAnalysis/ranking",
        "component": _viewsRfmAnalysisRanking,
        "meta": {
          "title": "客户排名",
          "icon": "Rank"
        }
      },
      {
        "path": "/rfmAnalysis/customer",
        "component": _viewsRfmAnalysisCustomer,
        "meta": {
          "title": "客户详情",
          "icon": "UserFilled"
        }
      },
      {
        "path": "/userBehaviorRecommendation/overview",
        "component": _viewsUserBehaviorRecommendationOverview,
        "meta": {
          "title": "行为概览",
          "icon": "DataAnalysis"
        }
      },
      {
        "path": "/userBehaviorRecommendation/trend",
        "component": _viewsUserBehaviorRecommendationTrend,
        "meta": {
          "title": "行为趋势",
          "icon": "TrendCharts"
        }
      },
      {
        "path": "/userBehaviorRecommendation/personal",
        "component": _viewsUserBehaviorRecommendationPersonal,
        "meta": {
          "title": "商品推荐",
          "icon": "Goods"
        }
      },
      {
        "path": "/userBehaviorRecommendation/hot",
        "component": _viewsUserBehaviorRecommendationHot,
        "meta": {
          "title": "热门推荐",
          "icon": "Star"
        }
      },
      {
        "path": "/userBehaviorRecommendation/similar",
        "component": _viewsUserBehaviorRecommendationSimilar,
        "meta": {
          "title": "相似商品",
          "icon": "Connection"
        }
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
    "component": _d计算机设计大赛NewFinancialSystem01SrcKesplusPluginLayoutViews403,
    "meta": {
      "title": "403",
      "navigation": null,
      "isHide": true
    }
  },
  {
    "path": "/404",
    "name": "Exception404",
    "component": _d计算机设计大赛NewFinancialSystem01SrcKesplusPluginLayoutViews404,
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
    "component": _d计算机设计大赛NewFinancialSystem01SrcKesplusPluginLayoutViews429,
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

