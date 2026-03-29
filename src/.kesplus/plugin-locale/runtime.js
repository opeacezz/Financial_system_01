import { plugin } from "@@/core/coreExports";
// eslint-disable-next-line import/extensions
import { useI18n, locale, install, i18n } from "./core";
// import SelectLang from './views/SelectLang.vue';

// 共享出去
plugin.share("locale", { useI18n, locale, i18n });

export function onAppCreated({ app }) {
    install(app);
}
