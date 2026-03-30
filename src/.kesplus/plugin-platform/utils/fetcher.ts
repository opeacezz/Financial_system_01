import { LRUCache } from "lru-cache";
import { kDebounce } from "./tools";

export interface ICacheConfig {
  /** 最大缓存数量 */
  max: number;
  /** 过期时间，单位毫秒 */
  ttl: number;
  /** 根据 key值 请求接口，要求返回值必须是对象，如果是数组，请做转换。数据频繁变更的情况，不推荐使用 */
  fetcher: RequestFn;
  /**
   * 防抖时间，单位毫秒
   * @default 50
   */
  debounceTime?: number;
}

export type RequestFn = (ids: string[]) => Promise<Record<string, any>>;

/**
 * 聚合同一时间的请求，收集id或code整理请求一个接口
 * @param cacheConfig
 * @example
 * ```ts
  const dictFetcher = useCachedFetcher<IDictNode[]>({
    max: 100,
    ttl: 5 * 60 * 1000, // 5分钟过期时间
    fetcher: async (codes) => {
      return request.post(
        "/system/dictionary/list/codes",
        { codes },
        {
          appPrefix: true,
          ignoreError: true,
        },
      );
    },
  })
 * ```
 */
export function useCachedFetcher<T = any>(
  cacheConfig: ICacheConfig,
): {
    getItems: (ids: string[]) => Promise<Record<string, T>>;
    getItem: (id: string) => Promise<T | undefined>;
    clear: () => void;
  } {
  const { max, ttl, fetcher, debounceTime = 50 } = cacheConfig;

  const lruCache = new LRUCache<string, any>({ max, ttl });
  const cachedIds = new Set<string>();

  async function _fetch(): Promise<Record<string, any>> {
    const ids = [...cachedIds];
    if (ids.length === 0) {
      return {};
    }

    cachedIds.clear();
    try {
      const result = await fetcher(ids);
      // 更新缓存
      for (const key in result) {
        lruCache.set(key, result[key]);
      }
      return result || {};
    } catch (error) {
      console.error("批量获取失败:", error);
      return {};
    }
  }

  const fetchAll = kDebounce(_fetch, debounceTime);

  async function getItems(ids: string[]): Promise<Record<string, T> > {
    const map: Record<string, any> = {};
    if (!ids.length) {
      return map;
    }

    ids.forEach(id => {
      const user = lruCache.get(id);
      if (!user) {
        // 添加未命中缓存的ID到待处理集合
        cachedIds.add(id);
      } else {
        map[id] = user;
      }
    });
    if (ids.length === Object.keys(map).length) {
      return map;
    }

    const data: Record<string, any> = await fetchAll();
    ids.forEach((id) => {
      const user = lruCache.get(id)// 之所有不全从lruCache中读取，是因为lruCache有数量限制，可能会冲掉
        || data[id];
      if (user) {
        map[id] = user;
      }
    });
    return map;
  }

  async function getItem(id: string): Promise<T | undefined> {
    const items = await getItems([id]);
    return items[id];
  }

  function clear() {
    cachedIds.clear();
    lruCache.clear();
  }

  return { getItems, getItem, clear };
}
