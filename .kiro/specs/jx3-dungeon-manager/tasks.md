# 实施计划: 剑网3副本管家

## 概述

本实施计划将剑网3副本管家的设计转换为一系列增量开发任务。项目基于UniApp + Vue3 + TypeScript技术栈，采用模块化架构，通过分包策略确保在2MB主包限制下的流畅运行。

实施顺序遵循从核心基础设施到具体功能模块的原则，每个任务都建立在前面任务的基础上，确保代码的连贯性和可测试性。

## 当前状态

已完成:
- ✅ 项目基础设施搭建 (UniApp + Vue3 + TypeScript + Vite)
- ✅ UI框架集成 (Wot Design Uni + Tailwind CSS)
- ✅ 黑金主题色彩系统配置 (Tailwind配置完成，品牌色#D4AF37)
- ✅ 基础工具类实现 (storage, http, wechat, errorHandler)
- ✅ Pinia状态管理配置 (app store, user store)
- ✅ TabBar导航配置 (pages.json - 3个Tab: 首页/团帖/我的)
- ✅ 基础页面结构 (index, raid, team, profile - 简单占位符内容)
- ✅ 基础类型定义 (ApiResponse, RequestConfig, Error types, WechatUserInfo)
- ✅ 全局错误处理机制
- ✅ 触感反馈和Toast提示 (wechat.ts中已实现)

待完成:
- ⚠️ 修复TypeScript配置错误 (tsconfig.json中存在废弃选项importsNotUsedAsValues和preserveValueImports)
- ❌ TabBar图标资源文件 (src/static/tabbar/目录不存在，需要6个图标文件)
- ❌ 领域特定类型定义 (DungeonRecord, SignResult, LeaderProfile, CalendarDay等)
- ❌ 数据验证器实现 (DataValidator类)
- ❌ 业务逻辑管理器 (DungeonRecordManager, FortuneSign, LeaderEvaluation, RevenueAnalytics, DungeonCalendar, PosterGenerator)
- ❌ 功能特定Pinia stores (dungeonRecord, fortuneSign, leaderEvaluation)
- ❌ 所有页面的完整UI实现和交互逻辑 (当前仅有简单占位符)
- ❌ 分包配置 (pages.json中未配置subPackages)
- ❌ 测试框架配置 (fast-check库未安装)
- ❌ 组件目录 (src/components/目录不存在)

## 任务

- [x] 1. 搭建项目基础设施和核心工具类
  - [x] 配置TypeScript编译选项和类型定义
  - [x] 实现本地存储管理器 (StorageManager)
  - [x] 实现网络请求封装 (HttpClient)
  - [x] 实现微信API封装 (WechatAPI)
  - [x] 配置Pinia状态管理
  - [x] 设置错误处理机制 (GlobalErrorHandler)
  - [x] 创建基础页面结构 (index, raid, team, profile)
  - [x] 配置TabBar导航 (pages.json)
  - [x] 配置黑金主题色彩系统 (Tailwind CSS)
  - _需求: 需求 7, 8, 9, 10_

- [x] 1.1 修复TypeScript配置错误
  - 打开tsconfig.json文件
  - 移除废弃的compilerOptions: importsNotUsedAsValues和preserveValueImports
  - 如果需要类似功能，添加verbatimModuleSyntax选项
  - 运行npm run type-check确保无类型错误
  - _需求: 需求 8_

- [x] 1.2 添加TabBar图标资源
  - 创建src/static/tabbar目录
  - 准备6个图标文件（每个Tab需要普通和激活状态）:
    - home.png、home-active.png（首页图标）
    - team.png、team-active.png（团帖图标）
    - profile.png、profile-active.png（我的图标）
  - 图标规格: 建议81x81px，支持@2x和@3x
  - 图标风格: 黑金主题，未选中#A7A7A7，选中#D4AF37
  - 注意: 可以使用占位符图标或简单的SVG转PNG图标
  - _需求: 需求 10.1_

- [x] 2. 实现用户身份管理模块
  - [x] 2.1 扩展用户数据模型和类型定义
    - 在types/index.ts中添加User接口（包含id, openId, nickName, avatarUrl, createdAt, lastLoginAt, preferences, statistics）
    - 添加UserPreferences接口（theme, notifications, autoBackup, defaultCharacter, defaultGuild）
    - 添加UserStatistics接口（totalRecords, totalRevenue, totalCost, activeDays, favoritesDungeon, signStreak, lastSignDate）
    - 添加LocalStorageSchema接口用于类型安全的存储操作
    - _需求: 需求 7.1, 7.3, 9_
  
  - [x] 2.2 完善用户Store实现用户登录和授权逻辑
    - 在stores/user.ts中实现微信隐式登录流程（调用wechat.ts中的login方法）
    - 实现getUserProfile action获取和存储用户信息
    - 实现updateUserInfo action更新用户信息
    - 实现updateStatistics action管理用户统计数据
    - 添加computed属性: isLoggedIn, userDisplayName
    - _需求: 需求 7.1, 7.2, 7.3_
  
  - [x] 2.3 实现个人中心页面UI
    - 更新pages/profile/index.vue
    - 添加自定义导航栏（黑金主题）
    - 显示用户基本信息卡片（头像、昵称、使用天数）
    - 显示用户统计数据网格（总记录数、总收益、活跃天数、连签天数）
    - 实现设置列表（主题设置、通知设置、自动备份、关于我们）
    - 实现用户信息编辑弹窗（昵称、默认角色、默认团牌）
    - 使用wot-design-uni组件: wd-cell-group, wd-cell, wd-popup, wd-input
    - _需求: 需求 7.4, 7.5_
  
  - [ ]* 2.4 编写用户权限管理的属性测试
    - 安装fast-check: npm install --save-dev fast-check @types/node
    - 创建tests/user.test.ts
    - **属性 17: 用户权限管理**
    - **验证需求: 需求 7.2, 7.3**
  
  - [ ]* 2.5 编写用户信息编辑的属性测试
    - 在tests/user.test.ts中添加测试
    - **属性 18: 用户信息编辑同步**
    - **验证需求: 需求 7.5**

- [-] 3. 实现副本记录管理模块
  - [x] 3.1 创建副本记录数据模型和类型定义
    - 在types/index.ts中添加DungeonRecord接口（id, dungeonName, dungeonType, revenue, cost, netIncome, timestamp, characterName, guildTag, notes）
    - 添加DungeonType类型: 'normal' | 'heroic' | 'raid'
    - 添加RecordFilter接口（dateRange, dungeonTypes, minRevenue, characterName）
    - 添加RecordSortBy类型: 'time' | 'revenue' | 'dungeon'
    - _需求: 需求 2.3_
  
  - [x] 3.2 实现数据验证器 (DataValidator)
    - 创建utils/validator.ts
    - 实现validateDungeonRecord方法（验证必填字段、数值范围、数据类型）
    - 实现ValidationResult返回（isValid, errors数组, warnings数组）
    - 验证规则: dungeonName必填, revenue>=0, cost>=0, timestamp有效
    - _需求: 需求 2.3_
  
  - [x] 3.3 实现副本记录管理器 (DungeonRecordManager)
    - 创建utils/dungeonRecordManager.ts
    - 实现addRecord方法（验证数据、生成ID、计算netIncome、保存到storage）
    - 实现getRecords方法（支持RecordFilter筛选和排序）
    - 实现updateRecord方法（验证更新、更新storage）
    - 实现deleteRecord方法（删除记录、更新索引）
    - 实现exportRecords方法（支持JSON和CSV格式导出）
    - 使用storage.ts进行数据持久化
    - _需求: 需求 2.3, 2.4, 2.5, 9.5_
  
  - [ ] 3.4 创建副本记录Pinia Store
    - 创建stores/dungeonRecord.ts
    - 定义state: records数组, loading状态, currentFilter
    - 实现actions: loadRecords, addRecord, updateRecord, deleteRecord, setFilter, setSortBy
    - 实现getters: filteredRecords, sortedRecords, totalRevenue, totalCost, recordCount
    - 集成DungeonRecordManager进行业务逻辑处理
    - 在stores/index.ts中导出新store
    - _需求: 需求 2.3, 2.4, 2.5_
  
  - [ ] 3.5 创建副本记录列表页面UI
    - 更新pages/raid/index.vue（当前仅有标题文本）
    - 添加自定义导航栏（标题"我的副本"，右侧添加记录按钮）
    - 实现Tab切换（记录列表 / 收益统计）
    - 实现记录列表视图:
      - 使用wd-cell展示每条记录（副本名、收益、时间）
      - 添加筛选器（日期范围、副本类型、角色）
      - 添加排序选项（时间、收益、副本）
      - 支持左滑删除和点击编辑
    - 实现添加/编辑记录弹窗:
      - 副本选择器（wd-picker）
      - 收益和成本输入（wd-input type="number"）
      - 时间选择器（wd-datetime-picker）
      - 角色和团牌输入（wd-input）
      - 备注输入（wd-textarea）
    - 集成dungeonRecord store
    - _需求: 需求 2.1, 2.2, 2.5_
  
  - [ ]* 3.6 编写存储管理器的属性测试
    - 创建tests/dungeonRecord.test.ts
    - **属性 4: 副本记录数据持久化**
    - **验证需求: 需求 2.3, 9.1**
  
  - [ ]* 3.7 编写记录列表操作的属性测试
    - 在tests/dungeonRecord.test.ts中添加测试
    - **属性 5: 记录列表操作一致性**
    - **验证需求: 需求 2.4**
  
  - [ ]* 3.8 编写数据变更同步的属性测试
    - 在tests/dungeonRecord.test.ts中添加测试
    - **属性 6: 数据变更实时同步**
    - **验证需求: 需求 2.5, 3.5, 9.3**
  
  - [ ]* 3.9 编写数据导入导出的属性测试
    - 在tests/dungeonRecord.test.ts中添加测试
    - **属性 20: 数据导入导出往返一致性**
    - **验证需求: 需求 9.5**

- [ ] 4. 实现收益统计分析模块
  - [ ] 4.1 创建统计相关类型定义
    - 在types/index.ts中添加StatisticsQuery接口（dimension, dateRange, groupBy）
    - 添加StatisticsResult接口（totalRevenue, totalCost, netIncome, recordCount, chartData, breakdown）
    - 添加ChartDataPoint接口（label, value, timestamp）
    - 添加StatisticsDimension类型: 'daily' | 'monthly' | 'character' | 'guild' | 'dungeon'
    - _需求: 需求 3.2, 3.3_
  
  - [ ] 4.2 实现收益统计分析器 (RevenueAnalytics)
    - 创建utils/revenueAnalytics.ts
    - 实现calculateStatistics方法（根据query计算统计结果）
    - 实现generateChartData方法（生成图表数据点数组）
    - 实现getRevenueTrend方法（计算收益趋势）
    - 实现getPopularDungeons方法（获取热门副本排行）
    - 支持多维度分组统计（按日、月、角色、团牌、副本类型）
    - _需求: 需求 3.2, 3.3, 3.4_
  
  - [ ] 4.3 创建收益统计页面UI
    - 在pages/raid/index.vue中添加统计视图Tab（与记录列表Tab并列）
    - 实现收益总览卡片:
      - 本周净收益（大字显示）
      - 全部时间净收益
      - 本周记录数
      - 平均单次收益
    - 实现维度选择器（wd-tabs: 按日、按月、按角色、按团牌、按副本）
    - 实现图表展示（可使用wd-progress显示简单条形图，或集成第三方图表库如lime-echart）
    - 实现数据钻取（点击统计项跳转到筛选后的记录列表）
    - 集成RevenueAnalytics和dungeonRecord store
    - _需求: 需求 3.1, 3.3, 3.4_
  
  - [ ]* 4.4 编写统计计算准确性的属性测试
    - 创建tests/revenueAnalytics.test.ts
    - **属性 7: 统计计算准确性**
    - **验证需求: 需求 3.2, 3.3**
  
  - [ ]* 4.5 编写统计数据钻取的属性测试
    - 在tests/revenueAnalytics.test.ts中添加测试
    - **属性 8: 统计数据钻取完整性**
    - **验证需求: 需求 3.4**

- [ ] 5. 检查点 - 确保记账功能完整可用
  - 验证副本记录的添加、编辑、删除功能
  - 验证收益统计的准确性和图表展示
  - 验证数据持久化和加载
  - 确保所有相关测试通过，如有问题请询问用户

- [ ] 6. 实现每日一签功能模块
  - [ ] 6.1 创建每日一签相关类型定义
    - 在types/index.ts中添加SignResult接口（id, content, level, timestamp, shareImage）
    - 添加FortuneLevel类型: 'excellent' | 'good' | 'normal' | 'bad'
    - 添加SignState接口（isShaking, hasSignedToday, signResult, animationState）
    - 添加AnimationState类型: 'idle' | 'shaking' | 'revealing' | 'completed'
    - _需求: 需求 1.2, 1.3_
  
  - [ ] 6.2 实现每日一签组件逻辑 (FortuneSign)
    - 创建utils/fortuneSign.ts
    - 实现detectShakeMotion方法（使用wechat.ts的getAccelerometerData，检测加速度变化超过阈值）
    - 实现generateSignResult方法（随机生成签文内容和运势等级）
    - 实现checkTodaySignStatus方法（检查storage中今日是否已抽签）
    - 实现saveSignResult方法（保存签运结果到storage）
    - 准备签文库（至少20条不同运势等级的签文）
    - _需求: 需求 1.2, 1.3, 1.4_
  
  - [ ] 6.3 创建每日一签Pinia Store
    - 创建stores/fortuneSign.ts
    - 定义state: currentSign, signHistory, isShaking, hasSignedToday
    - 实现actions: startShakeDetection, stopShakeDetection, performSign, loadTodaySign
    - 实现getters: todaySign, signStreak, canSignToday
    - 集成FortuneSign工具类
    - 在stores/index.ts中导出新store
    - _需求: 需求 1.4_
  
  - [ ] 6.4 创建每日一签UI页面
    - 更新pages/index/index.vue（替换当前简单占位符内容）
    - 实现自定义导航栏（标题"剑网3副本管家"）
    - 实现摇一摇交互区域:
      - 显示摇一摇图标/动画
      - 显示提示文字"摇一摇，测今日运势"
      - 监听加速度传感器（调用fortuneSign store）
      - 摇动时触发震动反馈（wechat.vibrateShort）
    - 实现签运结果展示:
      - 显示运势等级（用不同颜色和图标表示）
      - 显示签文内容（大字显示，黑金主题）
      - 显示分享按钮
      - 已抽签状态显示（禁用摇一摇，显示今日签运）
    - 实现抽签动画流程（摇动检测 → 震动 → 动画 → 结果展示）
    - 集成fortuneSign store
    - _需求: 需求 1.1, 1.3_
  
  - [ ]* 6.5 编写加速度传感器触发的属性测试
    - 创建tests/fortuneSign.test.ts
    - **属性 1: 加速度传感器触发抽签**
    - **验证需求: 需求 1.2**
  
  - [ ]* 6.6 编写抽签结果完整性的属性测试
    - 在tests/fortuneSign.test.ts中添加测试
    - **属性 2: 抽签结果完整性**
    - **验证需求: 需求 1.3, 1.5**
  
  - [ ]* 6.7 编写每日抽签唯一性的属性测试
    - 在tests/fortuneSign.test.ts中添加测试
    - **属性 3: 每日抽签唯一性**
    - **验证需求: 需求 1.4**

- [ ] 7. 实现打本日历功能模块
  - [ ] 7.1 创建日历相关类型定义
    - 在types/index.ts中添加CalendarDay接口（date, recordCount, totalRevenue, dungeonTypes, hasRecords）
    - 添加CalendarMonth接口（year, month, days数组）
    - 添加CalendarProps接口（currentMonth, records, onDayClick, onMonthChange）
    - _需求: 需求 5.2_
  
  - [ ] 7.2 实现打本日历组件逻辑 (DungeonCalendar)
    - 创建utils/dungeonCalendar.ts
    - 实现generateMonthData方法（生成指定年月的日历数据，包含每日记录统计）
    - 实现getDayRecords方法（获取指定日期的所有副本记录）
    - 实现getMonthlyStats方法（计算月度总收益、记录数等统计）
    - 处理跨月日期和周起始日（周日或周一）
    - _需求: 需求 5.2, 5.3, 5.4_
  
  - [ ] 7.3 创建打本日历UI组件
    - 创建src/components目录（如果不存在）
    - 创建components/DungeonCalendar.vue
    - 实现月视图日历组件:
      - 7列（周日-周六）x 5-6行网格布局
      - 显示月份标题和切换按钮（上一月/下一月）
      - 每个日期单元格显示日期数字
      - 有记录的日期显示标记点或背景色
      - 不同副本类型用不同颜色标记
    - 实现日期点击事件（emit day-click事件）
    - 实现月份切换事件（emit month-change事件）
    - 使用Tailwind CSS实现响应式布局
    - _需求: 需求 5.1, 5.5_
  
  - [ ] 7.4 集成日历到首页
    - 在pages/index/index.vue中集成DungeonCalendar组件
    - 布局调整: 每日一签区域 + 日历组件 + 收益总览卡片
    - 实现日历与dungeonRecord store的数据联动
    - 实现日期点击处理（显示当日记录详情弹窗或跳转到记录列表）
    - 实现月份切换处理（加载对应月份数据）
    - 优化首页滚动和布局
    - _需求: 需求 5.1_
  
  - [ ]* 7.5 编写日历数据标记的属性测试
    - 创建tests/dungeonCalendar.test.ts
    - **属性 12: 日历数据标记准确性**
    - **验证需求: 需求 5.2, 5.5**
  
  - [ ]* 7.6 编写日历交互响应的属性测试
    - 在tests/dungeonCalendar.test.ts中添加测试
    - **属性 13: 日历交互响应性**
    - **验证需求: 需求 5.3, 5.4**

- [ ] 8. 实现首页整合和优化
  - [ ] 8.1 完善首页布局和导航
    - 更新pages/index/index.vue（整合所有首页功能）
    - 实现自定义导航栏（黑金主题，标题"剑网3副本管家"，右侧设置按钮）
    - 优化页面布局结构:
      - 顶部: 自定义导航栏
      - 中上: 每日一签卡片（摇一摇区域或签运结果）
      - 中部: 打本日历组件
      - 底部: 收益总览卡片（今日/本周收益快速查看）
    - 实现页面滚动优化（scroll-view）
    - 实现响应式适配（不同屏幕尺寸）
    - 添加页面加载状态和骨架屏
    - _需求: 需求 1.1, 10.1_
  
  - [ ]* 8.2 编写导航状态同步的属性测试
    - 创建tests/navigation.test.ts
    - **属性 21: 导航状态同步**
    - **验证需求: 需求 10.2**

- [ ] 9. 检查点 - 确保首页和记账功能完整
  - 验证每日一签功能（摇一摇、结果展示、唯一性）
  - 验证打本日历功能（月视图、日期标记、交互）
  - 验证首页布局和导航
  - 确保所有相关测试通过，如有问题请询问用户

- [ ] 10. 实现团长评价系统模块
  - [ ] 10.1 创建团长评价相关类型定义
    - 在types/index.ts中添加LeaderProfile接口（leaderId, nickname, server, totalEvaluations, averageRating, stickerStats, lastActiveTime）
    - 添加Evaluation接口（id, leaderId, evaluatorId, rating, stickers, comment, timestamp, dungeonContext）
    - 添加StickerType类型（定义可用的贴纸类型，如"靠谱"、"坑人"、"效率高"等）
    - 添加StickerWallProps接口（leaderId, stickers, interactive）
    - _需求: 需求 4.3, 4.4_
  
  - [ ] 10.2 实现团长评价系统逻辑 (LeaderEvaluationSystem)
    - 创建utils/leaderEvaluation.ts
    - 实现searchLeaders方法（支持团长ID搜索，含防抖300ms）
    - 实现getLeaderProfile方法（获取团长详情和统计数据）
    - 实现addEvaluation方法（添加新评价，更新团长统计）
    - 实现getEvaluations方法（分页获取团长评价列表）
    - 实现updateStickerWall方法（更新贴纸墙统计）
    - 使用storage.ts进行数据持久化
    - _需求: 需求 4.2, 4.3, 4.4, 4.5_
  
  - [ ] 10.3 创建团长评价Pinia Store
    - 创建stores/leaderEvaluation.ts
    - 定义state: leaders数组, currentLeader, evaluations数组, searchQuery, loading, currentPage
    - 实现actions: searchLeaders, loadLeaderProfile, addEvaluation, loadMoreEvaluations, clearSearch
    - 实现getters: filteredLeaders, currentLeaderStats, hasMoreEvaluations
    - 集成LeaderEvaluationSystem进行业务逻辑处理
    - 实现防抖搜索逻辑（300ms延迟）
    - 在stores/index.ts中导出新store
    - _需求: 需求 4.1, 4.2_
  
  - [ ] 10.4 创建团长列表页面UI
    - 更新pages/team/index.vue（当前仅有标题文本）
    - 添加自定义导航栏（标题"团长评价"，搜索图标）
    - 实现搜索栏（wd-search，防抖搜索）
    - 实现团长列表:
      - 使用wd-cell展示团长卡片
      - 显示团长ID、评价数、平均评分
      - 显示热门贴纸（前3个）
      - 支持无限滚动加载（wd-infinite-load）
    - 实现空状态提示（无搜索结果时）
    - 点击团长卡片跳转到详情页
    - 集成leaderEvaluation store
    - _需求: 需求 4.1, 4.2_
  
  - [ ] 10.5 创建团长详情和评价页面UI
    - 创建pages/team/detail.vue（新页面）
    - 在pages.json中注册新页面路由（非TabBar页面）
    - 实现团长详情卡片:
      - 显示团长ID、服务器、总评价数
      - 显示平均评分（星级显示）
      - 显示最后活跃时间
    - 实现贴纸墙组件:
      - 网格布局展示所有贴纸类型
      - 显示每个贴纸的数量
      - 使用不同颜色区分正面/负面贴纸
    - 实现评价列表:
      - 显示评价者、评分、贴纸、评论
      - 显示评价时间和副本上下文
      - 支持分页加载
    - 实现添加评价按钮和弹窗:
      - 贴纸选择器（多选，wd-checkbox-group）
      - 评分选择（wd-rate）
      - 文字评论（wd-textarea）
      - 副本上下文（可选，wd-input）
    - 集成leaderEvaluation store
    - _需求: 需求 4.3, 4.4, 4.5_
  
  - [ ]* 10.6 编写团长搜索防抖的属性测试
    - 创建tests/leaderEvaluation.test.ts
    - **属性 9: 团长搜索防抖机制**
    - **验证需求: 需求 4.2**
  
  - [ ]* 10.7 编写团长评价数据完整性的属性测试
    - 在tests/leaderEvaluation.test.ts中添加测试
    - **属性 10: 团长评价数据完整性**
    - **验证需求: 需求 4.3, 4.5**
  
  - [ ]* 10.8 编写评价交互功能的属性测试
    - 在tests/leaderEvaluation.test.ts中添加测试
    - **属性 11: 评价交互功能完整性**
    - **验证需求: 需求 4.4**

- [ ] 11. 实现海报生成和分享功能
  - [ ] 11.1 创建海报相关类型定义
    - 在types/index.ts中添加PosterConfig接口（title, imageUrl, path）
    - 添加PosterData接口（userInfo, signResult, revenueStats, timestamp）
    - 添加PosterTemplate类型: 'sign' | 'revenue' | 'achievement'
    - _需求: 需求 6.1, 6.2_
  
  - [ ] 11.2 实现海报生成器 (PosterGenerator)
    - 创建utils/posterGenerator.ts
    - 实现collectUserData方法（收集用户签运、收益、统计等数据）
    - 实现generatePoster方法（使用Canvas API绘制海报）:
      - 绘制背景（黑金主题渐变）
      - 绘制用户头像和昵称
      - 绘制主要内容（签运或收益数据）
      - 绘制装饰元素和二维码
    - 实现canvasToTempFilePath方法（将canvas转为临时文件）
    - 实现savePosterToAlbum方法（保存到相册，调用wechat.saveImageToPhotosAlbum）
    - 支持多种海报模板（签运海报、收益海报）
    - _需求: 需求 6.1, 6.2, 6.3_
  
  - [ ] 11.3 完善分享功能
    - 在wechat.ts中确认分享API已实现（shareToTimeline, shareToFriend）
    - 实现分享配置生成（标题、图片路径、页面路径）
    - 实现分享成功/失败回调处理
    - 注意: 微信小程序分享限制，主要通过保存海报到相册后引导用户分享
    - _需求: 需求 6.4_
  
  - [ ] 11.4 集成海报生成到相关页面
    - 在pages/index/index.vue的签运结果区域添加"分享"按钮
    - 在pages/raid/index.vue的统计视图添加"分享"按钮
    - 实现海报生成流程:
      - 点击分享按钮
      - 显示加载提示（生成中...）
      - 调用posterGenerator生成海报
      - 显示海报预览弹窗（wd-popup）
      - 提供保存到相册按钮
      - 保存成功后提示用户可以分享
    - 处理权限请求（相册权限）
    - 集成相关stores（fortuneSign, dungeonRecord, user）
    - _需求: 需求 1.5, 6.3_
  
  - [ ]* 11.5 编写海报生成完整性的属性测试
    - 创建tests/posterGenerator.test.ts
    - **属性 14: 海报生成完整性**
    - **验证需求: 需求 6.1, 6.2, 6.3**
  
  - [ ]* 11.6 编写分享功能的属性测试
    - 在tests/posterGenerator.test.ts中添加测试
    - **属性 15: 分享功能可用性**
    - **验证需求: 需求 6.4**

- [ ] 12. 检查点 - 确保团评和分享功能完整
  - 验证团长搜索和列表展示
  - 验证团长详情和评价功能
  - 验证海报生成和分享功能
  - 确保所有相关测试通过，如有问题请询问用户

- [ ] 13. 实现性能优化和资源管理
  - [ ] 13.1 配置CDN资源加载
    - 在vite.config.ts中配置CDN路径（如果使用外部CDN）
    - 或在manifest.json中配置网络图片域名白名单
    - 更新posterGenerator使用CDN图片资源
    - 优化静态资源加载策略
    - _需求: 需求 6.5, 8.3_
  
  - [ ] 13.2 实现虚拟列表优化
    - 在pages/team/index.vue的团长列表中应用虚拟列表（如果列表很长）
    - 在pages/raid/index.vue的副本记录列表中应用虚拟列表（如果列表很长）
    - 可使用wot-design-uni的wd-virtual-list组件
    - 或使用uni-app的scroll-view的虚拟列表模式
    - 优化长列表渲染性能和内存使用
    - _需求: 需求 8.4_
  
  - [ ] 13.3 配置分包策略
    - 在pages.json中添加subPackages配置
    - 配置记账分包（raid相关页面）:
      - root: "pages-sub/accounting"
      - pages: raid相关页面和组件
    - 配置团评分包（team相关页面）:
      - root: "pages-sub/evaluation"  
      - pages: team相关页面（包括detail页面）
    - 配置工具分包（可选）:
      - root: "pages-sub/utils"
      - 包含海报生成、高级设置等页面
    - 确保主包小于2MB:
      - 运行npm run build:mp-weixin
      - 检查dist/build/mp-weixin目录大小
      - 如果超过限制，调整分包策略
    - _需求: 需求 8.1, 8.2_
  
  - [ ]* 13.4 编写CDN资源加载的属性测试
    - 创建tests/performance.test.ts
    - **属性 16: CDN资源加载策略**
    - **验证需求: 需求 6.5, 8.3**

- [ ] 14. 实现用户体验增强
  - [x] 14.1 实现触感反馈
    - 在关键交互点添加触感反馈（已在wechat.ts中实现vibrateShort和vibrateLong）
    - 确保在以下场景使用触感反馈:
      - 摇一摇检测成功时
      - 抽签结果显示时
      - 添加/删除记录成功时
      - 重要操作确认时
    - _需求: 需求 8.5_
  
  - [x] 14.2 实现加载状态和反馈提示
    - 全局Loading组件（已在app store中实现showLoading/hideLoading）
    - Toast提示组件（已在wechat.ts和app store中实现showToast）
    - 确保在异步操作中正确使用加载状态
    - _需求: 需求 10.3_
  
  - [ ] 14.3 实现响应式界面适配
    - 检查所有页面在不同屏幕尺寸下的显示效果
    - 使用Tailwind CSS响应式类（sm:, md:, lg:等）优化布局
    - 测试不同设备尺寸:
      - iPhone SE (375px)
      - iPhone 12/13 (390px)
      - iPhone 12/13 Pro Max (428px)
      - Android常见尺寸 (360px, 411px等)
    - 确保关键元素在小屏幕上可见和可操作
    - 优化字体大小和间距
    - _需求: 需求 10.4_
  
  - [ ]* 14.4 编写用户交互反馈的属性测试
    - 创建tests/userExperience.test.ts
    - **属性 19: 用户交互反馈一致性**
    - **验证需求: 需求 8.5, 10.3**
  
  - [ ]* 14.5 编写响应式界面的属性测试
    - 在tests/userExperience.test.ts中添加测试
    - **属性 22: 响应式界面适配**
    - **验证需求: 需求 10.4**
  
  - [ ]* 14.6 编写微信小程序交互规范的属性测试
    - 在tests/userExperience.test.ts中添加测试
    - **属性 23: 微信小程序交互规范**
    - **验证需求: 需求 10.5**

- [x] 15. 实现TabBar导航和页面路由
  - [x] 15.1 配置TabBar导航
    - 配置首页、团帖、我的三个Tab（已在pages.json中完成）
    - 应用黑金主题样式（已配置: 未选中#A7A7A7, 选中#D4AF37, 背景#1a1a1a）
    - _需求: 需求 10.1, 10.2_
  
  - [x] 15.2 配置页面路由
    - 配置所有页面路由（已在pages.json中完成，navigationStyle设为custom）
    - 实现页面跳转逻辑
    - _需求: 需求 10.2_

- [ ] 16. 最终检查点 - 完整功能测试
  - 验证所有核心功能正常工作:
    - 每日一签（摇一摇、签运显示、唯一性）
    - 副本记录（添加、编辑、删除、筛选、排序）
    - 收益统计（多维度统计、图表展示、数据钻取）
    - 打本日历（月视图、日期标记、交互）
    - 团长评价（搜索、列表、详情、添加评价）
    - 海报生成（签运海报、收益海报、保存分享）
    - 个人中心（用户信息、统计数据、设置）
  - 验证所有页面UI和交互:
    - 导航流畅性
    - 页面加载速度
    - 交互反馈及时性
    - 错误处理正确性
  - 检查主包大小是否符合2MB限制:
    - 运行npm run build:mp-weixin
    - 检查dist/build/mp-weixin目录
    - 如果超过限制，优化分包配置
  - 运行所有测试确保通过（如果已实现测试）:
    - npm run type-check（类型检查）
    - 运行属性测试（如果已实现）
  - 在微信开发者工具中进行完整测试:
    - 真机预览测试
    - 不同机型适配测试
    - 性能和内存测试
  - 如有问题请记录并询问用户

## 注意事项

- 标记 `*` 的任务为可选任务（属性测试），可以跳过以加快MVP开发
- 每个任务都引用了具体的需求以确保可追溯性
- 检查点确保增量验证和质量保证
- 属性测试验证通用正确性属性
- 单元测试验证特定示例和边界情况
- 使用fast-check库进行属性测试，每个测试至少运行100次迭代
- 当前代码库已完成基础设施搭建（工具类、状态管理、TabBar配置、基础页面结构、主题配置）
- 存在TypeScript配置错误需要修复（任务1.1 - tsconfig.json中存在废弃选项）
- TabBar配置已完成，但缺少图标资源文件（任务1.2 - src/static/tabbar/目录不存在）
- 所有页面当前仅有简单占位符内容，需要完整实现UI和交互逻辑
- 建议实施顺序: 
  1. 修复配置错误和添加图标 (任务1.1, 1.2)
  2. 实现用户身份管理 (任务2)
  3. 实现副本记录管理 (任务3)
  4. 实现收益统计分析 (任务4)
  5. 检查点验证记账功能 (任务5)
  6. 实现每日一签功能 (任务6)
  7. 实现打本日历功能 (任务7)
  8. 整合首页 (任务8)
  9. 检查点验证首页功能 (任务9)
  10. 实现团长评价系统 (任务10)
  11. 实现海报生成和分享 (任务11)
  12. 检查点验证团评和分享 (任务12)
  13. 性能优化和分包配置 (任务13)
  14. 响应式适配 (任务14.3)
  15. 最终检查点 (任务16)
- 属性测试需要先安装fast-check: `npm install --save-dev fast-check @types/node`
- 创建tests目录用于存放测试文件
- 组件需要创建src/components目录（当前不存在）

## 测试策略

### 属性测试配置
- 测试库: fast-check
- 最小迭代次数: 100次
- 测试标记格式: **Feature: jx3-dungeon-manager, Property {number}: {property_text}**
- 每个正确性属性必须由单个基于属性的测试实现

### 测试实施要求
- 属性测试标记为可选任务（带*标记）
- 单元测试在实现功能时一并完成
- 测试应验证设计文档中定义的正确性属性
- 测试失败时应提供清晰的反例信息
- 测试文件应与源文件同目录，使用.test.ts或.spec.ts后缀

### 测试覆盖目标
- 核心业务逻辑: 100%覆盖
- 工具类和管理器: 90%以上覆盖
- UI组件: 关键交互和状态变化测试
- 属性测试: 覆盖所有23个正确性属性（可选）
