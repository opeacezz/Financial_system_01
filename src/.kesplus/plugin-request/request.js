import {
  ApplyPluginsType,
  plugin,
  refreshToken,
  logout,
  getRouter,
} from "@kesplus/kesplus";
import { useRequest, setGlobalOptions, usePagination } from "vue-request";
import { createRequest, RequestInstance } from "@kesplus/request";
import { ElMessage } from "element-plus";
import { initialState } from "@@/initialState";
import { useUserInfo } from "@@/plugin-login/store";
import debounce from "lodash-es/debounce";
import qs from 'qs';
import { kDebounce } from "@@/plugin-platform/utils/tools";
import  isEmpty  from "lodash-es/isEmpty";
import hash from 'object-hash'
import pMemoize from "p-memoize"
import ExpiryMap from "expiry-map"

const showRequestErrorMessage = debounce(
  (message) => {
    ElMessage({
      message: message,
      grouping: true,
      type: "error",
      showClose: true,
      duration: 15000,
    });
  },
  500,
  {
    leading: false,
    maxWait: 200,
  }
);
// 是否正在刷新的标记
let isRefreshing = false;
//重试队列
let requests = [];
/**
 * 配置全局 Vue Request 请求
 */
setGlobalOptions({
  loadingDelay: 200,
  loadingKeep: 500,
  debounceInterval: 200,
  throttleInterval: 500,
  manual: true,
});
function getRequestInstance() {
  if (RequestInstance.instance) return RequestInstance.instance;
  const config = plugin.applyPlugins({
    key: "defineRequestConfig",
    type: ApplyPluginsType.modify,
    initialValue: {
        timeout: 10000000000,
        baseURL: "/api",
    },
  });
  const model = initialState;
  Object.assign(model, { baseUrl: "/api" });
  const axiosInstance = createRequest(
    {
        appPrefix:true,
        ...config,
        paramsSerializer:function(params){
            return qs.stringify(params,{ arrayFormat:"comman" })
        }
    },
    () => Promise.resolve(initialState.appCode),
    () => Promise.resolve(initialState?.appInfo.id),
    () => Promise.resolve(""),
    () => Promise.resolve(""),
    () => Promise.resolve(useUserInfo().value.token),
    (msg) => {
      if(msg !== "未登录"){
        showRequestErrorMessage(msg);
        throw new Error(msg);
      }
    },
    (res) => {
      if (res.data.hasOwnProperty("code")) {
        if (
          res.data.code === "kesplus_token_601"
        ) {
          // 刷新接口的TOKEN也过期, 等价kesplus_token_603
          if (res.config.url?.endsWith?.('/kesplus/token/refresh')) {
            res.config.ignoreError = true
            res.config.ingoreError = true
            return res
          }
          res.config.appPrefix = false;
          if (!isRefreshing) {
            isRefreshing = true;
            return refreshToken()
              .then(({ token }) => {
                requests.forEach((cb) => cb(token));
                requests = []; // 重新请求完清空
                res.config.headers["kes-token"] = `${token}`;
                return RequestInstance.instance(res.config);
              })
              .catch((error) => {
                logout();
                return Promise.reject(error.message);
              })
              .finally(() => {
                isRefreshing = false;
              });
          } else {
            return new Promise((resolve) => {
              requests.push((token) => {
                res.config.headers["kes-token"] = `${token}`;
                resolve(RequestInstance.instance(res.config));
              });
            });
          }
        }
        // 登录过期
        if ((["kesplus_token_603","kesplus_token_401","kesplus_user_1001"]).includes(res.data.code)) {
          logout();
          return Promise.reject(res);
        }
      }
      return res;
    }
  );
  axiosInstance.interceptors.response.handlers.unshift({
    rejected: (err) => {
      const { response } = err || {}
      // too many request
      if (response?.status === 429) {
        const router = getRouter();
        router.push("/429");
      }
      return Promise.reject(err)
    },
  });
  if(import.meta.env.clientId){
    axiosInstance.defaults.headers['clientId'] = import.meta.env.clientId
  }
  return axiosInstance;
}
const mergeOption = (axiosOptions = {}) => {
  if (axiosOptions.appPrefix === undefined) {
    return { ...axiosOptions, appPrefix: true };
  }
  return axiosOptions || {};
};
const mergePagination = (result, params, swrOptions) => {
  const pageResult = result(params).then((data) => {
    const other = data.totalElements % (params.pageSize||10) > 0 ? 1 : 0;
    return {
      ...data,
      totalPage: Math.floor(data.totalElements / (params.pageSize||10)) + other,
    };
  });
  return usePagination(() => pageResult, {
    currentKey: "pageIndex",
    pageSizeKey: "pageSize",
    totalKey: "totalElements",
    totalPageKey: "totalPage",
    ...swrOptions,
  });
};
  /**
 * 具备 SWR 的GET请求
 * @param { string } 请求地址
 * @param { AxiosRequestConfig<T> } axios 请求配置 [axiosOptions = { appPrefix:true,responseInfo:false,ignoreError:false,withoutAppCode:false  }]
 */
export const useGet = (
    url,
    axiosOptions = {},
    swrOptions = {},
    pagination = false
) => {
    const requestInstance = getRequestInstance();
    const result = (_params) => {
        if (typeof url === "function") {
            return requestInstance.get(url(), {
                _params,
                ...mergeOption(axiosOptions),
            });
        }
        return requestInstance.get(url, {
            _params,
            ...mergeOption(axiosOptions),
        });
    };
    if (pagination) {
        return mergePagination(result, swrOptions);
    } else {
        return useRequest(result, swrOptions);
    }
};

/**
 * 发送POST请求
 * @param {*} url
 * @param {*} data
 * @param {*} axiosOptions
 * @param {*} swrOptions
 * @returns
 */
export const usePost = (url, axiosOptions = {}, swrOptions = {}) => {
    const requestInstance = getRequestInstance();
    const result = (data) => {
        if (typeof url === "function") {
            return requestInstance.post(url(), data, {
                ...mergeOption(axiosOptions),
            });
        } else {
            return requestInstance.post(url, data, {
                ...mergeOption(axiosOptions),
            });
        }
    }
    return useRequest(result, swrOptions);
};

/**
 * 发送Put请求
 * @param {*} url
 * @param {*} data
 * @param {*} axiosOptions
 * @param {*} swrOptions
 * @returns
 */
export const usePut = (url, axiosOptions = {}, swrOptions = {}) => {
    const requestInstance = getRequestInstance();
    const result = (data) => {
        if (typeof url === "function") {
            return requestInstance.put(url(), data, {
                ...mergeOption(axiosOptions),
            });
        } else {
            requestInstance.put(url, data, {
                ...mergeOption(axiosOptions),
            });
        }
    }
    return useRequest(result, swrOptions);
};

/**
 * 发送删除请求
 * @param {Stingr} url
 * @param {*} params
 * @param {*} axiosOptions
 * @param {*} swrOptions
 * @returns
 */
export const useDelete = (url, axiosOptions = {}, swrOptions = {}) => {
    const requestInstance = getRequestInstance();
    const result = (params) => {
        if (typeof url === "function") {
            return requestInstance.delete(url, {
                ...mergeOption(axiosOptions),
                params,
            });
        }
        return requestInstance.delete(url, {
            ...mergeOption(axiosOptions),
            params,
        });
    }
    return useRequest(result, swrOptions);
};
const _request = getRequestInstance();


/**
 * 包装合并请求
 * @param {*} requestFn  请求的函数
 * @param { string } key 请求的key
 * @param  {...any} args 请求的参数
 */
export function combineRequest(requestFn,defaultValue) {
  const cacheStore = new Map();
  const pendingStore = new Map();
  const fetch = kDebounce(requestFn,2000)
  return async function (key,...args) {
    console.log(key,...args)
    if (isEmpty(key)) {
      return Promise.resolve(defaultValue)
    }
    if (!cacheStore.has(key)) {
      pendingStore.set(key, ...args)
    } else {
      console.log(cacheStore)
      return Promise.resolve(cacheStore.get(key))
    }
    const data = await fetch(pendingStore)
    if (isEmpty(data)) {
      return Promise.resolve(defaultValue)
    }
    Reflect.ownKeys(data).forEach((_key)=>{
      cacheStore.set(_key,data[_key])
    })
    Array.from(pendingStore).forEach((_key)=>{
      if(cacheStore.has(_key)){
        pendingStore.delete(_key)
      }
    })
    if(pendingStore.size > 0){
      return await fetch(pendingStore)
    }
    return cacheStore.get(key)
  }
}

const cache = new ExpiryMap(3000)

export const request = {
  ..._request,
  get:pMemoize(_request.get,{ cache,cacheKey:hash })
}

export { useRequest }
