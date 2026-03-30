/**
 * KES Plus 配置文件
 * @see https://docs.kingbase.com.cn/KESPlus/advanced/route.html
 *
 * 约定式路由会把 path 转为小写；平台菜单里若仍为驼峰路径，需重定向到实际路由。
 */
export default {
    router: {
        mode: 'history',
        routes: [
            { path: '/salesForecast/overview', redirect: '/salesforecast/overview' },
            { path: '/salesForecast/daily', redirect: '/salesforecast/daily' },
            { path: '/salesForecast/by-product', redirect: '/salesforecast/by-product' },
            { path: '/salesForecast/accuracy', redirect: '/salesforecast/accuracy' },
            { path: '/rfmAnalysis/overview', redirect: '/rfmanalysis/overview' },
            { path: '/rfmAnalysis/segments', redirect: '/rfmanalysis/segments' },
            { path: '/rfmAnalysis/ranking', redirect: '/rfmanalysis/ranking' },
            { path: '/rfmAnalysis/customer', redirect: '/rfmanalysis/customer' },
            { path: '/userBehaviorRecommendation/overview', redirect: '/userbehaviorrecommendation/overview' },
            { path: '/userBehaviorRecommendation/trend', redirect: '/userbehaviorrecommendation/trend' },
            { path: '/userBehaviorRecommendation/personal', redirect: '/userbehaviorrecommendation/personal' },
            { path: '/userBehaviorRecommendation/hot', redirect: '/userbehaviorrecommendation/hot' },
            { path: '/userBehaviorRecommendation/similar', redirect: '/userbehaviorrecommendation/similar' },
        ],
    },
};
