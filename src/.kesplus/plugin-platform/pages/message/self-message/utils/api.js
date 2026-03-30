import { request, useUserInfo } from '@kesplus/kesplus'

const crudRoot = '/system/message'


/**
 *
 * @param {object} params
 * @param {string} params.id
 * @returns
 */
export function pageApi(params) {
  const userId = useUserInfo().value.id;
  return request.get(crudRoot.concat('/page'), { params: { ...params, userId }, appPrefix: true })
}


export function getLoginMessage(params) {
  const userId = useUserInfo().value.id;
  return request.get(crudRoot.concat('/login'), { params: { ...params, userId }, appPrefix: true })
}

export function getUnread(params) {
  const userId = useUserInfo().value.id;
  return request.get(crudRoot.concat('/statistics'), { params: { ...params, userId }, appPrefix: true })
}
export function changeMessageStatus(params, changeAll = false) {
  const userId = useUserInfo().value.id;
  return request.post(crudRoot.concat('/change/status'), { ...params, userId, changeAll }, { appPrefix: true })
}
export function detailApi(params) {
  const userId = useUserInfo().value.id;
  return request.get(crudRoot.concat('/detail'), { params: { ...params, userId }, appPrefix: true })
}
export function deleteApi(params) {
  const userId = useUserInfo().value.id;
  return request.delete(crudRoot.concat('/delete'), { params: { ...params, userId }, appPrefix: true })
}

/**
 * 立即发送消息
 * @param {import("../../../../types").ISendMessageParams} params
 * @param {import("../../../../types").ISendMessageParamKeys[]} ignoredKeys
 */
export function sendMsgApi(params, ignoredKeys = []) {
  return request.post("/system/message/immediate/send", params, {
    appPrefix: true,
    ignoredKeys 
  });
}
