import getConfig, { requestConfig } from './helpers/getConfig';
import { useStorage } from '@vueuse/core'

import { access as accessApi } from '../plugin-access/core';
import { initialState } from '@@/initialState';
import * as icons from '@element-plus/icons-vue';
import { useRoutesList, useTagsViewRoutes } from "./views/store";
import { formatTwoStageRoutes, formatFlatteningRoutes } from "./views/utils/routes";
import { cloneDeep } from "lodash-es"
import { getRoutes } from "@@/core/routes/routes"
import { useLayoutStore } from "./views/store"

// 挂载 access 钩子
export const defineAccessConfig = (memo) => {
    const runtimeConfig = getConfig();
    return {
        unAccessHandler({ router, to, from, next }) {
            if (runtimeConfig.unAccessHandler && typeof runtimeConfig.unAccessHandler === 'function') {
                return runtimeConfig.unAccessHandler({
                    router,
                    to,
                    from,
                    next,
                });
            }
            if (to.meta?.anonymous) {
                next()
                return
            }
            next('/403');
        },
        noFoundHandler({ router, to, from, next }) {
            if (runtimeConfig.noFoundHandler && typeof runtimeConfig.noFoundHandler === 'function') {
                return runtimeConfig.noFoundHandler({
                    router,
                    to,
                    from,
                    next,
                });
            }
            next('/404');
        },
        ...memo,
    };
};

export const onAppCreated = async ({app}) =>{
    app.runWithContext(()=>{
        const config = getConfig()
        const storage = useStorage('kesplus-theme', config.theme ?? 'light')
        app.provide(Symbol.for('kesplus-theme'), storage)
        watch(storage, (theme) => {
            const classList = document.querySelector('html').classList
            config.themes.forEach(theme => {
                classList.remove(theme?.value ?? '')
            })
            classList.add(theme)
        }, { immediate: true })
    })
    for (const i in icons) {
		app.component(icons[i].name, icons[i]);
	}
}

export const onRouterCreated = ({ router }) => {
    const { setTagsViewRoutes } = useTagsViewRoutes();
    const { routesList } = useRoutesList();
    const routes = cloneDeep(router.getRoutes());
    routesList.value = routes;
    setTagsViewRoutes(routes);
};
