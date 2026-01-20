/**
 * 全局类型定义
 */

// ==================== API响应类型 ====================
export interface ApiResponse<T = any> {
  code: number;
  message: string;
  data: T;
  timestamp: number;
}

// ==================== 网络请求配置 ====================
export interface RequestConfig {
  url: string;
  method: 'GET' | 'POST' | 'PUT' | 'DELETE';
  data?: any;
  headers?: Record<string, string>;
  timeout?: number;
  skipAuth?: boolean;
}

// ==================== 错误类型 ====================
export interface NetworkError extends Error {
  code: string;
  statusCode?: number;
  response?: any;
}

export interface ParseError extends Error {
  code: string;
  data?: any;
}

export interface PermissionError extends Error {
  code: string;
  permission: string;
}

export interface StorageError extends Error {
  code: string;
  key?: string;
}

export interface ValidationError {
  field: string;
  message: string;
  code: string;
}

export interface ValidationWarning {
  field: string;
  message: string;
}

export interface ValidationResult {
  isValid: boolean;
  errors: ValidationError[];
  warnings: ValidationWarning[];
}

// ==================== 微信API相关类型 ====================
export interface WechatUserInfo {
  openId: string;
  unionId?: string;
  nickName: string;
  avatarUrl: string;
  gender: number;
  country: string;
  province: string;
  city: string;
}

export interface SharePosterConfig {
  title: string;
  imageUrl: string;
  path: string;
}

export interface AccelerometerData {
  x: number;
  y: number;
  z: number;
}

export interface WechatError {
  errMsg: string;
  errCode?: number;
}

// ==================== 用户相关类型 ====================
export interface User {
  id: string;
  openId: string;
  nickName: string;
  avatarUrl: string;
  createdAt: number;
  lastLoginAt: number;
  preferences: UserPreferences;
  statistics: UserStatistics;
}

export interface UserPreferences {
  theme: 'dark' | 'light';
  notifications: boolean;
  autoBackup: boolean;
  defaultCharacter?: string;
  defaultGuild?: string;
}

export interface UserStatistics {
  totalRecords: number;
  totalRevenue: number;
  totalCost: number;
  activeDays: number;
  favoritesDungeon?: string;
  signStreak: number;
  lastSignDate?: string;
}

// ==================== 本地存储数据结构 ====================
export interface LocalStorageSchema {
  // 用户数据
  user_profile: User;
  user_settings: UserPreferences;
  
  // 副本记录
  dungeon_records: any[];
  records_index: Record<string, string[]>; // 按日期索引
  
  // 团长评价
  leader_profiles: Record<string, any>;
  my_evaluations: any[];
  evaluation_cache: Record<string, any[]>;
  
  // 每日一签
  sign_history: Record<string, any>; // 按日期存储
  sign_streak: number;
  
  // 应用状态
  app_version: string;
  last_backup_time: number;
  cache_timestamp: Record<string, number>;
}

// ==================== 副本记录相关类型 ====================
export type DungeonType = 'normal' | 'heroic' | 'raid';

export interface DungeonRecord {
  id: string;
  dungeonName: string;
  dungeonType: DungeonType;
  revenue: number;
  cost: number;
  netIncome: number;
  timestamp: number;
  characterName?: string;
  guildTag?: string;
  notes?: string;
}

export interface RecordFilter {
  dateRange?: [Date, Date];
  dungeonTypes?: DungeonType[];
  minRevenue?: number;
  characterName?: string;
}

export type RecordSortBy = 'time' | 'revenue' | 'dungeon';
