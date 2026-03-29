import { request } from '@kesplus/kesplus'

const crudRoot = '/system/message/register'
/**
 *
 * @param {import('./types').ICustormForm} params
 * @returns
 */
export function addApi(params) {
  return request.post(crudRoot.concat('/add'), params, { appPrefix: true })
}
/**
 *
 * @param {import('./types').ICustormForm} params
 * @returns
 */
export function updateApi(params) {
  return request.post(crudRoot.concat('/update'), params, { appPrefix: true })
}
/**
 *
 * @param {object} params
 * @param {string} params.ids
 * @returns
 */
export function deleteApi(params) {
  return request.delete(crudRoot.concat('/delete'), {
    params,
    appPrefix: true,
  })
}
/**
 *
 * @param {object} params
 * @param {string} params.id
 * @returns
 */
export function detailApi(params) {
  return request.get(crudRoot.concat('/detail'), { params, appPrefix: true })
}
/**
 *
 * @param {import('./types').ICustormQueryform & { pageIndex: number, pageSize: number }} params
 * @returns
 */
export function pageApi(params) {
  return request.get(crudRoot.concat('/page'), { params, appPrefix: true })
}

/**
 *
 * @param {import('./types').ICustormQueryform } params
 * @returns
 */
export function getPermissionApi(params) {
  return request.get(crudRoot.concat('/permissions'), { params, appPrefix: true })
}


export function getProceduresApi(params) {
  return request.get(crudRoot.concat('/procedures'), { params, appPrefix: true })
}
export function listApi(params) {
    return request.get('/system/message/template/list', { params, appPrefix: true })
  }
