/**
 * 标准 GET + vue-request，查询参数走 Axios 的 params（会出现在 URL Query）。
 *
 * 说明：KES Plus 生成到 src/.kesplus 的 useGet 历史上使用 _params，Axios 不识别，导致 topK、
 * category、userId、日期等永远发不出去。临时目录在「重新生成/升级」时可能被覆盖。
 * 业务 hooks 应优先使用本方法，不依赖生成文件里的实现。
 *
 * 官方插件扩展可参考：addPluginExports / 本地插件 register（见金仓文档「插件 API」）：
 * https://docs.kingbase.com.cn/KESPlus/resources/frontend/plugins/dev/api.html
 */

import { useRequest } from "vue-request";
import { request } from "@kesplus/kesplus";

/**
 * @param {string} url 如 /userBehaviorRecommendation/hot
 * @param {import('axios').AxiosRequestConfig} [axiosOptions] 额外 axios 配置（会与 params 合并）
 * @param {import('vue-request').Options} [swrOptions] vue-request 选项，常用 defaultParams: [{}]
 */
export function useKesGet(url, axiosOptions = {}, swrOptions = {}) {
  const { defaultParams = [{}], ...restSwr } = swrOptions;
  return useRequest(
    (runtimeParams) => {
      const base = axiosOptions && typeof axiosOptions === "object" ? axiosOptions : {};
      const extra =
        runtimeParams && typeof runtimeParams === "object" && !Array.isArray(runtimeParams)
          ? runtimeParams
          : {};
      return request.get(url, {
        ...base,
        appPrefix: base.appPrefix !== false,
        params: { ...(base.params || {}), ...extra },
      });
    },
    {
      manual: true,
      debounceInterval: undefined,
      throttleInterval: undefined,
      defaultParams,
      ...restSwr,
    }
  );
}
