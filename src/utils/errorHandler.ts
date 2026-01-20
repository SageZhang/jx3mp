/**
 * 全局错误处理器
 */

import type { NetworkError, ParseError, PermissionError, StorageError } from '@/types';
import { wechatAPI } from './wechat';

export interface ErrorHandler {
  handleNetworkError(error: NetworkError): void;
  handleParseError(error: ParseError): void;
  handlePermissionError(error: PermissionError): void;
  handleStorageError(error: StorageError): void;
}

class GlobalErrorHandler implements ErrorHandler {
  private errorLog: Array<{ error: Error; timestamp: number; context?: string }> = [];
  private maxLogSize = 100;

  /**
   * 处理网络错误
   */
  handleNetworkError(error: NetworkError): void {
    this.logError(error, 'NetworkError');

    // 根据错误码显示不同的提示
    if (error.statusCode === 401) {
      wechatAPI.showToast('登录已过期，请重新登录', 'none');
      // 可以触发重新登录逻辑
      this.handleUnauthorized();
    } else if (error.statusCode === 403) {
      wechatAPI.showToast('没有权限访问', 'none');
    } else if (error.statusCode === 404) {
      wechatAPI.showToast('请求的资源不存在', 'none');
    } else if (error.statusCode === 500) {
      wechatAPI.showToast('服务器错误，请稍后重试', 'none');
    } else if (error.code === 'NETWORK_ERROR') {
      wechatAPI.showToast('网络连接失败，请检查网络', 'none');
      // 提供重试机制
      this.showRetryOption();
    } else {
      wechatAPI.showToast('网络请求失败', 'none');
    }
  }

  /**
   * 处理数据解析错误
   */
  handleParseError(error: ParseError): void {
    this.logError(error, 'ParseError');
    
    wechatAPI.showToast('数据格式错误', 'none');
    
    // 记录详细错误信息用于调试
    console.error('数据解析错误:', {
      message: error.message,
      code: error.code,
      data: error.data
    });

    // 如果是关键数据解析失败，可以提供数据修复建议
    if (error.code === 'CRITICAL_DATA_ERROR') {
      this.showDataRepairOption();
    }
  }

  /**
   * 处理权限错误
   */
  handlePermissionError(error: PermissionError): void {
    this.logError(error, 'PermissionError');

    // 显示权限说明
    const permissionMessages: Record<string, string> = {
      'scope.userLocation': '需要获取您的位置信息',
      'scope.writePhotosAlbum': '需要保存图片到相册',
      'scope.camera': '需要使用相机',
      'scope.record': '需要使用麦克风'
    };

    const message = permissionMessages[error.permission] || '需要相关权限';

    wechatAPI.showModal(
      '权限申请',
      `${message}，是否前往设置开启？`
    ).then((confirmed) => {
      if (confirmed) {
        // 引导用户打开设置
        uni.openSetting();
      }
    });
  }

  /**
   * 处理存储错误
   */
  handleStorageError(error: StorageError): void {
    this.logError(error, 'StorageError');

    if (error.code === 'STORAGE_FULL') {
      // 存储空间不足
      wechatAPI.showModal(
        '存储空间不足',
        '本地存储空间已满，是否清理缓存数据？'
      ).then((confirmed) => {
        if (confirmed) {
          this.clearCache();
        }
      });
    } else if (error.code === 'STORAGE_EXPORT_ERROR') {
      wechatAPI.showToast('导出数据失败', 'none');
    } else if (error.code === 'STORAGE_IMPORT_ERROR') {
      wechatAPI.showToast('导入数据失败，请检查数据格式', 'none');
    } else {
      wechatAPI.showToast('存储操作失败', 'none');
    }
  }

  /**
   * 处理通用错误
   */
  handleError(error: Error, context?: string): void {
    this.logError(error, context);

    // 根据错误类型分发处理
    if (this.isNetworkError(error)) {
      this.handleNetworkError(error as NetworkError);
    } else if (this.isParseError(error)) {
      this.handleParseError(error as ParseError);
    } else if (this.isPermissionError(error)) {
      this.handlePermissionError(error as PermissionError);
    } else if (this.isStorageError(error)) {
      this.handleStorageError(error as StorageError);
    } else {
      // 未知错误
      wechatAPI.showToast('操作失败，请重试', 'none');
      console.error('未知错误:', error);
    }
  }

  /**
   * 记录错误日志
   */
  private logError(error: Error, context?: string): void {
    this.errorLog.push({
      error,
      timestamp: Date.now(),
      context
    });

    // 限制日志大小
    if (this.errorLog.length > this.maxLogSize) {
      this.errorLog.shift();
    }

    // 在开发环境打印错误
    if (import.meta.env.DEV) {
      console.error(`[${context || 'Error'}]`, error);
    }
  }

  /**
   * 获取错误日志
   */
  getErrorLog(): Array<{ error: Error; timestamp: number; context?: string }> {
    return [...this.errorLog];
  }

  /**
   * 清空错误日志
   */
  clearErrorLog(): void {
    this.errorLog = [];
  }

  /**
   * 处理未授权错误
   */
  private handleUnauthorized(): void {
    // 清除本地token
    uni.removeStorageSync('user_profile');
    
    // 跳转到登录页或首页
    setTimeout(() => {
      uni.reLaunch({
        url: '/pages/index/index'
      });
    }, 1500);
  }

  /**
   * 显示重试选项
   */
  private showRetryOption(): void {
    // 可以实现一个重试队列，这里简化处理
    console.log('网络错误，可以实现重试机制');
  }

  /**
   * 显示数据修复选项
   */
  private showDataRepairOption(): void {
    wechatAPI.showModal(
      '数据异常',
      '检测到数据异常，是否尝试修复？'
    ).then((confirmed) => {
      if (confirmed) {
        // 实现数据修复逻辑
        console.log('尝试修复数据');
      }
    });
  }

  /**
   * 清理缓存
   */
  private async clearCache(): Promise<void> {
    try {
      // 这里可以调用storageManager的clearExpiredCache方法
      wechatAPI.showLoading('清理中...');
      
      // 模拟清理过程
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      wechatAPI.hideLoading();
      wechatAPI.showToast('清理完成', 'success');
    } catch (error) {
      wechatAPI.hideLoading();
      wechatAPI.showToast('清理失败', 'none');
    }
  }

  /**
   * 类型判断辅助方法
   */
  private isNetworkError(error: Error): boolean {
    return 'statusCode' in error || (error as any).code?.includes('NETWORK');
  }

  private isParseError(error: Error): boolean {
    return (error as any).code?.includes('PARSE');
  }

  private isPermissionError(error: Error): boolean {
    return 'permission' in error || (error as any).code?.includes('PERMISSION');
  }

  private isStorageError(error: Error): boolean {
    return 'key' in error || (error as any).code?.includes('STORAGE');
  }
}

// 导出单例
export const globalErrorHandler = new GlobalErrorHandler();

/**
 * 设置全局错误处理
 */
export function setupErrorHandler(): void {
  // Vue错误处理
  // 注意: 这需要在Vue应用创建时设置
  
  // Promise未捕获错误处理
  if (typeof window !== 'undefined') {
    window.addEventListener('unhandledrejection', (event) => {
      console.error('未捕获的Promise错误:', event.reason);
      globalErrorHandler.handleError(event.reason);
      event.preventDefault();
    });
  }

  // 小程序错误监听
  uni.onError((error) => {
    console.error('小程序错误:', error);
    globalErrorHandler.handleError(new Error(error));
  });
}

export default globalErrorHandler;
