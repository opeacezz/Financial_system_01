import { request } from "@kesplus/kesplus";
import { useCachedFetcher } from "../../utils/fetcher";

export interface IDictNode {
  code: string;
  id: string;
  isLeaf: boolean;
  labels?: string | null;
  name: string;
  parentId: string;
  shortName: string;
  sortNum: number;
  val: number | string | boolean;
}

export const dictFetcher = useCachedFetcher<IDictNode[]>({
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
});

export async function getDictWithCode(code: string) {
  return dictFetcher.getItem(code);
}

export async function getDictWithCodes(codes: string[]) {
  return dictFetcher.getItems(codes);
}
