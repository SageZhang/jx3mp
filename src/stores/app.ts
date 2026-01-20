/**
 * 应用全局状态管理
 */

import { defineStore } from 'pinia';
import { ref } from 'vue';

export const useAppStore = defineStore('app', () => {
  // State
  const loading = ref(false);
  const loadingText = ref('加载中...');
  const networkStatus = ref(true); // 网络状态
  const systemInfo = ref<UniApp.GetSystemInfoResult | null>(null);

  // Actions
  /**
   * 显示全局Loading
   */
  function showLoading(text: string = '加载中...') {
    loading.value = true;
    loadingText.value = text;
    uni.showLoading({
      title: text,
      mask: true
    });
  }

  /**
   * 隐藏全局Loading
   */
  function hideLoading() {
    loading.value = false;
    uni.hideLoading();
  }

  /**
   * 显示Toast提示
   */
  function showToast(title: string, icon: 'success' | 'error' | 'loading' | 'none' = 'none', duration: number = 2000) {
    uni.showToast({
      title,
      icon,
      duration
    });
  }

  /**
   * 显示错误提示
   */
  function showError(message: string) {
    uni.showToast({
      title: message,
      icon: 'none',
      duration: 3000
    });
  }

  /**
   * 显示成功提示
   */
  function showSuccess(message: string) {
    uni.showToast({
      title: message,
      icon: 'success',
      duration: 2000
    });
  }

  /**
   * 显示确认对话框
   */
  async function showConfirm(title: string, content: string): Promise<boolean> {
    return new Promise((resolve) => {
      uni.showModal({
        title,
        content,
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
   * 初始化系统信息
   */
  function initSystemInfo() {
    uni.getSystemInfo({
      success: (res) => {
        systemInfo.value = res;
      }
    });
  }

  /**
   * 监听网络状态
   */
  function watchNetworkStatus() {
    uni.onNetworkStatusChange((res) => {
      networkStatus.value = res.isConnected;
      if (!res.isConnected) {
        showError('网络连接已断开');
      }
    });
  }

  /**
   * 检查网络状态
   */
  async function checkNetworkStatus(): Promise<boolean> {
    return new Promise((resolve) => {
      uni.getNetworkType({
        success: (res) => {
          const isConnected = res.networkType !== 'none';
          networkStatus.value = isConnected;
          resolve(isConnected);
        },
        fail: () => {
          networkStatus.value = false;
          resolve(false);
        }
      });
    });
  }

  return {
    // State
    loading,
    loadingText,
    networkStatus,
    systemInfo,
    
    // Actions
    showLoading,
    hideLoading,
    showToast,
    showError,
    showSuccess,
    showConfirm,
    initSystemInfo,
    watchNetworkStatus,
    checkNetworkStatus
  };
});
