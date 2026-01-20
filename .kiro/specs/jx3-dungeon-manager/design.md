# 设计文档

## 概述

剑网3副本管家是一个基于UniApp + Vue3 + TypeScript技术栈的微信小程序，采用模块化架构设计。应用围绕"记账"与"避雷"两大核心功能，为剑网3玩家提供副本收益管理、团长评价查询、运势测试等服务。

设计遵循微信小程序开发规范，采用响应式设计适配不同屏幕尺寸，使用黑金主题色彩系统营造游戏氛围，通过分包策略和性能优化确保在2MB主包限制下的流畅运行。

## 架构

### 整体架构

```mermaid
graph TB
    subgraph "表现层 (Presentation Layer)"
        A[TabBar导航] --> B[首页模块]
        A --> C[团评模块] 
        A --> D[我的模块]
        B --> E[每日一签]
        B --> F[打本日历]
        B --> G[收益总览]
        C --> H[团长列表]
        C --> I[评价交互]
        D --> J[个人中心]
        D --> K[记账管理]
    end
    
    subgraph "业务逻辑层 (Business Logic Layer)"
        L[状态管理 Pinia]
        M[路由管理]
        N[权限控制]
        O[数据验证]
    end
    
    subgraph "数据访问层 (Data Access Layer)"
        P[本地存储 Storage]
        Q[网络请求 HTTP]
        R[微信API调用]
    end
    
    subgraph "基础设施层 (Infrastructure Layer)"
        S[UniApp框架]
        T[Vue3运行时]
        U[TypeScript编译]
        V[Tailwind CSS]
        W[Wot Design Uni]
    end
    
    B --> L
    C --> L
    D --> L
    L --> P
    L --> Q
    L --> R
    L --> S
```

### 分包策略

```mermaid
graph LR
    subgraph "主包 (Main Package) < 2MB"
        A[TabBar导航]
        B[首页核心功能]
        C[基础组件库]
        D[公共工具类]
        E[状态管理]
    end
    
    subgraph "记账分包 (Accounting Package)"
        F[副本记录管理]
        G[收益统计分析]
        H[数据导入导出]
    end
    
    subgraph "团评分包 (Evaluation Package)"
        I[团长列表]
        J[评价系统]
        K[贴纸墙组件]
    end
    
    subgraph "工具分包 (Utils Package)"
        L[海报生成器]
        M[日历组件]
        N[图表组件]
    end
```

## 组件和接口

### 核心组件设计

#### 1. 每日一签组件 (FortuneSign)

```typescript
interface FortuneSignProps {
  userId: string;
  date: string;
}

interface FortuneSignState {
  isShaking: boolean;
  hasSignedToday: boolean;
  signResult: SignResult | null;
  animationState: 'idle' | 'shaking' | 'revealing' | 'completed';
}

interface SignResult {
  id: string;
  content: string;
  level: 'excellent' | 'good' | 'normal' | 'bad';
  timestamp: number;
  shareImage?: string;
}

class FortuneSignComponent {
  // 检测摇一摇动作
  detectShakeMotion(): Promise<boolean>
  
  // 生成签运结果
  generateSignResult(): Promise<SignResult>
  
  // 检查今日是否已签
  checkTodaySignStatus(): boolean
  
  // 生成分享海报
  generateSharePoster(result: SignResult): Promise<string>
}
```

#### 2. 副本记录管理组件 (DungeonRecord)

```typescript
interface DungeonRecord {
  id: string;
  dungeonName: string;
  dungeonType: 'normal' | 'heroic' | 'raid';
  revenue: number;
  cost: number;
  netIncome: number;
  timestamp: number;
  characterName?: string;
  guildTag?: string;
  notes?: string;
}

interface DungeonRecordListProps {
  records: DungeonRecord[];
  sortBy: 'time' | 'revenue' | 'dungeon';
  filterBy: RecordFilter;
}

interface RecordFilter {
  dateRange?: [Date, Date];
  dungeonTypes?: string[];
  minRevenue?: number;
  characterName?: string;
}

class DungeonRecordManager {
  // 添加副本记录
  addRecord(record: Omit<DungeonRecord, 'id'>): Promise<string>
  
  // 获取记录列表
  getRecords(filter?: RecordFilter): Promise<DungeonRecord[]>
  
  // 更新记录
  updateRecord(id: string, updates: Partial<DungeonRecord>): Promise<void>
  
  // 删除记录
  deleteRecord(id: string): Promise<void>
  
  // 导出数据
  exportRecords(format: 'json' | 'csv'): Promise<string>
}
```

#### 3. 团长评价系统组件 (LeaderEvaluation)

```typescript
interface LeaderProfile {
  leaderId: string;
  nickname?: string;
  server: string;
  totalEvaluations: number;
  averageRating: number;
  stickerStats: Record<string, number>;
  lastActiveTime: number;
}

interface Evaluation {
  id: string;
  leaderId: string;
  evaluatorId: string;
  rating: number;
  stickers: string[];
  comment?: string;
  timestamp: number;
  dungeonContext?: string;
}

interface StickerWallProps {
  leaderId: string;
  stickers: Record<string, number>;
  interactive: boolean;
}

class LeaderEvaluationSystem {
  // 搜索团长
  searchLeaders(query: string): Promise<LeaderProfile[]>
  
  // 获取团长详情
  getLeaderProfile(leaderId: string): Promise<LeaderProfile>
  
  // 添加评价
  addEvaluation(evaluation: Omit<Evaluation, 'id' | 'timestamp'>): Promise<string>
  
  // 获取评价列表
  getEvaluations(leaderId: string, page: number): Promise<Evaluation[]>
  
  // 更新贴纸墙
  updateStickerWall(leaderId: string, stickerId: string): Promise<void>
}
```

#### 4. 收益统计分析组件 (RevenueAnalytics)

```typescript
interface StatisticsQuery {
  dimension: 'daily' | 'monthly' | 'character' | 'guild' | 'dungeon';
  dateRange: [Date, Date];
  groupBy?: string[];
}

interface StatisticsResult {
  totalRevenue: number;
  totalCost: number;
  netIncome: number;
  recordCount: number;
  chartData: ChartDataPoint[];
  breakdown: Record<string, number>;
}

interface ChartDataPoint {
  label: string;
  value: number;
  timestamp?: number;
}

class RevenueAnalytics {
  // 计算统计数据
  calculateStatistics(query: StatisticsQuery): Promise<StatisticsResult>
  
  // 生成图表数据
  generateChartData(records: DungeonRecord[], dimension: string): ChartDataPoint[]
  
  // 获取收益趋势
  getRevenueTrend(dateRange: [Date, Date]): Promise<ChartDataPoint[]>
  
  // 获取热门副本排行
  getPopularDungeons(limit: number): Promise<Array<{name: string, count: number, avgRevenue: number}>>
}
```

#### 5. 打本日历组件 (DungeonCalendar)

```typescript
interface CalendarDay {
  date: Date;
  recordCount: number;
  totalRevenue: number;
  dungeonTypes: string[];
  hasRecords: boolean;
}

interface CalendarMonth {
  year: number;
  month: number;
  days: CalendarDay[];
}

interface CalendarProps {
  currentMonth: Date;
  records: DungeonRecord[];
  onDayClick: (day: CalendarDay) => void;
  onMonthChange: (month: Date) => void;
}

class DungeonCalendar {
  // 生成月历数据
  generateMonthData(year: number, month: number, records: DungeonRecord[]): CalendarMonth
  
  // 获取指定日期的记录
  getDayRecords(date: Date): Promise<DungeonRecord[]>
  
  // 计算月度统计
  getMonthlyStats(year: number, month: number): Promise<StatisticsResult>
}
```

### API接口设计

#### 网络请求封装

```typescript
interface RequestConfig {
  url: string;
  method: 'GET' | 'POST' | 'PUT' | 'DELETE';
  data?: any;
  headers?: Record<string, string>;
  timeout?: number;
}

interface ApiResponse<T = any> {
  code: number;
  message: string;
  data: T;
  timestamp: number;
}

class HttpClient {
  // 通用请求方法
  request<T>(config: RequestConfig): Promise<ApiResponse<T>>
  
  // GET请求
  get<T>(url: string, params?: any): Promise<ApiResponse<T>>
  
  // POST请求
  post<T>(url: string, data?: any): Promise<ApiResponse<T>>
  
  // 文件上传
  uploadFile(filePath: string, name: string): Promise<ApiResponse<{url: string}>>
}
```

#### 微信API封装

```typescript
interface WechatUserInfo {
  openId: string;
  unionId?: string;
  nickName: string;
  avatarUrl: string;
  gender: number;
  country: string;
  province: string;
  city: string;
}

interface SharePosterConfig {
  title: string;
  imageUrl: string;
  path: string;
}

class WechatAPI {
  // 用户登录
  login(): Promise<{code: string, userInfo: WechatUserInfo}>
  
  // 获取用户信息
  getUserProfile(): Promise<WechatUserInfo>
  
  // 分享到朋友圈
  shareToTimeline(config: SharePosterConfig): Promise<void>
  
  // 分享给好友
  shareToFriend(config: SharePosterConfig): Promise<void>
  
  // 保存图片到相册
  saveImageToPhotosAlbum(filePath: string): Promise<void>
  
  // 获取加速度数据
  getAccelerometerData(): Promise<{x: number, y: number, z: number}>
  
  // 触感反馈
  vibrateShort(): void
  vibrateLong(): void
}
```

## 数据模型

### 用户数据模型

```typescript
interface User {
  id: string;
  openId: string;
  nickName: string;
  avatarUrl: string;
  createdAt: number;
  lastLoginAt: number;
  preferences: UserPreferences;
  statistics: UserStatistics;
}

interface UserPreferences {
  theme: 'dark' | 'light';
  notifications: boolean;
  autoBackup: boolean;
  defaultCharacter?: string;
  defaultGuild?: string;
}

interface UserStatistics {
  totalRecords: number;
  totalRevenue: number;
  totalCost: number;
  activeDays: number;
  favoritesDungeon?: string;
  signStreak: number;
  lastSignDate?: string;
}
```

### 本地存储数据结构

```typescript
interface LocalStorageSchema {
  // 用户数据
  'user_profile': User;
  'user_settings': UserPreferences;
  
  // 副本记录
  'dungeon_records': DungeonRecord[];
  'records_index': Record<string, string[]>; // 按日期索引
  
  // 团长评价
  'leader_profiles': Record<string, LeaderProfile>;
  'my_evaluations': Evaluation[];
  'evaluation_cache': Record<string, Evaluation[]>;
  
  // 每日一签
  'sign_history': Record<string, SignResult>; // 按日期存储
  'sign_streak': number;
  
  // 应用状态
  'app_version': string;
  'last_backup_time': number;
  'cache_timestamp': Record<string, number>;
}

class StorageManager {
  // 通用存储方法
  setItem<K extends keyof LocalStorageSchema>(
    key: K, 
    value: LocalStorageSchema[K]
  ): Promise<void>
  
  getItem<K extends keyof LocalStorageSchema>(
    key: K
  ): Promise<LocalStorageSchema[K] | null>
  
  // 批量操作
  setMultiple(items: Partial<LocalStorageSchema>): Promise<void>
  
  // 清理过期缓存
  clearExpiredCache(): Promise<void>
  
  // 数据备份
  exportData(): Promise<string>
  importData(data: string): Promise<void>
}
```

## 正确性属性

在编写正确性属性之前，我需要先分析验收标准的可测试性：

<function_calls>
<invoke name="prework">
<parameter name="featureName">jx3-dungeon-manager

## 正确性属性

*属性是一个特征或行为，应该在系统的所有有效执行中保持为真——本质上是关于系统应该做什么的正式声明。属性作为人类可读规范和机器可验证正确性保证之间的桥梁。*

基于对验收标准的分析，以下是系统必须满足的正确性属性：

### 属性 1: 加速度传感器触发抽签
*对于任何* 有效的摇一摇动作（加速度变化超过阈值），系统应该正确检测并触发抽签动画流程
**验证需求: 需求 1.2**

### 属性 2: 抽签结果完整性
*对于任何* 生成的抽签结果，都应该包含签文内容、运势等级和对应的视觉效果，且能够生成分享海报
**验证需求: 需求 1.3, 1.5**

### 属性 3: 每日抽签唯一性
*对于任何* 用户在同一天内，只能成功抽签一次，后续抽签请求应该被拒绝并显示已抽签状态
**验证需求: 需求 1.4**

### 属性 4: 副本记录数据持久化
*对于任何* 有效的副本记录，提交后应该正确验证数据完整性并持久保存到本地存储，且能够在后续会话中正确加载
**验证需求: 需求 2.3, 9.1**

### 属性 5: 记录列表操作一致性
*对于任何* 副本记录集合，排序和筛选操作应该返回符合指定条件的结果，且操作顺序不影响最终结果
**验证需求: 需求 2.4**

### 属性 6: 数据变更实时同步
*对于任何* 副本记录的编辑或删除操作，相关的统计数据和存储状态应该立即更新保持一致性
**验证需求: 需求 2.5, 3.5, 9.3**

### 属性 7: 统计计算准确性
*对于任何* 统计维度选择和数据集，计算结果应该准确反映实际记录数据，且图表展示与统计数据保持一致
**验证需求: 需求 3.2, 3.3**

### 属性 8: 统计数据钻取完整性
*对于任何* 统计项目，数据钻取功能应该能够正确导航到对应的详细记录，且记录内容与统计汇总匹配
**验证需求: 需求 3.4**

### 属性 9: 团长搜索防抖机制
*对于任何* 搜索输入序列，防抖机制应该确保只有最后一次输入触发实际搜索，且搜索结果与团长ID正确匹配
**验证需求: 需求 4.2**

### 属性 10: 团长评价数据完整性
*对于任何* 团长，其详情页应该显示所有相关评价和正确的贴纸墙统计，且新增评价后统计数据立即更新
**验证需求: 需求 4.3, 4.5**

### 属性 11: 评价交互功能完整性
*对于任何* 评价操作，系统应该提供完整的贴纸选择和文字评价功能，且所有交互选项都能正常工作
**验证需求: 需求 4.4**

### 属性 12: 日历数据标记准确性
*对于任何* 有副本记录的日期，日历应该正确标记并使用适当的视觉区分不同副本类型
**验证需求: 需求 5.2, 5.5**

### 属性 13: 日历交互响应性
*对于任何* 日期点击或月份切换操作，系统应该正确加载并显示对应的副本记录数据
**验证需求: 需求 5.3, 5.4**

### 属性 14: 海报生成完整性
*对于任何* 海报生成请求，系统应该正确收集用户数据，使用Canvas API生成个性化海报，并提供预览和保存功能
**验证需求: 需求 6.1, 6.2, 6.3**

### 属性 15: 分享功能可用性
*对于任何* 生成的海报，分享功能应该能够正确调用微信API进行朋友圈或好友分享
**验证需求: 需求 6.4**

### 属性 16: CDN资源加载策略
*对于任何* 图片资源请求，系统应该通过CDN服务加载以优化性能和减少包体积
**验证需求: 需求 6.5, 8.3**

### 属性 17: 用户权限管理
*对于任何* 需要用户授权的操作，系统应该在必要时正确请求相应权限，且获取的用户信息应该正确存储和使用
**验证需求: 需求 7.2, 7.3**

### 属性 18: 用户信息编辑同步
*对于任何* 用户信息修改操作，编辑功能应该正常工作且变更应该同步更新到本地存储
**验证需求: 需求 7.5**

### 属性 19: 用户交互反馈一致性
*对于任何* 用户交互操作，系统应该提供适当的触感反馈、加载状态和反馈提示
**验证需求: 需求 8.5, 10.3**

### 属性 20: 数据导入导出往返一致性
*对于任何* 导出的数据，重新导入后应该能够完整恢复原始数据状态，确保数据迁移的准确性
**验证需求: 需求 9.5**

### 属性 21: 导航状态同步
*对于任何* 页面切换操作，TabBar导航状态应该正确更新并保持与当前页面的一致性
**验证需求: 需求 10.2**

### 属性 22: 响应式界面适配
*对于任何* 界面元素和屏幕尺寸组合，元素应该正确适配并保持良好的显示效果
**验证需求: 需求 10.4**

### 属性 23: 微信小程序交互规范
*对于任何* 触控操作，交互体验应该符合微信小程序平台规范和用户期望
**验证需求: 需求 10.5**

## 错误处理

### 网络错误处理

```typescript
interface ErrorHandler {
  // 网络请求失败
  handleNetworkError(error: NetworkError): void
  
  // 数据解析错误
  handleParseError(error: ParseError): void
  
  // 权限拒绝错误
  handlePermissionError(error: PermissionError): void
  
  // 存储空间不足
  handleStorageError(error: StorageError): void
}

class GlobalErrorHandler implements ErrorHandler {
  handleNetworkError(error: NetworkError): void {
    // 显示网络错误提示
    // 提供重试机制
    // 缓存失败请求用于重试
  }
  
  handleParseError(error: ParseError): void {
    // 记录错误日志
    // 显示友好错误信息
    // 提供数据修复建议
  }
  
  handlePermissionError(error: PermissionError): void {
    // 显示权限说明
    // 引导用户重新授权
    // 提供功能降级方案
  }
  
  handleStorageError(error: StorageError): void {
    // 提示存储空间不足
    // 提供数据清理选项
    // 启用数据导出功能
  }
}
```

### 数据验证错误处理

```typescript
interface ValidationResult {
  isValid: boolean;
  errors: ValidationError[];
  warnings: ValidationWarning[];
}

interface ValidationError {
  field: string;
  message: string;
  code: string;
}

class DataValidator {
  validateDungeonRecord(record: Partial<DungeonRecord>): ValidationResult {
    const errors: ValidationError[] = [];
    
    if (!record.dungeonName) {
      errors.push({
        field: 'dungeonName',
        message: '请选择副本名称',
        code: 'REQUIRED_FIELD'
      });
    }
    
    if (record.revenue !== undefined && record.revenue < 0) {
      errors.push({
        field: 'revenue',
        message: '收益不能为负数',
        code: 'INVALID_VALUE'
      });
    }
    
    return {
      isValid: errors.length === 0,
      errors,
      warnings: []
    };
  }
}
```

### 微信API错误处理

```typescript
class WechatErrorHandler {
  handleLoginError(error: WechatError): void {
    switch (error.errCode) {
      case 40001:
        // AppSecret错误
        this.showError('登录配置错误，请联系客服');
        break;
      case 40013:
        // 无效的AppID
        this.showError('应用配置错误，请更新应用');
        break;
      case 45011:
        // API调用太频繁
        this.showError('操作过于频繁，请稍后再试');
        break;
      default:
        this.showError('登录失败，请重试');
    }
  }
  
  handleShareError(error: WechatError): void {
    if (error.errMsg.includes('cancel')) {
      // 用户取消分享
      return;
    }
    
    this.showError('分享失败，请重试');
  }
}
```

## 测试策略

### 双重测试方法

本项目采用单元测试和基于属性的测试相结合的方法：

- **单元测试**: 验证特定示例、边界情况和错误条件
- **属性测试**: 验证所有输入的通用属性
- 两者互补，确保全面覆盖

### 单元测试策略

单元测试专注于：
- 特定示例，展示正确行为
- 组件间集成点
- 边界情况和错误条件

避免编写过多单元测试 - 基于属性的测试处理大量输入覆盖。

### 基于属性的测试配置

- **测试库**: 使用 fast-check 进行JavaScript/TypeScript属性测试
- **最小迭代次数**: 每个属性测试100次迭代（由于随机化）
- **测试标记**: 每个测试必须引用其设计文档属性
- **标记格式**: **Feature: jx3-dungeon-manager, Property {number}: {property_text}**

### 测试实现要求

- 每个正确性属性必须由单个基于属性的测试实现
- 测试配置为运行最少100次迭代
- 每个属性测试必须在注释中引用设计属性

### 示例测试结构

```typescript
// Feature: jx3-dungeon-manager, Property 4: 副本记录数据持久化
describe('副本记录数据持久化', () => {
  it('任何有效的副本记录都应该正确保存和加载', () => {
    fc.assert(fc.property(
      dungeonRecordArbitrary,
      async (record) => {
        // 保存记录
        const savedId = await dungeonManager.addRecord(record);
        
        // 重新加载
        const loadedRecord = await dungeonManager.getRecord(savedId);
        
        // 验证数据一致性
        expect(loadedRecord).toEqual(expect.objectContaining(record));
      }
    ), { numRuns: 100 });
  });
});
```

### 测试数据生成器

```typescript
// 为属性测试生成随机数据
const dungeonRecordArbitrary = fc.record({
  dungeonName: fc.constantFrom('英雄本', '团队本', '日常本'),
  dungeonType: fc.constantFrom('normal', 'heroic', 'raid'),
  revenue: fc.integer({ min: 0, max: 100000 }),
  cost: fc.integer({ min: 0, max: 50000 }),
  timestamp: fc.date().map(d => d.getTime()),
  characterName: fc.option(fc.string({ minLength: 1, maxLength: 20 })),
  guildTag: fc.option(fc.string({ minLength: 1, maxLength: 10 }))
});

const signResultArbitrary = fc.record({
  content: fc.string({ minLength: 10, maxLength: 100 }),
  level: fc.constantFrom('excellent', 'good', 'normal', 'bad'),
  timestamp: fc.date().map(d => d.getTime())
});
```