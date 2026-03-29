import { plugin, ApplyPluginsType } from '@@/core/coreExports';
import { initialState } from '@@/initialState';
import { request } from "@kesplus/kesplus"

export default () => {
    const initConfig = {"footer":"Created by KESPLUSFE","theme":"light","isIsDark":false,"topBar":"#fff","topBarColor":"#1a1a1c","menuBar":"#001529","menuBarColor":"#ccc","menuBarActiveColor":"#fff","menuBarActiveBackgroundColor":"#0960bd","menuBarBackgroundSubMenu":"#0c2135","menuBarTextColor":"#c4c4c4","columnsMenuBar":"rgba(0, 0, 0, 0.04)","columnsMenuBarColor":"#001529","isCollapse":false,"isUniqueOpened":true,"isFixedHeader":true,"isShowLogo":true,"isShowLogoChange":false,"isBreadcrumb":true,"isTagsview":true,"isBreadcrumbIcon":true,"isTagsviewIcon":true,"isSortableTagsView":true,"isShareTagsView":true,"isFooter":true,"tagsStyle":"tags-style-one","animation":"opacitys","columnsAsideStyle":"columns-round","columnsAsideLayout":"columns-vertical","footerPosition":"bottom","themes":[{"label":"简蓝","value":"light"}],"menus":[{"name":"工作台","icon":"HomeFilled","url":"/home"}]}
    const runtimeConfig = plugin.applyPlugins({
        key: 'defineLayoutConfig',
        type: ApplyPluginsType.modify,
        initialValue: initConfig,
        args: {
            initialState
        }
    });
    return {...initConfig,...runtimeConfig||{} };
};
export const requestConfig = async () => {
    let serverConfig
    async function query (){
        if (!serverConfig) {
            // await init()
            serverConfig = await request.get(`/kesplus/app/config/${initialState.appCode}`,{ appPrefix:true })
        }
    }
    await query()
    return serverConfig
}
