import { request, useUserInfo } from '@kesplus/kesplus'

export async function addComment(params) {
    return await request.post('/kesplus/businessComments/add', params, {
        appPrefix: true,
        ignoredKeys: ['comment']

    })
}

export async function getComment(businessId, userId) {
    const user = useUserInfo()
    userId ||= user.value?.id
    if(!/^[0-9a-fA-F]{32}$/.test(businessId)){
        return await request.get('/basicSettings/history/workflow/comments', {
            params: {
                businessId,
                userId,
            },
            appPrefix: true,
            ignoredKeys: []
        })
    }
    return await request.get('/kesplus/businessComments/getCommentsByBusinessId', {
        params: {
            businessId,
            userId,
        },
        appPrefix: true,
        ignoredKeys: []
    })
}
export async function delComment(params, userId) {
    const user = useUserInfo()
    userId ||= user.value?.id
    return await request.post('/kesplus/businessComments/delete', params, {
        appPrefix: true,
        ignoredKeys: []
    })
}
