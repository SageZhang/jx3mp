/**
 * Pinia Stores 统一导出
 */

export { useAppStore } from './app';
export { useUserStore } from './user';

// 导出类型
export type { User, UserPreferences, UserStatistics } from '@/types';
