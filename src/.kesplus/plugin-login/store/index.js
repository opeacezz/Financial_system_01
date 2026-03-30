import { unref } from 'vue';
import { request, getRouter, closeAllDialog } from '@kesplus/kesplus';
import { initialState } from '@@/initialState';
import { jwtDecode } from 'jwt-decode';
import { ElMessage, ElMessageBox } from 'element-plus';
import { TokenRefresher } from './token-refresher';
import { useUserInfo, getApiUserInfo } from './userInfo';

const refresher = new TokenRefresher({
    debug: false
});

refresher.onLogout(_logout);

export const refreshToken = () => {
  return refresher.refreshImmediate();
};

export const logout = async () => {
  await request
    .get('/auth/logout', { appPrefix: false, ignoreError: true })
    .finally(() => {
      return refresher.logout();
    });
};

export const asyncUserInfo = async (usr) => {
  const userInfo = useUserInfo();
  if (usr) {
    const { token, refresh_token, user } = usr;
    Object.assign(userInfo.value, {
      token,
      refreshToken: refresh_token,
      tokenCreateTime: Math.floor(Date.now()),
      ...user,
      userId: user.id,
    });
  }
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      getApiUserInfo().then((res) => {
        refresher.init();
        resolve(res);
      }).catch(error => reject(error))
    }, 50);
  });
};

window.addEventListener('storage', (event) => {
  if (event.key === `userInfo`) {
    const { newValue } = event;
    const newValueObj = JSON.parse(newValue || '{}');
    if (newValueObj.token) {
      const { appId } = jwtDecode(newValueObj.token, { header: false });
      if (appId !== unref(initialState).appInfo.id) {
        ElMessageBox({
          type: 'warning',
          title: '登录状态过期',
          message:
            '您的登录状态已过期，请您立即刷新页面。如有疑问请联系系统管理员。',
          confirmButtonText: '刷新',
          showClose: false,
          closeOnPressEscape: false,
          showCancelButton: false,
        }).then(() => {
          window.location.reload();
        });
        return;
      }
    }
    if (!newValueObj?.token) {
      refresher.logout();
      return;
    }
  }
});

function _logout() {
  const userInfo = useUserInfo();
  const realName = userInfo.value.realName;
  userInfo.value = {
    menus: [],
    permission: [],
    roles: '',
    realName: realName,
  };
  const router = getRouter();
  closeAllDialog();
  setTimeout(() => {
    ElMessage.closeAll();
  }, 1500);
  router.push({ path: '/login' });
}

export async function hasLogin() {
  if (await refresher.tokenIsExpire()) {
    refresher.destory();
    return false;
  }
  return true;
}

export { useUserInfo, getApiUserInfo };
