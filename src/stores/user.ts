/**
 * 用户状态管理
 */

import { defineStore } from 'pinia';
import { ref, computed } from 'vue';
import type { User, UserPreferences, UserStatistics } from '@/types';
import { storageManager } from '@/utils/storage';
import { wechatAPI } from '@/utils/wechat';

export const useUserStore = defineStore('user', () => {
  // State
  const user = ref<User | null>(null);
  const loading = ref(false);

  // Getters
  const userInfo = computed(() => user.value);
  const preferences = computed(() => user.value?.preferences);
  const statistics = computed(() => user.value?.statistics);
  const isLoggedIn = computed(() => !!user.value && !!user.value.openId);
  const userDisplayName = computed(() => user.value?.nickName || '游客');

  // Actions
  /**
   * 初始化用户数据
   */
  async function initUser() {
    try {
      loading.value = true;
      const savedUser = await storageManager.getItem('user_profile');
      if (savedUser) {
        user.value = savedUser as User;
      }
    } catch (error) {
      console.error('初始化用户数据失败:', error);
    } finally {
      loading.value = false;
    }
  }

  /**
   * 用户登录
   */
  async function login() {
    try {
      loading.value = true;
      
      // 微信登录
      const { code } = await wechatAPI.login();
      
      // 这里应该调用后端接口，用code换取openId和session_key
      // 暂时使用模拟数据
      const mockUser: User = {
        id: `user_${Date.now()}`,
        openId: code, // 实际应该是后端返回的openId
        nickName: '游客',
        avatarUrl: '',
        createdAt: Date.now(),
        lastLoginAt: Date.now(),
        preferences: {
          theme: 'dark',
          notifications: true,
          autoBackup: false
        },
        statistics: {
          totalRecords: 0,
          totalRevenue: 0,
          totalCost: 0,
          activeDays: 0,
          signStreak: 0
        }
      };

      user.value = mockUser;

      // 保存到本地存储
      await storageManager.setItem('user_profile', mockUser);

      return mockUser;
    } catch (error) {
      console.error('登录失败:', error);
      throw error;
    } finally {
      loading.value = false;
    }
  }

  /**
   * 获取用户详细信息
   */
  async function getUserProfile() {
    try {
      const userInfo = await wechatAPI.getUserProfile('用于完善用户资料');
      
      if (user.value) {
        user.value.nickName = userInfo.nickName;
        user.value.avatarUrl = userInfo.avatarUrl;
        
        // 保存到本地存储
        await storageManager.setItem('user_profile', user.value);
      }

      return userInfo;
    } catch (error) {
      console.error('获取用户信息失败:', error);
      throw error;
    }
  }

  /**
   * 更新用户偏好设置
   */
  async function updatePreferences(newPreferences: Partial<UserPreferences>) {
    if (!user.value) {
      throw new Error('用户未登录');
    }

    user.value.preferences = {
      ...user.value.preferences,
      ...newPreferences
    };

    // 保存到本地存储
    await storageManager.setItem('user_profile', user.value);
  }

  /**
   * 更新用户统计数据
   */
  async function updateStatistics(newStatistics: Partial<UserStatistics>) {
    if (!user.value) {
      throw new Error('用户未登录');
    }

    user.value.statistics = {
      ...user.value.statistics,
      ...newStatistics
    };

    // 保存到本地存储
    await storageManager.setItem('user_profile', user.value);
  }

  /**
   * 更新用户信息
   */
  async function updateUserInfo(updates: Partial<User>) {
    if (!user.value) {
      throw new Error('用户未登录');
    }

    user.value = {
      ...user.value,
      ...updates,
      lastLoginAt: Date.now()
    };

    // 保存到本地存储
    await storageManager.setItem('user_profile', user.value);
  }

  /**
   * 登出
   */
  async function logout() {
    user.value = null;
    await storageManager.removeItem('user_profile');
  }

  return {
    // State
    user,
    isLoggedIn,
    loading,
    
    // Getters
    userInfo,
    preferences,
    statistics,
    userDisplayName,
    
    // Actions
    initUser,
    login,
    getUserProfile,
    updateUserInfo,
    updatePreferences,
    updateStatistics,
    logout
  };
});
