

import _cUsersMaoxiDesktop新建文件夹2FinancialSystem01SrcKesplusPluginLayoutViewsIndex from 'C:/Users/maoxi/Desktop/新建文件夹 (2)/Financial_system_01/src/.kesplus/plugin-layout/views/index.vue'
import _homePageOdsUserActionLogIndex from 'C:/Users/maoxi/Desktop/新建文件夹 (2)/Financial_system_01/src/views/home-page/ods-user-action-log/index.vue'
import _homePageTOdsUserActionLogIndex from 'C:/Users/maoxi/Desktop/新建文件夹 (2)/Financial_system_01/src/views/home-page/t-ods-user-action-log/index.vue'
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

