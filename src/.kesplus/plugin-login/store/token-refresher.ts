import { request } from '@kesplus/kesplus';
import { jwtDecode } from 'jwt-decode';
import debounce from 'lodash-es/debounce';
import isEmpty from 'lodash-es/isEmpty';

import { useUserInfo } from './userInfo';

interface IUserInfo {
  token: string;
  tokenCreateTime: number;
  refreshToken: string;
  menus: any[];
  permission: string[];
  roles: string;
  realName: string;
}

function getUserInfo() {
  return useUserInfo().value as unknown as IUserInfo;
}

interface ITokenRefreshOptions {
  debug: boolean;
  events: ['click', 'mousemove', 'keydown', 'scroll', 'touchstart'];
  inactivityLimit: number;
  tokenCreateTimeGetter: () => number;
  tokenRefreshFn: () => Promise<{ refreshToken: string; token: string }>;
}

const channel = new BroadcastChannel('user-checker');

const defaultOptions: ITokenRefreshOptions = {
  debug: false,
  tokenCreateTimeGetter() {
    const userInfo = getUserInfo();
    if (isEmpty(userInfo)) {
      throw new Error('Token不存在');
    }
    return userInfo.tokenCreateTime;
  },
  inactivityLimit: 25 * 60 * 1000,
  events: ['click', 'mousemove', 'keydown', 'scroll', 'touchstart'],
  async tokenRefreshFn() {
    const userInfo = getUserInfo();
    if (isEmpty(userInfo) || !userInfo.refreshToken) {
      throw new Error('RefreshToken不存在');
    }
    const { refreshToken } = userInfo;
    const { token, refresh_token } = await request.post(
      '/kesplus/token/refresh',
      void 0,
      {
        appPrefix: true,
        headers: {
          'kes-token': refreshToken,
        },
      },
    );
    const newToken = {
      token,
      refreshToken: refresh_token,
      tokenCreateTime: Math.floor(Date.now()),
    };
    Object.assign(useUserInfo().value, newToken);
    return newToken;
  },
};

/**
 * token 刷新器
 */
export class TokenRefresher {
  private lastActiveTime = Date.now();
  private lastKeepTime: number = 0;
  private readonly option = {
    ...defaultOptions,
  };
  private refreshTimer: null | number | undefined;

  private resetTimer: typeof this._resetTimer = debounce(
    this._resetTimer.bind(this),
    60 * 1000,
  );

  constructor(options: Partial<ITokenRefreshOptions>) {
    Object.assign(this.option, options);
  }

  public destory() {
    this.stopListening();
    if (this.refreshTimer) {
      clearTimeout(this.refreshTimer);
      this.refreshTimer = null;
    }
  }

  public init() {
    this.startListening();
    if (isEmpty(window.top?.opener)) {
      this.scheduleRefresh();
    }
  }

  public logout() {
    this.destory();
    this.logoutFn?.();
  }

  public onLogout(cb: () => void) {
    this.logoutFn = cb;
  }

  public async refreshImmediate() {
    const res = await this.option.tokenRefreshFn();
    if (this.refreshTimer) {
      clearTimeout(this.refreshTimer);
      this.refreshTimer = null;
    }

    this.scheduleRefresh();
    return res;
  }

  public refreshTokenIsExpire(offset: number = 1 * 60 * 1000) {
    const userInfo = getUserInfo();
    if (isEmpty(userInfo)) {
      return true;
    }
    const { refreshToken } = userInfo;
    if (isEmpty(refreshToken)) {
      return true;
    }
    const { effect_second } = jwtDecode(refreshToken, {
      header: false,
    }) as unknown as any;
    return this.tokenTimeIsExpire(effect_second * 1000, offset);
  }
  scheduleRefresh = async () => {
    if (this.refreshTimer) {
      return;
    }
    this.refreshTimer = setTimeout(async () => {
      this.refreshTimer = null;
      if (!(await this.tokenIsExpire())) {
        this.scheduleRefresh();
      }
    }, 60 * 1000) as unknown as number;
  };

  public async tokenIsExpire() {
    const userInfo = getUserInfo();
    if (isEmpty(userInfo)) {
      return true;
    }
    const { token } = userInfo;
    if (isEmpty(token)) {
      return true;
    }
    const { effect_second } = jwtDecode(token, {
      header: false,
    }) as unknown as any;
    const elapsedTime = Date.now() - this.lastActiveTime;
    this.trace(elapsedTime, this.option.inactivityLimit, '剩余时间');

    if (elapsedTime > this.option.inactivityLimit) {
      if (!this.lastKeepTime) {
        await this.option.tokenRefreshFn();
        this.lastKeepTime++;
      }
      return false;
    }
    if (!this.tokenTimeIsExpire(effect_second * 1000)) {
      return false;
    }
    if (this.refreshTokenIsExpire()) {
      this.trace('登录过期');
      return true;
    } else {
      await this.option.tokenRefreshFn();
      return false;
    }
  }

  private _resetTimer() {
    if (isEmpty(window.top?.opener)) {
      if (this.refreshTokenIsExpire(10 * 1000)) {
        this.logout();
      }
      this.lastActiveTime = Date.now();
      if (!this.refreshTimer) {
        this.lastKeepTime = 0;
        this.scheduleRefresh();
      }
      return;
    }
    channel.postMessage('reset-timer');
  }

  private logoutFn() { }

  private startListening() {
    this.option.events.forEach((event) => {
      window.addEventListener(event, this.resetTimer);
    });
    if (isEmpty(window.top?.opener)) {
      channel.addEventListener('message', this.resetTimer);
    }
  }

  private stopListening() {
    this.option.events.forEach((event) => {
      window.removeEventListener(event, this.resetTimer);
    });
    if (isEmpty(window.top?.opener)) {
      channel.removeEventListener('message', this.resetTimer);
    }
  }
  private tokenTimeIsExpire(
    effect_second: number,
    offset: number = 3 * 60 * 1000,
  ) {
    const userInfo = getUserInfo();
    const currentTime = Date.now();
    const { tokenCreateTime } = userInfo;
    const usedSec = currentTime - tokenCreateTime;
    const remain = effect_second - usedSec;
    if (remain < offset) {
      this.trace(`token过期，剩余时间${remain}`);
    }
    return remain < offset;
  }

  private trace(...args: any) {
    if (!this.option.debug) {
      return;
    }
    console.trace(
      ...args,
      `上次操作时间：${this.lastActiveTime}`,
      `当前时间：${Date.now()}`,
      `token：${getUserInfo().token}`,
      `refreshToken${getUserInfo().refreshToken}`,
    );
  }
}
