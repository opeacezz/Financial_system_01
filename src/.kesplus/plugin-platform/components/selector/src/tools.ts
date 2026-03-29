import { request } from "@kesplus/kesplus";
import { useCachedFetcher } from "../../../utils/fetcher";


export interface IUserInfo {
  deptName: string;
  email: string;
  id: string;
  phone?: string;
  realName: string;
  userCode: string;
  username: string;
}

const userInfoFetcher = useCachedFetcher<IUserInfo>({
  max: 100,
  ttl: 5 * 60 * 1000, // 5分钟过期时间
  fetcher: async (ids: string[]) => {
    const arr: IUserInfo[] = (await request.get("/system/user/ids", { params: { ids: ids.join(",") } })) || [];
    return arr.reduce((pre, cur) => {
      pre[cur.id] = cur;
      return pre;
    }, {} as Record<string, IUserInfo>);
  },
});

/**
 * 根据ids获取用户信息，包括部门、邮箱、姓名等
 * @param ids 用户ids
 * @returns 简单起见，按顺序返回了去空的数组信息，如果有需要取空值的，可二次加工处理
 */
export async function getUsersByIds(ids: string[]): Promise<IUserInfo[]> {
  const map = await userInfoFetcher.getItems(ids);
  return ids.map((id) => {
    return map[id];
  }).filter(Boolean);
}

export async function getUserById(id: string): Promise<IUserInfo | undefined> {
  return userInfoFetcher.getItem(id);
}
