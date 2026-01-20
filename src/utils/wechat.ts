/**
 * 微信API封装
 * 提供微信小程序API的Promise化封装
 */

import type { WechatUserInfo, SharePosterConfig, AccelerometerData, WechatError } from '@/types';

class WechatAPI {
  /**
   * 用户登录
   */
  async login(): Promise<{ code: string }> {
    return new Promise((resolve, reject) => {
      uni.login({
        provider: 'weixin',
        success: (res) => {
          if (res.code) {
            resolve({ code: res.code });
          } else {
            reject(this.createError('登录失败', 'LOGIN_FAILED'));
          }
        },
        fail: (err) => {
          reject(this.createError(err.errMsg, 'LOGIN_ERROR'));
        }
      });
    });
  }

  /**
   * 获取用户信息
   * 注意: 微信小程序已废弃getUserInfo，需要使用getUserProfile
   */
  async getUserProfile(desc: string = '用于完善用户资料'): Promise<WechatUserInfo> {
    return new Promise((resolve, reject) => {
      // @ts-ignore - getUserProfile在uni-app类型定义中可能不存在
      uni.getUserProfile({
        desc,
        success: (res: any) => {
          const userInfo: WechatUserInfo = {
            openId: '', // openId需要通过后端接口获取
            nickName: res.userInfo.nickName,
            avatarUrl: res.userInfo.avatarUrl,
            gender: res.userInfo.gender,
            country: res.userInfo.country,
            province: res.userInfo.province,
            city: res.userInfo.city
          };
          resolve(userInfo);
        },
        fail: (err: any) => {
          reject(this.createError(err.errMsg, 'GET_USER_INFO_ERROR'));
        }
      });
    });
  }

  /**
   * 分享到朋友圈
   * 注意: 小程序无法直接分享到朋友圈，需要通过生成海报的方式
   */
  async shareToTimeline(config: SharePosterConfig): Promise<void> {
    // 小程序不支持直接分享到朋友圈
    // 这里返回一个提示，实际应该生成海报让用户保存后分享
    return Promise.reject(this.createError('小程序不支持直接分享到朋友圈', 'NOT_SUPPORTED'));
  }

  /**
   * 分享给好友
   */
  shareToFriend(config: SharePosterConfig): void {
    // 设置页面分享配置
    // 注意: 这个方法需要在页面的onShareAppMessage中调用
    uni.showShareMenu({
      withShareTicket: true,
      menus: ['shareAppMessage', 'shareTimeline']
    });
  }

  /**
   * 保存图片到相册
   */
  async saveImageToPhotosAlbum(filePath: string): Promise<void> {
    // 先检查权限
    const authResult = await this.checkAuthorization('scope.writePhotosAlbum');
    
    if (!authResult) {
      // 请求授权
      const granted = await this.requestAuthorization('scope.writePhotosAlbum');
      if (!granted) {
        throw this.createError('用户拒绝授权保存图片', 'PERMISSION_DENIED');
      }
    }

    return new Promise((resolve, reject) => {
      uni.saveImageToPhotosAlbum({
        filePath,
        success: () => {
          uni.showToast({
            title: '保存成功',
            icon: 'success'
          });
          resolve();
        },
        fail: (err) => {
          reject(this.createError(err.errMsg, 'SAVE_IMAGE_ERROR'));
        }
      });
    });
  }

  /**
   * 检查授权状态
   */
  async checkAuthorization(scope: string): Promise<boolean> {
    return new Promise((resolve) => {
      uni.getSetting({
        success: (res) => {
          const authSetting = res.authSetting as unknown as Record<string, boolean | undefined>;
          resolve(authSetting[scope] === true);
        },
        fail: () => {
          resolve(false);
        }
      });
    });
  }

  /**
   * 请求授权
   */
  async requestAuthorization(scope: string): Promise<boolean> {
    return new Promise((resolve) => {
      uni.authorize({
        scope,
        success: () => resolve(true),
        fail: () => {
          // 授权失败，引导用户打开设置
          uni.showModal({
            title: '授权提示',
            content: '需要您的授权才能继续操作，是否前往设置？',
            success: (res) => {
              if (res.confirm) {
                uni.openSetting({
                  success: (settingRes) => {
                    const authSetting = settingRes.authSetting as unknown as Record<string, boolean | undefined>;
                    resolve(authSetting[scope] === true);
                  },
                  fail: () => resolve(false)
                });
              } else {
                resolve(false);
              }
            }
          });
        }
      });
    });
  }

  /**
   * 获取加速度数据
   */
  async getAccelerometerData(): Promise<AccelerometerData> {
    return new Promise((resolve, reject) => {
      uni.onAccelerometerChange((res) => {
        resolve({
          x: res.x,
          y: res.y,
          z: res.z
        });
      });

      // 启动加速度监听
      uni.startAccelerometer({
        interval: 'game',
        fail: (err) => {
          reject(this.createError(err.errMsg, 'ACCELEROMETER_ERROR'));
        }
      });
    });
  }

  /**
   * 开始监听加速度
   */
  startAccelerometer(callback: (data: AccelerometerData) => void): void {
    uni.onAccelerometerChange((res) => {
      callback({
        x: res.x,
        y: res.y,
        z: res.z
      });
    });

    uni.startAccelerometer({
      interval: 'game'
    });
  }

  /**
   * 停止监听加速度
   */
  stopAccelerometer(): void {
    uni.stopAccelerometer();
  }

  /**
   * 短震动
   */
  vibrateShort(type: 'heavy' | 'medium' | 'light' = 'medium'): void {
    uni.vibrateShort({
      type
    });
  }

  /**
   * 长震动
   */
  vibrateLong(): void {
    uni.vibrateLong();
  }

  /**
   * 显示Toast提示
   */
  showToast(title: string, icon: 'success' | 'error' | 'loading' | 'none' = 'none', duration: number = 2000): void {
    uni.showToast({
      title,
      icon,
      duration
    });
  }

  /**
   * 显示Loading
   */
  showLoading(title: string = '加载中...'): void {
    uni.showLoading({
      title,
      mask: true
    });
  }

  /**
   * 隐藏Loading
   */
  hideLoading(): void {
    uni.hideLoading();
  }

  /**
   * 显示模态对话框
   */
  async showModal(title: string, content: string, showCancel: boolean = true): Promise<boolean> {
    return new Promise((resolve) => {
      uni.showModal({
        title,
        content,
        showCancel,
        success: (res) => {
          resolve(res.confirm);
        },
        fail: () => {
          resolve(false);
        }
      });
    });
  }

  /**
   * 显示操作菜单
   */
  async showActionSheet(itemList: string[]): Promise<number> {
    return new Promise((resolve, reject) => {
      uni.showActionSheet({
        itemList,
        success: (res) => {
          resolve(res.tapIndex);
        },
        fail: (err) => {
          if (err.errMsg.includes('cancel')) {
            resolve(-1); // 用户取消
          } else {
            reject(this.createError(err.errMsg, 'ACTION_SHEET_ERROR'));
          }
        }
      });
    });
  }

  /**
   * 设置导航栏标题
   */
  setNavigationBarTitle(title: string): void {
    uni.setNavigationBarTitle({
      title
    });
  }

  /**
   * 设置导航栏颜色
   */
  setNavigationBarColor(frontColor: string, backgroundColor: string): void {
    uni.setNavigationBarColor({
      frontColor,
      backgroundColor,
      animation: {
        duration: 400,
        timingFunc: 'easeIn'
      }
    });
  }

  /**
   * 页面跳转
   */
  navigateTo(url: string): void {
    uni.navigateTo({ url });
  }

  /**
   * 页面重定向
   */
  redirectTo(url: string): void {
    uni.redirectTo({ url });
  }

  /**
   * 返回上一页
   */
  navigateBack(delta: number = 1): void {
    uni.navigateBack({ delta });
  }

  /**
   * 切换Tab
   */
  switchTab(url: string): void {
    uni.switchTab({ url });
  }

  /**
   * 创建错误对象
   */
  private createError(message: string, code: string): WechatError {
    return {
      errMsg: message,
      errCode: this.getErrorCode(code)
    };
  }

  /**
   * 获取错误码
   */
  private getErrorCode(code: string): number {
    const errorCodes: Record<string, number> = {
      'LOGIN_FAILED': 40001,
      'LOGIN_ERROR': 40002,
      'GET_USER_INFO_ERROR': 40003,
      'PERMISSION_DENIED': 40004,
      'SAVE_IMAGE_ERROR': 40005,
      'ACCELEROMETER_ERROR': 40006,
      'ACTION_SHEET_ERROR': 40007,
      'NOT_SUPPORTED': 40008
    };
    return errorCodes[code] || 40000;
  }
}

// 导出单例
export const wechatAPI = new WechatAPI();
export default wechatAPI;
